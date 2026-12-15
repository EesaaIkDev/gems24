import React, { useEffect, useRef, useState } from "react";
import { Image } from "@/components/ui/image";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Gem,
  ImagePlus,
  Loader2,
  RefreshCw,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassLayer } from "@/components/liquid-glass/glass-layer";
import { haptic } from "@/lib/despia";
import { useToast } from "@/components/ui/use-toast";

const THUMB = 76; // px, matches w-[4.75rem]
const GAP = 8; // px, matches gap-2
const PITCH = THUMB + GAP;

function StatusOverlay({ item, onRetry }) {
  if (item.status === "uploading")
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-background/55 backdrop-blur-[2px]">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <span className="text-[10px] font-medium text-foreground/80">Uploading</span>
      </div>
    );
  if (item.status === "error")
    return (
      <div
        role="button"
        tabIndex={-1}
        onClick={(e) => {
          e.stopPropagation();
          onRetry(item.id);
        }}
        className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-1 bg-destructive/15 backdrop-blur-[2px]"
        aria-label={`Retry uploading ${item.name}`}
      >
        <RefreshCw className="h-5 w-5 text-destructive" />
        <span className="text-[10px] font-medium text-destructive">Tap to retry</span>
      </div>
    );
  return null;
}

/**
 * Stage 1 — the photography studio. `media` is the result of useMediaItems;
 * item order is the display order and index 0 is the cover photograph.
 */
export default function PhotoStudio({ media }) {
  const { items, addFiles, retry, remove, replace, moveId, clearTransient } = media;
  const { toast } = useToast();
  const galleryRef = useRef(null);
  const cameraRef = useRef(null);
  const replaceRef = useRef(null);
  const stripRef = useRef(null);

  const [lightbox, setLightbox] = useState(null);
  const [drag, setDrag] = useState(null); // { id, index, dx, active }
  const dragRef = useRef(null);
  const suppressClick = useRef(false);

  // Surface validation rejections once, then clear them.
  useEffect(() => {
    const bad = items.find((it) => it.meta?.transient);
    if (bad) {
      toast({ title: "Photo not added", description: bad.error });
      clearTransient();
    }
  }, [items, toast, clearTransient]);

  const real = items.filter((it) => !it.meta?.transient);
  const cover = real[0];

  const onFiles = (e) => {
    addFiles(e.target.files);
    e.target.value = "";
  };

  const slotCenter = (index) => {
    const strip = stripRef.current;
    if (!strip) return 0;
    const rect = strip.getBoundingClientRect();
    return rect.left - strip.scrollLeft + index * PITCH + THUMB / 2;
  };

  const indexOf = (id) => real.findIndex((it) => it.id === id);

  const onThumbDown = (e, item, index) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragRef.current = {
      id: item.id,
      index,
      startX: e.clientX,
      pointerId: e.pointerId,
      active: false,
      target: index,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onThumbMove = (e) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    if (!d.active && Math.abs(dx) > 8) {
      d.active = true;
      setDrag({ id: d.id, index: d.index, dx: 0, active: true });
      haptic("light");
    }
    if (!d.active) return;
    // Live reorder: the slot under the finger becomes the item's new home.
    const strip = stripRef.current;
    if (strip) {
      const rect = strip.getBoundingClientRect();
      const rel = e.clientX - (rect.left - strip.scrollLeft);
      const target = Math.max(0, Math.min(real.length - 1, Math.round((rel - THUMB / 2) / PITCH)));
      const cur = indexOf(d.id);
      if (target !== cur) {
        moveId(d.id, target);
        d.index = target;
        haptic("light"); // restrained tick when the photo crosses a slot
      }
    }
    // Keep the dragged photo under the finger relative to its current slot.
    const cur = indexOf(d.id);
    setDrag({ id: d.id, index: cur, dx: e.clientX - slotCenter(cur), active: true });
  };

  const onThumbUp = (e) => {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d) return;
    if (d.active) {
      suppressClick.current = true;
      setTimeout(() => (suppressClick.current = false), 50);
      haptic("light");
    }
    setDrag(null);
  };

  const openLightbox = (i) => {
    if (suppressClick.current) return;
    setLightbox(i);
    haptic("light");
  };

  const setCover = (i) => {
    if (i === 0) return;
    moveId(real[i].id, 0);
    haptic("success");
  };

  const lightboxItem = lightbox != null ? real[lightbox] : null;

  /* ------------------------------ empty state ------------------------------ */
  if (!real.length) {
    return (
      <div className="listing-enter">
        <div
          data-glass-host=""
          className="relative flex flex-col items-center gap-4 overflow-visible rounded-3xl border border-border/60 px-6 pb-7 pt-8 text-center"
        >
          <GlassLayer material="tinted" pull={false} swell={false} />
          <div className="glass-emerald flex h-16 w-16 items-center justify-center rounded-2xl">
            <Gem className="h-8 w-8 text-white" strokeWidth={1.75} />
          </div>
          <div>
            <h2 className="text-lg font-bold">Showcase your stone</h2>
            <p className="mx-auto mt-1 max-w-[16rem] text-[13px] leading-relaxed text-muted-foreground">
              Well-lit, true-to-colour photos sell stones. The first photo becomes the cover.
            </p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:flex-row">
            <GlassButton material="tinted" className="w-full bg-[#00a86b] text-white hover:bg-[#00935e]" onClick={() => galleryRef.current?.click()}>
              <ImagePlus className="h-4 w-4" /> Choose photos
            </GlassButton>
            <GlassButton className="w-full" onClick={() => cameraRef.current?.click()}>
              <Camera className="h-4 w-4" /> Take photo
            </GlassButton>
          </div>
          <p className="text-[11px] text-muted-foreground">JPG, PNG or WebP · up to 15 MB each</p>
        </div>

        <input ref={galleryRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={onFiles} />
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFiles} />
      </div>
    );
  }

  /* -------------------------------- studio --------------------------------- */
  return (
    <div className="listing-enter space-y-3">
      {/* Cover hero */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => openLightbox(0)}
        onKeyDown={(e) => e.key === "Enter" && openLightbox(0)}
        className="relative block w-full cursor-pointer overflow-hidden rounded-2xl bg-secondary"
        style={{ aspectRatio: "4 / 3" }}
        aria-label="View cover photo"
      >
        <Image src={cover.preview} alt="Cover photo" className="h-full w-full object-cover" />
        <StatusOverlay item={cover} onRetry={retry} />
        <span className="absolute left-2.5 top-2.5 rounded-full bg-background/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary backdrop-blur-sm">
          Cover
        </span>
        {cover.status !== "ready" && (
          <span className="absolute bottom-2.5 right-2.5 rounded-full bg-background/85 px-2.5 py-1 text-[10px] font-semibold text-foreground/80 backdrop-blur-sm">
            {cover.status === "uploading" ? "Uploading…" : "Upload failed"}
          </span>
        )}
      </div>

      {/* Filmstrip: drag to reorder, tap to preview */}
      <div ref={stripRef} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none">
        {real.map((it, i) => {
          const isDrag = drag?.id === it.id;
          return (
            <div
              key={it.id}
              className="relative shrink-0"
              style={{ width: THUMB, height: THUMB }}
            >
              <button
                type="button"
                onPointerDown={(e) => onThumbDown(e, it, i)}
                onPointerMove={onThumbMove}
                onPointerUp={onThumbUp}
                onPointerCancel={onThumbUp}
                onClick={() => openLightbox(i)}
                className={`media-thumb-in relative h-full w-full touch-none overflow-hidden rounded-xl border-2 bg-secondary transition-transform duration-150 ${
                  i === 0 ? "border-primary" : "border-transparent"
                } ${isDrag ? "z-10 scale-105 shadow-lg" : ""}`}
                style={isDrag ? { transform: `translateX(${drag.dx}px)` } : undefined}
                aria-label={`Photo ${i + 1}${i === 0 ? " (cover)" : ""}`}
              >
                <Image src={it.preview} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                <StatusOverlay item={it} onRetry={retry} />
              </button>

              {/* quick remove */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  remove(it.id);
                }}
                className="absolute -right-1.5 -top-1.5 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-background shadow-sm"
                aria-label={`Remove photo ${i + 1}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>

              {/* set as cover */}
              {i > 0 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCover(i);
                  }}
                  className="absolute bottom-1 left-1 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-background/85 shadow-sm backdrop-blur-sm"
                  aria-label={`Make photo ${i + 1} the cover`}
                >
                  <Star className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              )}
            </div>
          );
        })}

        {/* add tiles */}
        <button
          type="button"
          onClick={() => galleryRef.current?.click()}
          className="flex h-[4.75rem] w-[4.75rem] shrink-0 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-primary/50"
          aria-label="Add photos from gallery"
        >
          <ImagePlus className="h-5 w-5" />
          <span className="text-[9px] font-medium">Gallery</span>
        </button>
        <button
          type="button"
          onClick={() => cameraRef.current?.click()}
          className="flex h-[4.75rem] w-[4.75rem] shrink-0 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-primary/50"
          aria-label="Take a photo"
        >
          <Camera className="h-5 w-5" />
          <span className="text-[9px] font-medium">Camera</span>
        </button>
      </div>

      <p className="px-1 text-[11px] leading-relaxed text-muted-foreground">
        Drag photos to reorder — the first is the cover. Tap a photo for a closer look.
      </p>

      <input ref={galleryRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={onFiles} />
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFiles} />
      <input
        ref={replaceRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file && lightbox != null && real[lightbox]) replace(real[lightbox].id, file);
          e.target.value = "";
        }}
      />

      {/* Lightbox */}
      {lightboxItem && (
        <div className="fixed inset-0 z-[70] flex flex-col bg-black/90" role="dialog" aria-modal="true" aria-label="Photo preview">
          <div className="flex items-center justify-between px-4 pb-2" style={{ paddingTop: "calc(var(--safe-top) + 0.5rem)" }}>
            <span className="text-sm font-medium text-white/80">
              {lightbox + 1} of {real.length}
            </span>
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"
              aria-label="Close preview"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-hidden">
            {lightbox > 0 && (
              <button
                type="button"
                onClick={() => setLightbox(lightbox - 1)}
                className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white"
                aria-label="Previous photo"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}
            <Image src={lightboxItem.preview} alt={`Photo ${lightbox + 1}`} className="max-h-full max-w-full object-contain" />
            {lightbox < real.length - 1 && (
              <button
                type="button"
                onClick={() => setLightbox(lightbox + 1)}
                className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white"
                aria-label="Next photo"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}
            {lightboxItem.status !== "ready" && (
              <div className="absolute inset-0 flex items-center justify-center">
                {lightboxItem.status === "uploading" ? (
                  <Loader2 className="h-8 w-8 animate-spin text-white/80" />
                ) : (
                  <button
                    type="button"
                    onClick={() => retry(lightboxItem.id)}
                    className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur"
                  >
                    Retry upload
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-2 px-4 pb-6" style={{ paddingBottom: "calc(var(--safe-bottom) + 1.25rem)" }}>
            {lightbox > 0 && (
              <GlassButton size="sm" onClick={() => setCover(lightbox)}>
                <Star className="h-4 w-4" /> Set as cover
              </GlassButton>
            )}
            <GlassButton
              size="sm"
              onClick={() => {
                replaceRef.current?.click();
              }}
            >
              <RefreshCw className="h-4 w-4" /> Replace
            </GlassButton>
            <GlassButton
              size="sm"
              onClick={() => {
                remove(lightboxItem.id);
                setLightbox(null);
              }}
            >
              <Trash2 className="h-4 w-4" /> Remove
            </GlassButton>
          </div>
        </div>
      )}
    </div>
  );
}
