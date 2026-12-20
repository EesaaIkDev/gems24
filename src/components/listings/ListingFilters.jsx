import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import BottomSheet from "@/components/ui/bottom-sheet";
import { SlidersHorizontal } from "@/components/icons/IconMap";
import { GlassSelect } from "@/components/liquid-glass/glass-select";
import { GlassButtonGroup, GlassButtonGroupItem } from "@/components/liquid-glass";
import { GEM_TYPES, TREATMENTS, cap } from "@/lib/gems";
import CountryFilter from "@/components/common/CountryFilter";
import { values } from "@/components/common/filterValues";
import { haptic } from "@/lib/despia";

const ALL = "all";

export default function ListingFilters({ filters, setFilters, countries }) {
  const [open, setOpen] = useState(false);
  const set = (k, v) => setFilters((f) => ({ ...f, [k]: v }));
  const choose = (k, v) => {
    haptic("light");
    set(k, v);
  };
  const secondaryCount = values(filters.treatment).length + values(filters.country).length + (filters.minCt || filters.maxCt ? 1 : 0);
  const primaryCount = values(filters.type).length;

  const clearAll = () => {
    haptic("heavy");
    setFilters({ q: filters.q, type: [], treatment: [], country: [], minCt: "", maxCt: "" });
  };

  // GlassSelect is single-value; the filters state stays an array for the query layer.
  const typeValue = filters.type.length === 1 ? filters.type[0] : ALL;
  const treatmentValue = filters.treatment.length === 1 ? filters.treatment[0] : ALL;

  return (
    <>
      {/* Gem type chips and Filters button */}
      <div className="flex gap-1.5 overflow-x-auto -mx-3.5 px-3.5 pb-1 scrollbar-none fade-x" data-no-pull-to-refresh>
        <button
          type="button"
          aria-pressed={!primaryCount}
          onClick={() => {
            haptic("light");
            choose("type", []);
          }}
          className="shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors border-border bg-background text-muted-foreground hover:bg-secondary aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary dark:aria-pressed:border-primary/50 dark:aria-pressed:bg-popover"
        >
          All
        </button>
        {GEM_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={values(filters.type).includes(t)}
            onClick={() => {
              haptic("light");
              choose("type", values(filters.type).includes(t) ? [] : [t]);
            }}
            className="shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors border-border bg-background text-muted-foreground hover:bg-secondary aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary dark:aria-pressed:border-primary/50 dark:aria-pressed:bg-popover"
          >
            {cap(t)}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            haptic("light");
            setOpen(true);
          }}
          className={`relative shrink-0 flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
            secondaryCount ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground hover:bg-secondary"
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filters{secondaryCount ? ` · ${secondaryCount}` : ""}
        </button>
      </div>

      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        title="Filter stones"
        description="Narrow the marketplace without losing your search."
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
          <FilterSection label="Treatment">
            <GlassSelect
              label="Treatment"
              placeholder="Any treatment"
              className="!w-full"
              value={treatmentValue}
              onValueChange={(v) => choose("treatment", !v || v === ALL ? [] : [v])}
              options={[
                { value: ALL, label: "Any treatment" },
                ...TREATMENTS.map((t) => ({ value: t, label: cap(t) })),
              ]}
            />
          </FilterSection>

          <FilterSection label="Seller location">
            <CountryFilter countries={countries} selected={values(filters.country)} onChange={(v) => choose("country", v)} />
          </FilterSection>

          <FilterSection label="Carat weight">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
              <Input
                type="number"
                min="0"
                inputMode="decimal"
                value={filters.minCt}
                onChange={(e) => set("minCt", e.target.value)}
                placeholder="Minimum"
                className="h-11 rounded-xl bg-background"
              />
              <span className="text-xs text-muted-foreground">to</span>
              <Input
                type="number"
                min="0"
                inputMode="decimal"
                value={filters.maxCt}
                onChange={(e) => set("maxCt", e.target.value)}
                placeholder="Maximum"
                className="h-11 rounded-xl bg-background"
              />
            </div>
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