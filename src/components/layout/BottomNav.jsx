import React, { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { haptic } from "@/lib/despia";
import { GlassLayer } from "@/components/liquid-glass/glass-layer";
import { NavIcons } from "@/components/navigation/icons";
import NavAddLink from "@/components/navigation/NavAddLink";
import NavSelector from "@/components/navigation/NavSelector";
import NavTab from "@/components/navigation/NavTab";
import useNavGesture from "@/components/navigation/useNavGesture";
import GlassDiagnostics from "@/components/navigation/GlassDiagnostics";

const TABS = [
  { to: "/", label: "Home", icons: NavIcons.Home },
  { to: "/gemstones", label: "Gemstones", icons: NavIcons.Gemstones },
  { to: "/add", label: "Add", raised: true },
  { to: "/messages", label: "Chats", icons: NavIcons.Chats },
  { to: "/profile", label: "Profile", icons: NavIcons.Profile },
];

export default function BottomNav({ badge = 0 }) {
  const { pathname, search, key } = useLocation();
  const navigate = useNavigate();
  const grid = useRef(null);
  const select = (to) => {
    if (!to) return;
    haptic("light");
    if (pathname === to && !search) {
      document.getElementById("app-scroll")?.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    navigate(to, { replace: to !== "/" && pathname.startsWith(to + "/"), state: null });
  };
  const isActive = (to) => pathname === to || (to !== "/" && pathname.startsWith(to + "/"));
  const activeSlot = TABS.findIndex((tab) => !tab.raised && isActive(tab.to));
  const { preview, handlers } = useNavGesture(grid, key, select);
  // The highlighted icon is the one under the moving capsule, reported by the selector itself.
  const [shownSlot, setShownSlot] = useState(activeSlot);
  const click = (to) => (e) => { e.preventDefault(); select(to); };

  return (
    <nav aria-label="Main" className="pointer-events-none absolute inset-x-0 bottom-0 z-50"
      style={{ paddingBottom: "calc(var(--safe-bottom) + 0.5rem)", paddingLeft: "calc(var(--safe-left) + 0.75rem)", paddingRight: "calc(var(--safe-right) + 0.75rem)" }}>
      <div data-glass-host="" className="glass-frost pointer-events-auto relative isolate mx-auto max-w-md rounded-full px-1"
        style={{ height: "calc(var(--tabbar-h) - 0.5rem)" }}>
        <GlassLayer material="tinted" tint={0.4} swell={false} />
        <div ref={grid} {...handlers} role="radiogroup" aria-label="Main sections" className="relative isolate grid h-full grid-cols-5">
          <NavSelector target={{ activeSlot, preview, route: key }} onSlot={setShownSlot} />
          {TABS.map(({ to, raised, ...tab }, slot) => raised
            ? <NavAddLink key={to} active={isActive(to)} onClick={click(to)} />
            : <NavTab key={to} {...tab} to={to} slot={slot} active={isActive(to)} highlighted={slot === shownSlot}
                onClick={click(to)} badge={to === "/messages" ? badge : 0} />)}
        </div>
      </div>
      <GlassDiagnostics />
    </nav>
  );
}