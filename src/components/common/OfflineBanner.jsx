import React, { useEffect, useState } from "react";
import { CloudOff, RefreshCw } from "@/components/icons/IconMap";
import useOnline from "@/hooks/useOnline";
import { subscribePending } from "@/lib/offlineSync";
import { subscribeReachable } from "@/lib/apiHealth";

/** Thin status strip: offline mode, or queued changes waiting to sync. */
export default function OfflineBanner() {
  const online = useOnline();
  const [pending, setPending] = useState(0);

  const [reachable, setReachable] = useState(true);

  useEffect(() => subscribePending(setPending), []);
  useEffect(() => subscribeReachable(setReachable), []);

  if (online && reachable && !pending) return null;

  const offline = !online || !reachable;
  const label = online ? "Can't reach Gems24 on this connection" : "Offline";
  return (
    <div
      className="flex items-center justify-center gap-2 bg-secondary px-4 py-1.5 text-xs font-medium text-muted-foreground"
      style={{ paddingTop: "calc(var(--safe-top) + 0.375rem)" }}
      role="status"
    >
      {offline ? <CloudOff className="h-3.5 w-3.5" /> : <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
      {offline
        ? pending
          ? `${label} — ${pending} change${pending > 1 ? "s" : ""} will sync later`
          : online
            ? `${label}. Try another network.`
            : `${label} — showing saved data`
        : `Syncing ${pending} change${pending > 1 ? "s" : ""}…`}
    </div>
  );
}