import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassActionButton } from "@/components/liquid-glass/glass-action-button";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft } from "lucide-react";
import { LOGO_URL } from "@/lib/gems";
import { markIntroSeen } from "@/lib/firstRun";
import { safeReturnTo } from "@/lib/authReturnTo";
import { haptic } from "@/lib/despia";

const EMERALD = ["#005C3B", "#00A86B", "#5AD9A0", "#D6F5E5"];

const SLIDES = [
  {
    title: "Welcome to Gems24",
    body: "The marketplace where the global gemstone trade connects.",
  },
  {
    title: "Buy, sell, connect",
    body: "Browse listings from verified traders, message them directly, and build your network.",
  },
  {
    title: "Before you begin",
    body: "Gems24 is strictly for adults. Confirm your eligibility to continue.",
  },
];

export default function Intro() {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [adult, setAdult] = useState(false);
  const last = index === SLIDES.length - 1;
  const slide = SLIDES[index];

  const next = () => {
    haptic("light");
    setIndex((i) => Math.min(i + 1, SLIDES.length - 1));
  };

  return (
    <div
      className="relative flex h-full flex-col bg-background"
      style={{ paddingTop: "var(--safe-top)", paddingBottom: "var(--safe-bottom)" }}
    >
      {index > 0 && (
        <button
          type="button"
          aria-label="Back"
          onClick={() => {
            haptic("light");
            setIndex((i) => Math.max(i - 1, 0));
          }}
          className="absolute left-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-foreground"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
      )}

      <main className="flex flex-1 flex-col items-center justify-center px-8 text-center">
        <img src={LOGO_URL} alt="Gems24" className="h-20 w-20 rounded-2xl" />
        <div key={index} className="animate-in fade-in slide-in-from-bottom-4 duration-300">
          <h1 className="mt-8 text-balance text-[1.75rem] font-bold leading-tight tracking-tight">
            {slide.title}
          </h1>
          <p className="mx-auto mt-3 max-w-xs text-[15px] leading-6 text-muted-foreground">
            {slide.body}
          </p>
        </div>

        {last && (
          <div className="mt-8 w-full max-w-xs animate-in fade-in duration-300">
            <label htmlFor="intro-adult" className="flex cursor-pointer items-start gap-3 text-left">
              <Checkbox
                id="intro-adult"
                checked={adult}
                onCheckedChange={(v) => {
                  haptic("light");
                  setAdult(!!v);
                }}
                className="mt-0.5"
              />
              <span className="text-[0.8125rem] leading-snug text-muted-foreground">
                I confirm that I am 18 years of age or older and eligible to use Gems24.
              </span>
            </label>
          </div>
        )}
      </main>

      <footer className="mx-auto w-full max-w-sm px-6 pb-2">
        <div className="mb-5 flex items-center justify-center gap-2">
          {SLIDES.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${i === index ? "w-6 bg-primary" : "w-1.5 bg-border"}`}
            />
          ))}
        </div>

        {last ? (
          <GlassActionButton
            size="lg"
            material="tinted"
            className="w-full bg-[#005C3B] text-white hover:bg-[#004a2e]"
            pendingLabel="One moment"
            successLabel="Welcome"
            errorLabel="Something went wrong"
            disabled={!adult}
            onAction={async () => {
              markIntroSeen(true);
            }}
            sweep={{
              from: "center",
              colors: EMERALD,
              change: () => navigate(safeReturnTo(), { replace: true }),
            }}
          >
            Enter Gems24
          </GlassActionButton>
        ) : (
          <GlassButton
            material="tinted"
            size="lg"
            className="w-full bg-[#005C3B] text-white hover:bg-[#004a2e]"
            onClick={next}
          >
            Continue
          </GlassButton>
        )}

        <p className="mt-4 text-center text-[11px] text-muted-foreground">
          <Link to="/terms" className="hover:underline">Terms of Use</Link>
          {" · "}
          <Link to="/privacy" className="hover:underline">Privacy Policy</Link>
        </p>
      </footer>
    </div>
  );
}
