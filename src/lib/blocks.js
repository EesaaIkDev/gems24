import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

// Trader ids the signed-in user has blocked, loaded once and shared by every card.
let blocked = new Set();
let loading = null;
const listeners = new Set();
const emit = () => listeners.forEach((fn) => fn(blocked));

function load() {
  if (!loading) {
    loading = base44.auth
      .isAuthenticated()
      .then((ok) => (ok ? base44.entities.Block.list("-created_date", 500) : []))
      .then((rows) => {
        blocked = new Set((rows || []).map((b) => b.blocked_trader_id));
        emit();
      })
      .catch(() => {});
  }
  return loading;
}

export function useBlockedIds() {
  const [ids, setIds] = useState(blocked);
  useEffect(() => {
    listeners.add(setIds);
    load();
    return () => listeners.delete(setIds);
  }, []);
  return ids;
}

export async function setBlocked(traderId, block) {
  await base44.functions.invoke("blockTrader", { trader_id: traderId, action: block ? "block" : "unblock" });
  blocked = new Set(blocked);
  if (block) blocked.add(traderId);
  else blocked.delete(traderId);
  emit();
}