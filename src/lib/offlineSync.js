/* Optimistic writes + outbox replay.
   Every write lands in IndexedDB immediately with a _pending flag and a queued
   job; the queue is flushed when the app is online, on 'online' and on
   visibilitychange. */

import { base44 } from "@/api/base44Client";
import { addJob, getJobs, putRow, removeJob, removeRow, getRows } from "@/lib/localdb";

const listeners = new Set();
let pending = 0;
let flushing = false;
let flushQueued = false;
const jobWaiters = new Map();

export function subscribePending(fn) {
  listeners.add(fn);
  fn(pending);
  return () => listeners.delete(fn);
}

async function refreshPending() {
  pending = (await getJobs()).length;
  listeners.forEach((fn) => fn(pending));
}

/** Local-only bookkeeping fields never go to the server. */
export function strip(row) {
  const { _pending, _deleted, _localId, ...clean } = row || {};
  return clean;
}

/**
 * Fields the server writes itself. They're kept on the local row so the UI can
 * render straight away, but never sent — the backend rejects client writes.
 */
const SERVER_FIELDS = {
  Listing: ["trader_name", "trader_country", "trader_tier", "trader_verified", "trader_verified_level", "placement"],
};

const serverSafe = (entity, data) => {
  const clean = { ...data };
  for (const f of SERVER_FIELDS[entity] || []) delete clean[f];
  return clean;
};

/** Rows safe to render: tombstones hidden. */
export const visible = (rows) => (rows || []).filter((r) => !r._deleted);

const tempId = () => `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export async function createRecord(entity, data) {
  const localId = tempId();
  const payload = entity === "Listing" ? { publish_key: localId, ...data } : data;
  const row = { ...payload, id: localId, _localId: localId, _pending: true, updated_date: new Date().toISOString() };
  await putRow(entity, row);
  await addJob({ op: "create", entity, localId, data: strip(payload) });
  await refreshPending();
  flushOutbox();
  return row;
}

/**
 * Create that resolves only after Base44 accepts the write (or the same
 * publish_key already produced a row). Safe to retry: a repeated key attaches
 * to the existing queued/saved record instead of creating a second listing.
 * @param {string} entity
 * @param {Record<string, any>} data
 * @param {{ idempotencyKey?: string }} [options]
 */
export async function createRecordConfirmed(entity, data, { idempotencyKey } = {}) {
  const publishKey = idempotencyKey || data?.publish_key || null;
  const payload = publishKey ? { ...data, publish_key: publishKey } : data;

  const jobs = await getJobs();
  const queued = jobs.find((j) => j.op === "create" && j.entity === entity && j.data?.publish_key === publishKey);
  if (queued?.jobId != null) return waitForJob(queued.jobId);

  const rows = await getRows(entity);
  const existing = rows.find((r) => !r._deleted && publishKey && r.publish_key === publishKey);
  if (existing && !existing._pending) return existing;
  if (existing?._pending) {
    const job = jobs.find((j) => j.op === "create" && j.entity === entity && j.localId === existing.id);
    if (job?.jobId != null) return waitForJob(job.jobId);
    await removeRow(entity, existing.id);
  }

  const localId = tempId();
  const row = { ...payload, id: localId, _localId: localId, _pending: true, updated_date: new Date().toISOString() };
  await putRow(entity, row);
  const jobId = await addJob({ op: "create", entity, localId, data: strip(payload) });
  if (jobId == null) {
    await removeRow(entity, localId);
    throw new Error("Couldn't save this listing on this device. Check storage and try again.");
  }
  const confirmed = waitForJob(jobId);
  void refreshPending();
  flushOutbox();
  return confirmed;
}

export async function updateRecord(entity, id, patch) {
  const rows = await getRows(entity);
  const prev = rows.find((r) => r.id === id) || null;
  const row = { ...(prev || { id }), ...patch, _pending: true, updated_date: new Date().toISOString() };
  await putRow(entity, row);
  await addJob({ op: "update", entity, id, data: strip(patch), prev: prev ? strip(prev) : null });
  await refreshPending();
  flushOutbox();
  return row;
}

export async function deleteRecord(entity, id) {
  const rows = await getRows(entity);
  const prev = rows.find((r) => r.id === id) || null;
  await putRow(entity, { ...(prev || { id }), id, _deleted: true, _pending: true });
  await addJob({ op: "delete", entity, id, prev: prev ? strip(prev) : null });
  await refreshPending();
  flushOutbox();
}

// An expired login, a timeout or a rate limit passes: those changes stay queued.
const TEMPORARY = [401, 408, 429];
const RETRY_MS = 30_000;
let retryTimer = null;

const isClientError = (e) => {
  const status = e?.status || e?.response?.status || e?.statusCode;
  return typeof status === "number" && status >= 400 && status < 500 && !TEMPORARY.includes(status);
};

/** The row an earlier attempt already saved when only its answer got lost. */
async function alreadyCreated(api, data) {
  if (!data?.publish_key) return null;
  return (await api.filter({ publish_key: data.publish_key, trader_id: data.trader_id }))[0] || null;
}

async function revert(job) {
  if (job.op === "create") await removeRow(job.entity, job.localId);
  else if (job.prev) await putRow(job.entity, job.prev);
  else await removeRow(job.entity, job.id);
}

let onError = null;
/** UI can register a single handler to surface dropped writes. */
export function setSyncErrorHandler(fn) {
  onError = fn;
}

function settleJob(jobId, value, error) {
  const waiter = jobWaiters.get(jobId);
  if (!waiter) return;
  jobWaiters.delete(jobId);
  if (error) waiter.reject(error);
  else waiter.resolve(value);
}

function waitForJob(jobId) {
  const settled = new Promise((resolve, reject) => jobWaiters.set(jobId, { resolve, reject }));
  flushOutbox();
  return settled;
}

/** The queue is stuck for now: tell whoever is waiting, and keep trying. */
function pauseQueue() {
  const error = new Error("No connection to Gems24 right now. It's saved on this phone and will go out by itself once you're back online.");
  for (const jobId of [...jobWaiters.keys()]) settleJob(jobId, null, error);
  clearTimeout(retryTimer);
  retryTimer = setTimeout(flushOutbox, RETRY_MS);
}

export async function flushOutbox() {
  if (flushing) {
    flushQueued = true;
    return;
  }
  if (!navigator.onLine) return pauseQueue();
  flushing = true;
  try {
    // Drain until the outbox is empty or a write stops on the network. A slow
    // create must not hold back queued updates/deletes behind it.
    for (;;) {
      if (!navigator.onLine) {
        pauseQueue();
        break;
      }
      const jobs = await getJobs();
      if (!jobs.length) break;
      let blocked = false;

      for (const job of jobs) {
        const api = base44.entities[job.entity];
        if (!api) {
          await removeJob(job.jobId);
          settleJob(job.jobId, null);
          continue;
        }
        try {
          let resolved = null;
          if (job.op === "create") {
            const saved = (await alreadyCreated(api, job.data)) || (await api.create(serverSafe(job.entity, job.data)));
            // Temp row goes away so the record can never show up twice.
            await removeRow(job.entity, job.localId);
            if (saved?.id) await putRow(job.entity, saved);
            resolved = saved || { id: job.localId };
          } else if (job.op === "update") {
            const saved = await api.update(job.id, serverSafe(job.entity, job.data));
            if (saved?.id) await putRow(job.entity, saved);
            else await putRow(job.entity, { ...job.prev, ...job.data, id: job.id });
          } else if (job.op === "delete") {
            await api.delete(job.id);
            await putRow(job.entity, { id: job.id, _deleted: true });
          }
          await removeJob(job.jobId);
          settleJob(job.jobId, resolved);
        } catch (e) {
          if (isClientError(e)) {
            // Permissions / schema failures never succeed on retry.
            await removeJob(job.jobId);
            await revert(job);
            settleJob(job.jobId, null, e);
            onError?.(e, job);
            continue;
          }
          blocked = true;
          break; // network or server issue — keep the rest of the queue intact
        }
      }
      if (blocked) {
        pauseQueue();
        flushQueued = false;
        break;
      }
    }
  } finally {
    flushing = false;
    await refreshPending();
    if (flushQueued) {
      flushQueued = false;
      flushOutbox();
    }
  }
}

export function startOutboxSync() {
  refreshPending();
  flushOutbox();
  window.addEventListener("online", flushOutbox);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") flushOutbox();
  });
}