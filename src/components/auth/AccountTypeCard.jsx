import React from "react";
import { Link } from "react-router-dom";
import { Check, ChevronRight } from "@/components/icons/IconMap";

export default function AccountTypeCard({ to, icon: Icon, title, tagline, points, badge, onSelect }) {
  return (
    <Link
      to={to}
      onClick={onSelect}
      className="block rounded-2xl border border-border bg-background p-4 transition-colors hover:bg-secondary active:opacity-80 dark:bg-card"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-heading text-[15px] font-semibold">{title}</h3>
            {badge && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                {badge}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{tagline}</p>
          <ul className="mt-2.5 space-y-1.5">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-2 text-[13px] leading-snug text-foreground/85">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <ChevronRight className="mt-2.5 h-4 w-4 shrink-0 text-muted-foreground" />
      </div>
    </Link>
  );
}