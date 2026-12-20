import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Drawer } from "vaul";
import { Gem, Search } from "@/components/icons/IconMap";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import AccountTypeCard from "@/components/auth/AccountTypeCard";
import { AUTH_GATE_EVENT, authLinks } from "@/lib/authGate";
import { LOGO_URL } from "@/lib/gems";
import { haptic } from "@/lib/despia";

const COPY = {
  add: {
    title: "Create a trader account to publish",
    body: "Your listing is saved on this device. Sign in or create a trader account, then choose a plan to publish it.",
  },
  network: {
    title: "Sign in to network with traders",
    body: "Send network requests and message traders directly once they accept.",
  },
};

export default function AuthGateSheet() {
  const [gate, setGate] = useState(null);

  useEffect(() => {
    const onGate = (e) => {
      haptic("light");
      setGate(e.detail);
    };
    window.addEventListener(AUTH_GATE_EVENT, onGate);
    return () => window.removeEventListener(AUTH_GATE_EVENT, onGate);
  }, []);

  const close = () => setGate(null);
  const copy = COPY[gate?.intent] || COPY.network;
  const links = authLinks(gate?.returnTo || "/");

  return (
    <Drawer.Root open={!!gate} onOpenChange={(o) => !o && close()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-[60] bg-black/40" />
        <Drawer.Content
          className="fixed inset-x-0 bottom-0 z-[60] mx-auto flex max-h-[92dvh] max-w-lg flex-col rounded-t-3xl border-t border-border bg-background outline-none dark:bg-popover"
          style={{ paddingBottom: "calc(var(--safe-bottom) + 0.75rem)" }}
        >
          <div aria-hidden="true" className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-foreground/15" />
          <div className="app-scroll px-5 pt-5">
            <img src={LOGO_URL} alt="" className="h-11 w-11" />
            <Drawer.Title className="mt-4 font-heading text-[22px] font-bold leading-tight tracking-tight">
              {copy.title}
            </Drawer.Title>
            <Drawer.Description className="mt-1.5 text-sm text-muted-foreground">{copy.body}</Drawer.Description>

            <GlassButton asChild material="tinted" size="lg" className="mt-5 w-full bg-primary text-white">
              <Link to={links.signIn} onClick={close}>Sign in</Link>
            </GlassButton>

            <div className="my-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <span className="h-px flex-1 bg-border" /> New to Gems24? <span className="h-px flex-1 bg-border" />
            </div>

            <div className="space-y-3">
              <AccountTypeCard
                to={links.trader}
                onSelect={close}
                icon={Gem}
                title="Create a trader account"
                tagline="For dealers, cutters and gem houses who sell."
                badge={gate?.intent === "add" ? "Needed to list" : null}
                points={[
                  "Publish gemstone listings and appear in search",
                  "Network and message traders worldwide",
                  "Listing slots come with a membership plan",
                ]}
              />
              <AccountTypeCard
                to={links.buyer}
                onSelect={close}
                icon={Search}
                title="Create a buyer account"
                tagline="For collectors, jewellers and buyers sourcing stones."
                points={["Browse and save gemstones", "Network and message traders directly", "Free — no listings or plans"]}
              />
            </div>

            <button
              type="button"
              onClick={close}
              className="mt-3 w-full py-3 text-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Continue browsing as a guest
            </button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}