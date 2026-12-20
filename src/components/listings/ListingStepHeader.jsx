import React from "react";
import { Camera, ChevronLeft, CircleCheck, List, X } from "@/components/icons/IconMap";

const STEPS = [
  { label: "Photography", icon: Camera },
  { label: "Details", icon: List },
  { label: "Review", icon: CircleCheck },
];

/** Centered title, three-segment progress and labelled step icons for the listing flow. */
export default function ListingStepHeader({ stage, onBack, onClose }) {
  return (
    <header className="pt-1">
      <div className="flex items-start justify-between">
        <button
          type="button"
          onClick={onBack}
          className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full text-foreground/80"
          aria-label={stage > 0 ? "Back" : "Close"}
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <div className="min-w-0 flex-1 text-center">
          <h1 className="text-[20px] font-bold leading-tight">New listing</h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Step {stage + 1} of 3 · {STEPS[stage].label}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="-mr-2 flex h-10 w-10 items-center justify-center rounded-full text-foreground/80"
          aria-label="Close listing editor"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2" aria-hidden="true">
        {STEPS.map(({ label, icon: Icon }, i) => (
          <div key={label} className="flex flex-col items-center">
            <span className={`h-1 w-full rounded-full transition-colors ${i <= stage ? "bg-primary" : "bg-secondary"}`} />
            <Icon className={`mt-2 h-5 w-5 ${i === stage ? "text-primary" : "text-muted-foreground"}`} />
            <span className={`mt-1 text-[13px] ${i === stage ? "font-semibold text-primary" : "text-muted-foreground"}`}>
              {label}
            </span>
          </div>
        ))}
      </div>
    </header>
  );
}