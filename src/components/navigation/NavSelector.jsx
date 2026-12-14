import React, { useRef } from "react";
import useNavSelectorMotion from "@/components/navigation/useNavSelectorMotion";

export default function NavSelector({ target, onSlot }) {
  const layer = useRef(null), tint = useRef(null), canvas = useRef(null);
  useNavSelectorMotion(layer, tint, canvas, target, onSlot);
  return (
    <div ref={layer} aria-hidden="true" data-glass-skip="" className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-full">
      <canvas ref={canvas} className="absolute max-w-none" style={{ width: 0, height: 0, opacity: 0 }} />
      <div ref={tint} className="absolute left-0 top-0 bg-primary/[0.16] dark:bg-[oklch(var(--primary-ink)/0.22)]" style={{ opacity: 0 }} />
    </div>
  );
}