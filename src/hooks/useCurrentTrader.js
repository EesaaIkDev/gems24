import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { appParams } from "@/lib/app-params";
import { getMeta, setMeta, getRows, putRow } from "@/lib/localdb";

const QUERY_KEY = ["current-trader"];

/** One network round-trip shared by every useCurrentTrader() call site. */
async function fetchIdentity() {
  // Only a real "not signed in" answer means guest. An outage, or a login that
  // expired mid-session, fails instead, so the last known identity stays.
  const me = await base44.auth.me().catch((e) => {
    if (e.status === 401 && !appParams.token) return null;
    throw e;
  });
  if (!me) {
    setMeta("user", null);
    return { user: null, trader: null };
  }
  setMeta("user", me);
  const rows = await base44.entities.Trader.filter({ user_email: me.email });
  const trader = rows[0] || null;
  if (trader) putRow("Trader", trader);
  return { user: me, trader };
}

/**
 * Offline-first identity: renders from the locally cached user / trader row
 * immediately, then revalidates against Base44 in the background. All hook
 * instances share one react-query entry, so a page with several consumers
 * costs a single auth.me() + Trader.filter per stale window instead of one
 * pair per component.
 */
export default function useCurrentTrader() {
  const qc = useQueryClient();
  const [local, setLocal] = useState({ user: null, trader: null });
  const [localTried, setLocalTried] = useState(false);

  const query = useQuery({
    queryKey: QUERY_KEY,
    queryFn: fetchIdentity,
    staleTime: 30_000,
    retry: 1,
  });

  // Paint from cache first — never block the first render on the network.
  useEffect(() => {
    let alive = true;
    getMeta("user").then(async (cached) => {
      if (!alive || !cached) {
        if (alive) setLocalTried(true);
        return;
      }
      setLocal((l) => ({ ...l, user: l.user || cached }));
      const rows = await getRows("Trader");
      const mine = rows.find((r) => r.user_email === cached.email && !r._deleted);
      if (alive && mine) setLocal((l) => ({ ...l, trader: l.trader || mine }));
      if (alive) setLocalTried(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const reload = () => qc.invalidateQueries({ queryKey: QUERY_KEY });
  useEffect(() => {
    window.addEventListener("app:refresh", reload);
    return () => window.removeEventListener("app:refresh", reload);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resolved = query.data !== undefined;
  const user = resolved ? query.data.user : local.user;
  const trader = resolved ? query.data.trader : local.trader;

  // Mirror the old contract: cached identity short-circuits the spinner,
  // otherwise loading lasts until the first server answer (or failure).
  const loading = query.isPending && !(localTried && local.user && local.trader);

  return { user, trader, loading, synced: !query.isPending, failed: query.isError && !resolved, reload };
}