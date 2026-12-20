import React from "react";
import { Box, Camera, ChevronRight, Focus, Images, Info, Sun } from "@/components/icons/IconMap";

const TIPS = [
  { label: "Good lighting", icon: Sun },
  { label: "Multiple angles", icon: Box },
  { label: "Clear & sharp", icon: Focus },
];

function Row({ icon: Icon, label, onClick }) {
  return (
    <button type="button" onClick={onClick} className="tap-scale flex w-full items-center gap-4 border-b border-border py-4 text-left">
      <Icon className="h-6 w-6 shrink-0" />
      <span className="flex-1 text-[16px] font-semibold">{label}</span>
      <ChevronRight className="h-5 w-5 text-foreground/70" />
    </button>
  );
}

/** First step before any photo is added: intro card, pick/take rows and photo tips. */
export default function PhotoEmptyState({ onChoose, onTake }) {
  return (
    <div className="listing-enter">
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-foreground/30 px-6 py-8 text-center">
        <Images className="h-14 w-14 text-muted-foreground" strokeWidth={1.25} />
        <h2 className="mt-4 text-[20px] font-bold">Showcase your stone</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
          Well-lit, true-to-colour photos sell stones. The first photo becomes the cover.
        </p>
      </div>

      <div className="mt-3 px-1">
        <Row icon={Images} label="Choose photos" onClick={onChoose} />
        <Row icon={Camera} label="Take photo" onClick={onTake} />
      </div>

      <div className="mt-6 grid grid-cols-3 divide-x divide-border">
        {TIPS.map(({ label, icon: Icon }) => (
          <div key={label} className="flex flex-col items-center gap-2 px-1 text-center">
            <Icon className="h-6 w-6" strokeWidth={1.5} />
            <span className="text-[13px] text-foreground/85">{label}</span>
          </div>
        ))}
      </div>

      <p className="mt-6 flex items-center justify-center gap-2 text-[13px] text-muted-foreground">
        <Info className="h-4 w-4" /> JPG, PNG or WebP · up to 15 MB each
      </p>
    </div>
  );
}