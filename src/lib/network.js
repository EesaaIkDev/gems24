import { base44 } from "@/api/base44Client";

/**
 * Networking is request-and-accept for everyone: tapping "Network" creates a
 * Connection row with status "pending", and the recipient must accept before
 * the two traders are connected. Only "accepted" unlocks messaging, contact
 * details and feed boosting — "pending" grants nothing.
 */
const involves = (c, id) => c.requester_id === id || c.recipient_id === id;

export const otherSide = (c, viewerId) =>
  c.requester_id === viewerId ? c.recipient_id : c.requester_id;

export async function listMyConnections(viewerId) {
  // Server-filtered on both sides in parallel — never list() the whole table.
  const [asRequester, asRecipient] = await Promise.all([
    base44.entities.Connection.filter({ requester_id: viewerId }, "-created_date", 500),
    base44.entities.Connection.filter({ recipient_id: viewerId }, "-created_date", 500),
  ]);
  return [...asRequester, ...asRecipient];
}

/**
 * Trader profiles for a set of ids in one query when the backend supports
 * $in on id, falling back to parallel gets. Returns { [id]: trader }.
 */
export async function getTradersByIds(ids) {
  const unique = [...new Set((ids || []).filter(Boolean))];
  if (!unique.length) return {};
  try {
    const rows = await base44.entities.Trader.filter({ id: { $in: unique } });
    const map = Object.fromEntries((rows || []).map((t) => [t.id, t]));
    if (unique.every((i) => map[i])) return map;
  } catch {
    /* fall through to per-id gets */
  }
  const traders = await Promise.all(unique.map((i) => base44.entities.Trader.get(i).catch(() => null)));
  return Object.fromEntries(traders.filter(Boolean).map((t) => [t.id, t]));
}

export const findConnection = (rows, viewerId, otherId) =>
  rows.find((c) => involves(c, viewerId) && involves(c, otherId)) || null;

/** Trader ids whose listings get boosted in the viewer's feed — established networks only. */
export const feedTraderIds = (rows, viewerId) => [
  ...new Set(rows.filter((c) => c.status === "accepted").map((c) => otherSide(c, viewerId))),
];

export const canMessage = (connection) => connection?.status === "accepted";

export async function getConnection(viewerId, otherId) {
  const rows = await listMyConnections(viewerId);
  return findConnection(rows, viewerId, otherId);
}

/**
 * Sends a network request. Every request starts "pending" — no trader is ever
 * auto-connected, so the recipient always decides.
 */
export async function networkWith(viewerId, otherTrader) {
  const existing = await getConnection(viewerId, otherTrader.id);
  if (existing) return existing;
  // Created server-side so the requester can't be spoofed.
  const { data } = await base44.functions.invoke("requestConnection", { trader_id: otherTrader.id });
  return data?.connection ?? null;
}

/** True when the viewer sent a request that the other trader hasn't answered. */
export const isAwaitingTheirApproval = (connection, viewerId) =>
  connection?.status === "pending" && connection?.requester_id === viewerId;

/** True when the other trader asked to connect and the viewer must respond. */
export const isAwaitingMyApproval = (connection, viewerId) =>
  connection?.status === "pending" && connection?.recipient_id === viewerId;

/**
 * Accepting establishes the network in both directions at once (a single
 * symmetric row). Declining removes the row, so the request simply disappears
 * from the requester's side with no negative signal.
 */
export async function respondToRequest(connectionId, status) {
  const { data } = await base44.functions.invoke("respondConnection", {
    connection_id: connectionId,
    accept: status === "accepted",
  });
  return data?.connection ?? null;
}

/**
 * Contact email and Active/Away presence for an accepted connection. Those
 * fields are private on the profile itself, so the server hands them out only
 * once the two traders are connected.
 */
export async function getConnectedProfile(traderId) {
  try {
    const { data } = await base44.functions.invoke("connectedProfile", { trader_id: traderId });
    return data?.connected ? data : null;
  } catch {
    return null;
  }
}

export async function listIncomingRequests(viewerId) {
  const rows = await listMyConnections(viewerId);
  return rows.filter((c) => c.status === "pending" && c.recipient_id === viewerId);
}