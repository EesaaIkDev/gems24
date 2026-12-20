import React, { useEffect, useRef, useState } from "react";
import { Image } from "@/components/ui/image";
import { ChevronLeft, ChevronRight, FileText, ExternalLink, X, Loader2 } from "@/components/icons/IconMap";
import { certKind, resolveCertUrl } from "@/lib/certificates";
import { haptic } from "@/lib/despia";

/**
 * Fullscreen certificate viewer. Certificate files live in Base44 private
 * storage — this mints a short-lived signed URL through the `certFileUrl`
 * backend function (verified against the listing, or the owner's session)
 * before displaying. PDFs open in the system viewer — embedding a PDF in an
 * iframe is unreliable inside the Despia iOS WebView.
 */
export default function CertificateViewer({ certs, index, onClose, onNavigate, listingId }) {
  const [urls, setUrls] = useState({}); // file_uri → signed_url
  const [error, setError] = useState("");
  const cache = useRef(urls);
  cache.current = urls;

  const cert = index != null ? certs?.[index] : null;
  const uri = cert?.file_uri || null;

  useEffect(() => {
    if (!uri || cache.current[uri]) return;
    let alive = true;
    setError("");
    resolveCertUrl(uri, listingId)
      .then((u) => {
        if (!alive) return;
        if (u) setUrls((m) => ({ ...m, [uri]: u }));
        else setError("This certificate could not be opened.");
      })
      .catch(() => alive && setError("This certificate could not be opened."));
    return () => {
      alive = false;
    };
  }, [uri, listingId]);

  if (index == null || !cert) return null;

  const url = uri ? urls[uri] : null;
  const kind = certKind(cert.mime_type, cert.file_name);
  const isImage = kind === "jpg" || kind === "png";

  return (
    <div className="fixed inset-0 z-[80] flex flex-col bg-black/95" role="dialog" aria-modal="true" aria-label="Certificate viewer">
      <div className="flex items-center justify-between gap-3 px-4 pb-2 text-white" style={{ paddingTop: "calc(var(--safe-top) + 0.5rem)" }}>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{cert.file_name || "Certificate"}</p>
          <p className="text-[11px] text-white/60">
            {[cert.lab, cert.report_number && `#${cert.report_number}`].filter(Boolean).join(" · ") || "Seller-provided report"}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {certs.length > 1 && (
            <span className="mr-1 text-xs text-white/60">
              {index + 1}/{certs.length}
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10"
            aria-label="Close certificate"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-2">
        {certs.length > 1 && index > 0 && (
          <button
            type="button"
            onClick={() => { haptic("light"); onNavigate(index - 1); }}
            className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white"
            aria-label="Previous certificate"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}

        {!url && !error && (
          <Loader2 className="h-8 w-8 animate-spin text-white/70" aria-label="Opening certificate" />
        )}
        {error && <p className="px-6 text-center text-sm text-white/70">{error}</p>}

        {url && isImage && (
          <Image src={url} alt={cert.file_name || "Certificate"} className="max-h-full max-w-full object-contain" />
        )}
        {url && !isImage && (
          <div className="flex flex-col items-center gap-4 px-6 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/10">
              <FileText className="h-10 w-10 text-white/80" />
            </div>
            <div>
              <p className="text-base font-semibold text-white">{cert.file_name || "Certificate PDF"}</p>
              <p className="mt-1 text-sm text-white/60">PDF documents open in your system viewer.</p>
            </div>
            <button
              type="button"
              onClick={() => window.open(url, "_blank")}
              className="flex items-center gap-2 rounded-full bg-[#00a86b] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <ExternalLink className="h-4 w-4" /> Open PDF
            </button>
          </div>
        )}

        {certs.length > 1 && index < certs.length - 1 && (
          <button
            type="button"
            onClick={() => { haptic("light"); onNavigate(index + 1); }}
            className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white"
            aria-label="Next certificate"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>

      <p className="px-6 pb-6 pt-2 text-center text-[11px] text-white/50" style={{ paddingBottom: "calc(var(--safe-bottom) + 0.75rem)" }}>
        Seller-provided report — not independently verified by Gems24.
      </p>
    </div>
  );
}
