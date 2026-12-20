import React from "react";
import { Image } from "@/components/ui/image";
import { Gem } from "@/components/icons/IconMap";
import { listingAlt } from "@/lib/seo";
import { cap } from "@/lib/gems";

/** Up to three listing photos for a trader, shown under their details. */
export default function TraderListingStrip({ listings }) {
  if (!listings?.length) return null;
  return (
    <div className="grid grid-cols-3 gap-1.5 px-3.5 pb-3.5">
      {listings.slice(0, 3).map((l) => (
        <div key={l.id} className="relative aspect-square overflow-hidden rounded-xl bg-secondary">
          <Image src={l.photos[0]} alt={listingAlt(l)} className="h-full w-full" />
          <span className="absolute inset-x-1 bottom-1 flex items-center gap-1 truncate rounded-full bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
            <Gem className="h-2.5 w-2.5 shrink-0" />
            <span className="truncate">{l.weight_carats} ct {cap(l.gemstone_type)}</span>
          </span>
        </div>
      ))}
    </div>
  );
}