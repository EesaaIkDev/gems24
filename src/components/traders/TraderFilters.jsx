import React, { useState } from "react";
import BottomSheet from "@/components/ui/bottom-sheet";
import { SlidersHorizontal } from "@/components/icons/IconMap";
import { GEM_TYPES, TIER_ORDER, TIERS, cap } from "@/lib/gems";
import { Switch } from "@/components/ui/switch";
import { chipClass as chip } from "@/components/common/filterChip";
import CountryFilter from "@/components/common/CountryFilter";
import { values, selected, toggle } from "@/components/common/filterValues";
import { haptic } from "@/lib/despia";
import { GlassButtonGroup, GlassButtonGroupItem } from "@/components/liquid-glass";

export default function TraderFilters({ filters, setFilters, countries, specialties = GEM_TYPES }) {
  const [open, setOpen] = useState(false);
  // Every control here is a toggle, so each change ticks.
  const update = (fn) => {
    haptic("light");
    setFilters(fn);
  };
  const set = (k, v) => update((f) => ({ ...f, [k]: toggle(f[k], v) }));
  const secondaryCount =
    values(filters.tier).length + values(filters.country).length + (filters.exp ? 1 : 0) + (filters.verifiedOnly ? 1 : 0);

  const clearAll = () => {
    haptic("heavy");
    update(() => ({ specialty: [], tier: [], country: [], exp: "", verifiedOnly: false }));
  };

  return (
    <>
      <div className="flex gap-1.5 overflow-x-auto -mx-3.5 px-3.5 pb-1 scrollbar-none fade-x" data-no-pull-to-refresh>
        <button
          type="button"
          onClick={() => {
            haptic("light");
            setOpen(true);
          }}
          className={`relative shrink-0 flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors before:absolute before:-inset-y-1 before:inset-x-0 before:content-[''] ${
            secondaryCount ? "border-primary bg-accent text-accent-foreground" : "border-border bg-background text-muted-foreground hover:bg-secondary"
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filters{secondaryCount ? ` · ${secondaryCount}` : ""}
        </button>
        <button aria-pressed={!values(filters.specialty).length} className={chip(!values(filters.specialty).length)} onClick={() => update((f) => ({ ...f, specialty: [] }))}>
          All
        </button>
        {specialties.map((g) => (
          <button key={g} aria-pressed={selected(filters.specialty, g)} className={chip(selected(filters.specialty, g))} onClick={() => set("specialty", g)}>
            {cap(g)}
          </button>
        ))}
      </div>

      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        title="Filter traders"
        description="Choose a membership grade, experience, location or verification."
        footer={
          <GlassButtonGroup aria-label="Filter actions">
            <GlassButtonGroupItem
              onClick={clearAll}
              className="text-sm font-medium"
            >
              Clear all
            </GlassButtonGroupItem>
            <GlassButtonGroupItem
              onClick={() => { haptic("heavy"); setOpen(false); }}
              className="text-sm font-medium"
            >
              Show results
            </GlassButtonGroupItem>
          </GlassButtonGroup>
        }
      >
        <div className="space-y-5 pb-4">
          <FilterSection label="Membership grade">
            <div className="flex flex-wrap gap-2">
              {TIER_ORDER.map((t) => (
                <button key={t} aria-pressed={selected(filters.tier, t)} className={chip(selected(filters.tier, t))} onClick={() => set("tier", t)}>
                  {TIERS[t].label}
                </button>
              ))}
            </div>
          </FilterSection>

          <FilterSection label="Years of experience">
            <div className="flex flex-wrap gap-2">
              {["", "1", "3", "5", "10", "15"].map((y) => (
                <button
                  key={y || "any"}
                  aria-pressed={(filters.exp || "") === y}
                  className={chip((filters.exp || "") === y)}
                  onClick={() => update((f) => ({ ...f, exp: f.exp === y ? "" : y }))}
                >
                  {y ? `${y}+ yrs` : "Any"}
                </button>
              ))}
            </div>
          </FilterSection>

          <FilterSection label="Verification">
            <div className="flex w-full items-center justify-between rounded-xl border border-border bg-secondary/50 px-3.5 py-2.5">
              <span className="text-sm font-medium">Verified traders only</span>
              <Switch
                checked={!!filters.verifiedOnly}
                onCheckedChange={(v) => update((f) => ({ ...f, verifiedOnly: !!v }))}
              />
            </div>
          </FilterSection>

          <FilterSection label="Location">
            <CountryFilter countries={countries} selected={values(filters.country)} onChange={(v) => update((f) => ({ ...f, country: v }))} />
          </FilterSection>
        </div>
      </BottomSheet>
    </>
  );
}

function FilterSection({ label, children }) {
  return (
    <section>
      <p className="mb-2 text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
      {children}
    </section>
  );
}