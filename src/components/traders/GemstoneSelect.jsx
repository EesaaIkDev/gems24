import React from "react";
import { cap } from "@/lib/gems";
import { chipClass as chip } from "@/components/common/filterChip";
import { values, selected, toggle } from "@/components/common/filterValues";
import { haptic } from "@/lib/despia";
import { GEM_TYPES } from "@/lib/gems";

/**
 * Multi-select for gemstone specialties using toggle chips.
 * Traders can select which gemstone types they specialise in from the
 * standard GEM_TYPES list.
 */
export default function GemstoneSelect({ value = [], onChange, label = "What do you specialise in?" }) {
  const set = (gem) => {
    haptic("light");
    onChange(toggle(value, gem));
  };

  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">{label}</label>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={!values(value).length}
          className={chip(!values(value).length)}
          onClick={() => onChange([])}
        >
          None
        </button>
        {GEM_TYPES.map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={selected(value, g)}
            className={chip(selected(value, g))}
            onClick={() => set(g)}
          >
            {cap(g)}
          </button>
        ))}
      </div>
    </div>
  );
}
