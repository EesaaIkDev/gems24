import React from "react";
import { Link } from "react-router-dom";
import NumberFlow from "@number-flow/react";

// A tab plus the flat green highlight the glass lens grows out of and settles back into.
export default function NavTab({ to, label, icons, active, badge, onClick }) {
  const Icon = active ? icons.Active : icons.Inactive;
  return (
    <Link to={to} onClick={onClick} draggable={false} role="radio" aria-checked={active}
      aria-label={badge > 0 ? `${label}, ${badge} unread` : label} aria-current={active ? "page" : undefined}
      className={`relative my-1 flex flex-col items-center justify-center gap-0.5 rounded-full ${active
        ? "text-primary [[data-glass-traveling]_&]:text-muted-foreground"
        : "text-muted-foreground"}`}>
      {active && <span aria-hidden data-glass-highlight="" className="absolute inset-0 rounded-full bg-[color-mix(in_oklch,oklch(var(--primary))_15%,oklch(var(--popover)))] dark:bg-[color-mix(in_oklch,oklch(var(--primary))_25%,oklch(var(--popover)))] [[data-glass-moving]_&]:opacity-0" />}
      <div className="relative z-20 flex h-6 w-6 items-center justify-center" aria-hidden="true">
        <Icon className="h-6 w-6" />
        {badge > 0 && (
          <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-destructive px-1 text-[0.625rem] font-bold text-white">
            {badge > 9 ? "9+" : <NumberFlow value={badge} />}
          </span>
        )}
      </div>
      <span className="relative z-20 text-[0.6875rem] font-medium leading-none">{label}</span>
    </Link>
  );
}