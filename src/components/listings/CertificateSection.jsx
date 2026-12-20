import React, { useEffect, useRef, useState } from "react";
import { Image } from "@/components/ui/image";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, ImagePlus, Camera, Loader2, RefreshCw, Eye, X } from "@/components/icons/IconMap";
import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionList,
  GlassAccordionTrigger,
} from "@/components/liquid-glass/glass-accordion";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { haptic } from "@/lib/despia";
import useGlassLite from "@/hooks/useGlassLite";
import { useToast } from "@/components/ui/use-toast";
import CertificateViewer from "@/components/listings/CertificateViewer";
import {
  CERT_ACCEPT,
  CERT_MAX_COUNT,
  CERT_MAX_MB,
  LABORATORIES,
  certDisplay,
  certFileError,
  certKind,
} from "@/lib/certificates";

const fmtSize = (bytes) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

function CertThumb({ item }) {
  const kind = certKind(item.type, item.name);
  // Only local blobs and resolved http(s) URLs are displayable — a private
  // file_uri is a storage key, not a fetchable URL, so documents show an icon.
  const previewable =
    kind && kind !== "pdf" && item.preview && /^(blob:|https?:)/.test(item.preview);
  if (previewable) {
    return <Image src={item.preview} alt={item.name} className="h-14 w-14 rounded-xl object-cover" />;
  }
  return (
    <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-border/70 bg-secondary/70">
      <FileText className="h-6 w-6 text-muted-foreground" />
    </div>
  );
}

function CertRow({ item, labOptions, onPatch, onRetry, onRemove, onReplace, onView }) {
  const lite = useGlassLite();
  const fieldGlass = lite ? { blur: 0.8, tint: 0.5 } : { blur: 1.5, tint: 0.62 };
  const meta = item.meta || {};
  const lab = meta.lab || "";
  const isOther = lab === "Other";
  const ready = item.status === "ready";

  return (
    <div className="rounded-2xl border border-border bg-card p-3 shadow-sm">
      <div className="flex items-center gap-3">
        <CertThumb item={item} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold">{item.name}</p>
          <p className="truncate text-[11px] text-muted-foreground">
            {item.type === "application/pdf" ? "PDF" : item.type?.replace("image/", "").toUpperCase() || "File"}
            {" · "}
            {fmtSize(item.size)}
            {meta.lab_name || (lab && lab !== "Other" ? ` · ${lab}` : "")}
            {meta.report_number ? ` · #${meta.report_number}` : ""}
          </p>
        </div>
        {item.status === "uploading" && <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" />}
        {item.status === "error" && (
          <button
            type="button"
            onClick={() => onRetry(item.id)}
            className="flex shrink-0 items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-1 text-[11px] font-semibold text-destructive"
          >
            <RefreshCw className="h-3 w-3" /> Retry
          </button>
        )}
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary"
          aria-label={`Remove ${item.name}`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {item.status === "error" && item.error && (
        <p className="mt-1.5 text-[11px] text-destructive">{item.error}</p>
      )}

      {/* Metadata — only meaningful once the file itself is safely uploaded. */}
      {ready && (
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-muted-foreground">Laboratory</label>
            <Select
              value={lab || undefined}
              onValueChange={(v) => {
                onPatch(item.id, { meta: { ...meta, lab: v || "", lab_name: v === "Other" ? meta.lab_name || "" : "" } });
                haptic("light");
              }}
            >
              <SelectTrigger className="h-10 text-[13px]"><SelectValue placeholder="Select lab" /></SelectTrigger>
              <SelectContent>
                {labOptions.map((l) => (
                  <SelectItem key={l} value={l}>{l}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {isOther && (
              <GlassInput size="sm" {...fieldGlass}
                value={meta.lab_name || ""}
                onChange={(e) => onPatch(item.id, { meta: { ...meta, lab_name: e.target.value } })}
                placeholder="Laboratory name"
                aria-label="Laboratory name"
                className="mt-1 w-full"
              />
            )}
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-muted-foreground">Report / certificate no.</label>
            <GlassInput size="sm" {...fieldGlass}
              value={meta.report_number || ""}
              onChange={(e) => onPatch(item.id, { meta: { ...meta, report_number: e.target.value } })}
              placeholder="e.g. 2211-4588"
              aria-label="Report or certificate number"
              className="w-full"
            />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-[11px] font-medium text-muted-foreground">Report date (optional)</label>
            <input
              type="date"
              value={meta.report_date || ""}
              onChange={(e) => onPatch(item.id, { meta: { ...meta, report_date: e.target.value } })}
              className="h-10 w-full rounded-xl border border-border bg-secondary/60 px-3 text-[13px] text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
              aria-label="Report date"
            />
          </div>
        </div>
      )}

      {ready && (
        <div className="mt-3 flex items-center gap-4">
          <button
            type="button"
            onClick={onView}
            className="flex items-center gap-1 text-[11px] font-semibold text-primary"
          >
            <Eye className="h-3.5 w-3.5" /> Preview
          </button>
          <button
            type="button"
            onClick={() => onReplace(item.id)}
            className="text-[11px] font-medium text-muted-foreground"
          >
            Replace
          </button>
          <span className="ml-auto text-[10px] font-medium uppercase tracking-wide text-muted-foreground/70">
            Seller provided
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * "Gemstone certification" — optional seller-provided lab reports.
 * `media` is a useMediaItems instance; metadata lives on item.meta.
 */
export default function CertificateSection({ media, labOptions = LABORATORIES, listingId = null }) {
  const { items, addFiles, retry, remove, replace, patch, clearTransient } = media;
  const { toast } = useToast();
  const fileRef = useRef(null);
  const cameraRef = useRef(null);
  const replaceRef = useRef(null);
  const [replaceId, setReplaceId] = useState(null);
  const [viewIndex, setViewIndex] = useState(null);

  // Surface validation rejections once, then clear them.
  useEffect(() => {
    const bad = items.find((it) => it.meta?.transient);
    if (bad) {
      toast({ title: "Certificate not added", description: bad.error });
      clearTransient();
    }
  }, [items, toast, clearTransient]);

  const certs = items.filter((it) => !it.meta?.transient);
  const readyCerts = certs.filter((it) => it.status === "ready" && it.url);
  const viewCerts = readyCerts.map(certDisplay);
  const full = certs.length >= CERT_MAX_COUNT;

  const summary =
    certs.length === 0
      ? "No certificate attached"
      : `${certs.length} certificate${certs.length === 1 ? "" : "s"} attached`;

  const onFiles = (e, forReplace = false) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    if (forReplace && replaceId) {
      const err = certFileError(files[0]);
      if (err) {
        patch(replaceId, { status: "error", error: err });
        haptic("error");
        return;
      }
      replace(replaceId, files[0]);
      setReplaceId(null);
      return;
    }
    // Enforce the count limit before handing files to the upload queue.
    const room = CERT_MAX_COUNT - certs.length;
    if (room <= 0) return;
    addFiles(files.slice(0, room));
  };

  const onReplace = (id) => {
    setReplaceId(id);
    replaceRef.current?.click();
  };

  return (
    <GlassAccordion variant="tiles" className="w-full">
      <GlassAccordionList aria-label="Optional listing sections" className="w-full">
        <GlassAccordionItem value="certification">
          <GlassAccordionTrigger className="w-full justify-between">
            <span className="flex items-baseline gap-2">
              Gemstone certification
              <span className="text-[11px] font-normal text-muted-foreground">· {summary}</span>
            </span>
          </GlassAccordionTrigger>
          <GlassAccordionContent>
            <div className="space-y-3">
              <p className="text-[12px] leading-relaxed text-muted-foreground">
                Attach lab reports or certificates buyers can review — GIA, GRS, Gübelin and
                others. They are visible to anyone who can view the published listing and are
                <span className="font-medium text-foreground"> seller-provided</span>, not
                independently verified. Avoid documents containing personal information.
              </p>

              {certs.map((it) => (
                <CertRow
                  key={it.id}
                  item={it}
                  labOptions={labOptions}
                  onPatch={patch}
                  onRetry={retry}
                  onRemove={remove}
                  onReplace={onReplace}
                  onView={() => {
                    const vi = viewCerts.findIndex((c) => c.file_uri === it.url);
                    if (vi >= 0) {
                      setViewIndex(vi);
                      haptic("light");
                    }
                  }}
                />
              ))}

              {!full && (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-dashed border-border text-[13px] font-semibold text-foreground/80 transition-colors hover:border-primary/50"
                  >
                    <ImagePlus className="h-4 w-4" /> Add certificate
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraRef.current?.click()}
                    className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-dashed border-border text-[13px] font-semibold text-foreground/80 transition-colors hover:border-primary/50"
                  >
                    <Camera className="h-4 w-4" /> Photograph report
                  </button>
                </div>
              )}
              {full && (
                <p className="text-[12px] text-muted-foreground">
                  Maximum of {CERT_MAX_COUNT} certificates reached.
                </p>
              )}
              <p className="text-[11px] text-muted-foreground">
                PDF, JPG or PNG · up to {CERT_MAX_MB} MB each · {CERT_MAX_COUNT} max
              </p>
            </div>
          </GlassAccordionContent>
        </GlassAccordionItem>
      </GlassAccordionList>

      <input
        ref={fileRef}
        type="file"
        accept={CERT_ACCEPT}
        multiple
        className="hidden"
        onChange={(e) => onFiles(e)}
      />
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => onFiles(e)}
      />
      <input
        ref={replaceRef}
        type="file"
        accept={CERT_ACCEPT}
        className="hidden"
        onChange={(e) => onFiles(e, true)}
      />

      <CertificateViewer
        certs={viewCerts}
        index={viewIndex}
        listingId={listingId}
        onClose={() => setViewIndex(null)}
        onNavigate={setViewIndex}
      />
    </GlassAccordion>
  );
}
