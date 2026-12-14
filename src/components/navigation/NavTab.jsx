import React from "react";
import { Link } from "react-router-dom";
import NumberFlow from "@number-flow/react";

export default function NavTab({ to, slot, label, icons, active, highlighted, badge, onClick }) {
  const Icon = highlighted ? icons.Active : icons.Inactive;
  return (
    <Link to={to} onClick={onClick} data-nav-slot={slot} data-nav-to={to} draggable={false}
      aria-label={badge > 0 ? `${label}, ${badge} unread` : label} aria-current={active ? "page" : undefined}
      role="radio" aria-checked={active}
      className={`relative z-20 flex touch-pan-y flex-col items-center justify-center gap-0.5 ${highlighted ? "text-primary" : "text-muted-foreground"}`}>
      <div className="relative flex h-6 w-6 items-center justify-center" aria-hidden="true">
        <Icon className="h-6 w-6" />
        {badge > 0 && (
          <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-destructive px-1 text-[0.625rem] font-bold text-white">
            {badge > 9 ? "9+" : <NumberFlow value={badge} />}
          </span>
        )}
      </div>
      <span className="text-[0.6875rem] font-medium leading-none transition-colors duration-150">{label}</span>
    </Link>
  );
}