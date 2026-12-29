import React, { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

export default function ChatImage({ uri }) {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    setUrl(null);
    base44.integrations.Core.CreateFileSignedUrl({ file_uri: uri, expires_in: 3600 })
      .then(({ signed_url }) => setUrl(signed_url))
      .catch(() => setFailed(true));
  }, [uri]);

  useEffect(() => {
    load();
  }, [load]);

  if (failed)
    return (
      <button type="button" onClick={load} className="mb-1.5 flex h-40 w-52 max-w-full items-center justify-center rounded-xl bg-black/10 px-4 text-xs">
        Photo didn't load. Tap to try again.
      </button>
    );
  if (!url) return <div className="mb-1.5 h-40 w-52 max-w-full animate-pulse rounded-xl bg-black/10" />;
  return (
    <a href={url} target="_blank" rel="noreferrer" className="mb-1.5 block">
      <img src={url} alt="Shared photo" onError={() => setFailed(true)} className="max-h-72 min-h-24 w-full rounded-xl bg-black/10 object-cover" />
    </a>
  );
}