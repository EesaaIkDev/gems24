import React from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";

export default function NavAddLink({ active, onClick }) {
  return (
    <Link to="/add" onClick={onClick} aria-label="Add a gemstone listing" aria-current={active ? "page" : undefined}
      data-glass-skip="" className="glass-press relative z-40 flex flex-col items-center justify-end gap-1 pb-1.5">
      <span className="glass-emerald -mt-5 flex h-12 w-12 items-center justify-center rounded-full">
        <Plus className="h-6 w-6 text-primary-foreground" strokeWidth={2.25} aria-hidden="true" />
      </span>
      <span className={`text-[0.6875rem] font-medium leading-none ${active ? "text-foreground" : "text-muted-foreground"}`}>Add</span>
    </Link>
  );
}