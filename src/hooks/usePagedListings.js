import { useCallback, useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { getRows, putRow, removeRow } from "@/lib/localdb";
import { visible } from "@/lib/offlineSync";
import { hiddenListingIds, syncHiddenListings } from "@/lib/hiddenListings";

export const LISTING_PAGE = 24;
const TOP_BATCH = 8; // listings swapped out per pull: more than one phone screen

/** Status filter for anything on the market (rows without a status count as available). */
export const ON_MARKET = { status: { $ne: "sold" } };

/**
 * Use { $in: [...] } for multi-value filters, never the bare-array shorthand:
 * on the live backend the shorthand drops results when combined with cursor
 * pages (and reports has_more: false).
 *
 * Evaluates the subset of the server query syntax used for listings against a
 * cached row, so the offline mirror shows the same slice the server would.
 */
function matchesQuery(row, query) {
  return Object.entries(query).every(([field, cond]) => {
    const v = row[field];
    if (Array.isArray(cond)) return cond.includes(v);
    if (cond && typeof cond === "object") {
      if ("$ne" in cond && v === cond.$ne) return false;
      if ("$in" in cond && !cond.$in.includes(v)) return false;
      if ("$nin" in cond && cond.$nin.includes(v)) return false;
      if ("$gte" in cond && !(v >= cond.$gte)) return false;
      if ("$lte" in cond && !(v <= cond.$lte)) return false;
      return true;
    }
    return v === cond;
  });
}

const sortRows = (rows, sort) => {
  const desc = sort.startsWith("-");
  const field = sort.replace(/^[-+]/, "");
  const val = (r) => (field.endsWith("_date") ? Date.parse(r[field] || 0) : Number(r[field] || 0));
  return [...rows].sort((a, b) => (desc ? val(b) - val(a) : val(a) - val(b)));
};

const dedupe = (rows) => [...new Map(rows.map((r) => [r.id, r])).values()];

// Reported listings stay hidden for the reporter on this device.
const notHidden = (rows) => {
  const hidden = hiddenListingIds();
  return hidden.size ? rows.filter((r) => !hidden.has(String(r.id))) : rows;
};

const FALLBACK_SORT = "-created_date";

/**
 * First page of a query. If the server rejects the sort field (e.g. a new
 * sort key whose schema hasn't been deployed yet) it falls back to newest
 * first rather than showing an empty marketplace.
 */
async function firstPage(query, sort, limit) {
  try {
    return await base44.entities.Listing.filter(query, { sort, limit });
  } catch (e) {
    const status = e?.status || e?.response?.status;
    if (status !== 400 || sort === FALLBACK_SORT) throw e;
    return base44.entities.Listing.filter(query, { sort: FALLBACK_SORT, limit });
  }
}

/**
 * Listings filtered and sorted on the server, one cursor page at a time.
 * Local-first: matching rows from the IndexedDB mirror paint immediately and
 * stand in when offline; fresh pages are cached back without disturbing rows
 * from other queries. With `rotate`, each pull-to-refresh leads with listings
 * that haven't been at the top yet; the earlier ones follow at the end.
 */
export default function usePagedListings({ query, sort = "-placement", pageSize = LISTING_PAGE, enabled = true, rotate = false }) {
  const key = JSON.stringify({ query, sort, pageSize });
  const [state, setState] = useState({ items: null, cursor: null, error: false });
  const [loadingMore, setLoadingMore] = useState(false);
  const request = useRef(0);
  const seen = useRef([]);
  const shown = useRef([]);
  shown.current = state.items || [];

  const fromCache = useCallback(async () => {
    const { query: q, sort: s, pageSize: n } = JSON.parse(key);
    const rows = visible(await getRows("Listing")).filter((r) => !r._pending && matchesQuery(r, q));
    return notHidden(sortRows(rows, s)).slice(0, n);
  }, [key]);

  const refresh = useCallback(async (event) => {
    if (!enabled) return;
    const top = shown.current.slice(0, Math.min(TOP_BATCH, Math.ceil(shown.current.length / 2))).map((r) => r.id);
    if (rotate && event?.detail?.pulled) seen.current = [...new Set([...seen.current, ...top])];
    const n = ++request.current;
    const { query: q, sort: s, pageSize: limit } = JSON.parse(key);
    try {
      await syncHiddenListings();
      const unseen = () => (seen.current.length ? { ...q, id: { $nin: seen.current } } : q);
      let page = await firstPage(unseen(), s, limit);
      // Everything has had its turn: start over, still skipping what was just on top.
      for (const next of [top, []]) {
        if (n !== request.current) return;
        if (page.items?.length || !seen.current.length) break;
        seen.current = next;
        page = await firstPage(unseen(), s, limit);
      }
      if (n !== request.current) return;
      const items = notHidden(page.items || []);
      setState({
        items,
        query: unseen(),
        cursor: page.has_more ? page.next_cursor : null,
        rest: seen.current.length ? { ...q, id: { $in: seen.current } } : null,
        error: false,
      });
      await Promise.all(items.map((r) => putRow("Listing", r)));
      if (!page.has_more && !seen.current.length) {
        // The server returned the whole slice — drop cached rows it no longer has.
        const ids = new Set(items.map((r) => r.id));
        const cached = visible(await getRows("Listing")).filter((r) => !r._pending && matchesQuery(r, q));
        await Promise.all(cached.filter((r) => !ids.has(r.id)).map((r) => removeRow("Listing", r.id)));
      }
    } catch {
      if (n !== request.current) return;
      const cached = await fromCache();
      setState((prev) => ({ items: prev.items ?? cached, cursor: null, failed: true, error: !prev.items?.length && !cached.length }));
    }
  }, [key, enabled, rotate, fromCache]);

  useEffect(() => {
    let alive = true;
    seen.current = [];
    setState({ items: null, cursor: null, error: false });
    fromCache().then((rows) => {
      if (alive && rows.length) setState((prev) => (prev.items === null ? { ...prev, items: rows } : prev));
    });
    refresh();
    // Pull-to-refresh anywhere in the app refetches the first page.
    window.addEventListener("app:refresh", refresh);
    return () => {
      alive = false;
      window.removeEventListener("app:refresh", refresh);
    };
  }, [refresh, fromCache]);

  useEffect(() => {
    if (!state.failed) return;
    window.addEventListener("online", refresh);
    return () => window.removeEventListener("online", refresh);
  }, [state.failed, refresh]);

  const loadMore = useCallback(async () => {
    if (!(state.cursor || state.rest) || loadingMore) return;
    const n = request.current;
    const { sort: s, pageSize: limit } = JSON.parse(key);
    const q = state.cursor ? state.query : state.rest;
    setLoadingMore(true);
    try {
      const page = state.cursor
        ? await base44.entities.Listing.filter(q, { cursor: state.cursor, limit })
        : await firstPage(q, s, limit);
      if (n !== request.current) return;
      const items = notHidden(page.items || []);
      setState((prev) => ({
        ...prev,
        items: dedupe([...(prev.items || []), ...items]),
        query: q,
        rest: state.cursor ? prev.rest : null,
        cursor: page.has_more ? page.next_cursor : null,
      }));
      await Promise.all(items.map((r) => putRow("Listing", r)));
    } catch {
      /* keep what we have; the trigger can retry */
    } finally {
      setLoadingMore(false);
    }
  }, [state.cursor, state.query, state.rest, loadingMore, key]);

  return {
    items: state.items,
    error: state.error,
    hasMore: !!(state.cursor || state.rest),
    loadingMore,
    loadMore,
    refresh,
  };
}