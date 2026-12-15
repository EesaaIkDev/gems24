import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { GlassLayer } from "@/components/liquid-glass/glass-layer";

export default function NavAddLink({ active, onClick }) {
  // The emerald circle is its own body of tinted glass: it swells under the pointer,
  // grows on press, and `pulse` answers each tap with a launch swell into /add.
  const [pulse, setPulse] = useState(0);
  return (
    <Link to="/add" onClick={(e) => { setPulse((n) => n + 1); onClick?.(e); }} aria-label="Add a gemstone listing" aria-current={active ? "page" : undefined}
      data-glass-skip="" className="relative z-40 flex flex-col items-center justify-end gap-1 pb-1.5">
      <span data-glass-host="" data-glass-solo="" className="glass-emerald -mt-5 flex h-12 w-12 items-center justify-center rounded-full">
        <GlassLayer material="tinted" pull={false} pulse={pulse} />
        <Plus className="h-6 w-6 text-white" strokeWidth={2.25} aria-hidden="true" />
      </span>
      <span className={`text-[0.6875rem] font-medium leading-none ${active ? "text-foreground" : "text-muted-foreground"}`}>Add</span>
    </Link>
  );
}