import React from "react";
import { Button } from "@/components/ui/button";
import { Check } from "@/components/icons/IconMap";
import { LOYALTY_STEP, TIERS } from "@/lib/gems";
import TierBadge from "@/components/common/TierBadge";
import { haptic } from "@/lib/despia";

/**
 * A subscription tier presented like a gemstone grade card: the same tier badge
 * traders see across the app, its listing capacity as a filled carat meter, and
 * the placement it buys — no generic feature checklist.
 */
export default function TierRow({ tier, capacity, placement, anchor, current, locked, recommended, tag, price, priceLoading, onSelect }) {
  const t = TIERS[tier];
  const filled = Math.min(5, t.rank + 1);

  return (
    <div className={`rounded-xl border bg-card ${recommended ? "border-primary" : "border-border"}`}>
      <div className="px-4 py-4">
        <div className="flex items-center gap-2.5">
          <TierBadge tier={tier} />
          {(tag || recommended) && (
            <span className="text-[0.625rem] font-bold uppercase tracking-wider text-primary">
              {tag || "Most chosen"}
            </span>
          )}
          {current && (
            <span className="ml-auto inline-flex items-center gap-1 text-[0.6875rem] font-semibold text-primary">
              <Check className="h-3.5 w-3.5" /> Active
            </span>
          )}
        </div>

        <div className="mt-3 flex items-end justify-between gap-3">
          <div>
            <p className="flex items-center font-heading text-lg font-bold leading-none">
              {price ? (
                price
              ) : priceLoading ? (
                <span className="inline-block h-5 w-16 animate-pulse rounded-md bg-secondary" aria-label="Loading price" />
              ) : (
                <span className="font-body text-[0.8125rem] font-medium text-muted-foreground">Price shown in the app</span>
              )}
              <span className="ml-1 font-body text-[0.8125rem] font-medium text-muted-foreground">
                {price || priceLoading ? "per quarter" : "· billed every 3 months"}
              </span>
            </p>
            <p className="mt-1.5 text-[0.8125rem] text-muted-foreground">{capacity}</p>
            {anchor && <p className="mt-1 text-[0.75rem] leading-snug text-primary">{anchor}</p>}
            {LOYALTY_STEP[tier] > 0 && (
              <p className="mt-1 text-[0.75rem] leading-snug text-muted-foreground">
                +{LOYALTY_STEP[tier]} free listings every time you renew without a break
              </p>
            )}
          </div>
          <div className="flex items-end gap-1 pb-1" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className={`w-2 rounded-full ${i < filled ? "bg-primary" : "bg-secondary"}`}
                style={{ height: `${0.5 + i * 0.25}rem` }}
              />
            ))}
          </div>
        </div>

        <p className="mt-3 border-t border-border pt-3 text-[0.8125rem] leading-relaxed text-foreground/80">
          {placement}
        </p>

        <Button
          className="mt-4 w-full"
          disabled={current || locked}
          onClick={() => { haptic("heavy"); onSelect(tier); }}
        >
          {current ? "Current plan" : locked ? (tier === "platinum" ? "Business accounts only" : "Individual traders only") : `Choose ${t.label}`}
        </Button>
      </div>
    </div>
  );
}