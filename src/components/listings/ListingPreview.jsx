import React from "react";
import { Image } from "@/components/ui/image";
import { Gem, FileText } from "@/components/icons/IconMap";
import { cap } from "@/lib/gems";

const pill = "rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold text-foreground/80";

/**
 * Compact live preview of the listing being created — mirrors the published
 * listing card/detail format without inventing any unstated facts.
 */
export default function ListingPreview({ photo, form, certCount = 0, large = false }) {
  const type = form.gemstone_type;
  const weight = form.weight_carats;
  const title = type ? cap(type) : "Your gemstone";
  const subtitle = weight ? `${Number(weight).toLocaleString(undefined, { maximumFractionDigits: 2 })} ct` : "Weight not set";

  return (
    <div
      className={`flex overflow-hidden rounded-2xl border border-border bg-card ${
        large ? "flex-col sm:flex-row" : "items-stretch"
      }`}
    >
      <div className={`relative shrink-0 overflow-hidden bg-secondary ${large ? "aspect-[4/3] w-full sm:aspect-auto sm:w-44" : "w-28"}`} style={large ? undefined : { minHeight: "7rem" }}>
        {photo ? (
          <Image src={photo} alt="Listing preview" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Gem className="h-7 w-7 text-muted-foreground/40" />
          </div>
        )}
        {certCount > 0 && (
          <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-full bg-background/85 px-2 py-0.5 text-[9px] font-semibold text-foreground/80 backdrop-blur-sm">
            <FileText className="h-3 w-3" /> Certificate attached
          </span>
        )}
      </div>

      <div className={`min-w-0 flex-1 ${large ? "p-4" : "px-3 py-2.5"}`}>
        <div className="flex items-baseline justify-between gap-2">
          <h3 className={`truncate font-bold ${large ? "text-lg" : "text-[15px]"}`}>{title}</h3>
          <span className={`whitespace-nowrap font-bold ${large ? "text-base" : "text-sm"}`}>{subtitle}</span>
        </div>
        <p className={`mt-0.5 text-muted-foreground ${large ? "text-xs" : "text-[10px]"}`}>
          {cap(form.treatment || "")}
          {form.color ? ` • ${form.color}` : ""}
          {form.origin ? ` • ${form.origin}` : ""}
        </p>
        <div className={`mt-2 flex flex-wrap gap-1 ${large ? "" : "hidden"}`}>
          <span className={pill}>{cap(form.treatment)}</span>
          {form.color && <span className={pill}>{form.color}</span>}
          {form.origin && <span className={pill}>{form.origin}</span>}
          <span className={pill}>{cap(form.status || "available")}</span>
        </div>
        {!large && (
          <p className="mt-1.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            {cap(form.status || "available")}
          </p>
        )}
        {form.description && large && (
          <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-foreground/80">{form.description}</p>
        )}
      </div>
    </div>
  );
}
