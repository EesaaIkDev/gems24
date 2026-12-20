import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { haptic } from "@/lib/despia";
import { GlassLayer } from "@/components/liquid-glass/glass-layer";
import NavAddLink from "@/components/navigation/NavAddLink";
import NavLens from "@/components/navigation/NavLens";
import NavTab from "@/components/navigation/NavTab";
import { HomeIcon, GemstonesIcon, MessagesIcon, ProfileIcon } from "@/components/icons/Gems24Icons";

const TABS = [
  { to: "/", label: "Home", icon: HomeIcon },
  { to: "/gemstones", label: "Gemstones", icon: GemstonesIcon },
  { to: "/add", label: "Add", raised: true },
  { to: "/messages", label: "Chats", icon: MessagesIcon },
  { to: "/profile", label: "Profile", icon: ProfileIcon },
];

export default function BottomNav({ badge = 0 }) {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const isActive = (to) => pathname === to || (to !== "/" && pathname.startsWith(to + "/"));
  const select = (to) => (e) => {
    e.preventDefault();
    haptic("light");
    if (pathname === to && !search) return document.getElementById("app-scroll")?.scrollTo({ top: 0, behavior: "smooth" });
    navigate(to, { replace: to !== "/" && pathname.startsWith(to + "/"), state: null });
  };
  const activeTo = TABS.find((t) => !t.raised && isActive(t.to))?.to ?? null;

  return (
    <nav aria-label="Main" className="pointer-events-none absolute inset-x-0 bottom-0 z-50"
      style={{ paddingBottom: "calc(var(--safe-bottom) + 0.5rem)", paddingLeft: "calc(var(--safe-left) + 0.75rem)", paddingRight: "calc(var(--safe-right) + 0.75rem)" }}>
      <div data-glass-host="" className="glass-frost pointer-events-auto relative isolate mx-auto max-w-md rounded-full px-1"
        style={{ height: "calc(var(--tabbar-h) - 0.5rem)" }}>
        <GlassLayer material="tinted" tint={0.4} swell={false} />
        <div role="radiogroup" aria-label="Main sections" className="relative isolate grid h-full grid-cols-5">
          <NavLens value={activeTo} />
          {TABS.map(({ to, raised, icon, ...tab }) => raised
            ? <NavAddLink key={to} active={isActive(to)} onClick={select(to)} />
            : <NavTab key={to} {...tab} to={to} active={isActive(to)} onClick={select(to)} badge={to === "/messages" ? badge : 0} icon={icon} />)}
        </div>
      </div>
    </nav>
  );
}