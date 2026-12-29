import React from "react";
import { Link, useLocation } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { LOGO_URL } from "@/lib/gems";
import { useAuth } from "@/lib/AuthContext";
import useCurrentTrader from "@/hooks/useCurrentTrader";
import LoadError from "@/components/common/LoadError";
import { ArrowLeft } from "@/components/icons/IconMap";

export default function SignInPrompt({ title, description, cta = "Log in", to, showLogin = true, onBack }) {
  const { isAuthenticated } = useAuth();
  const { pathname, search } = useLocation();
  const back = pathname + search;
  const guest = !isAuthenticated;
  const enc = encodeURIComponent(back);
  const { failed, reload } = useCurrentTrader();

  // We couldn't ask who this is, so don't claim they're signed out.
  if (failed) return <LoadError title="Can't reach Gems24" onRetry={reload} />;

  return (
    <div className="relative flex flex-col items-center justify-center text-center px-6 py-20">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="absolute left-3 top-0 flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-foreground"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
      )}
      <img src={LOGO_URL} alt="Gems24" className="w-16 h-16" />
      <h2 className="mt-5 text-xl font-bold">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground max-w-xs">
        {description || "Join Gems24 to publish listings, chat with buyers and grow your trader network."}
      </p>
      {guest ? (
        <>
          <Button asChild size="lg" className="mt-6 w-full max-w-xs">
            <Link to={`/onboarding?returnTo=${enc}`}>Get started</Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="mt-3 w-full max-w-xs">
            <Link to={`/login?returnTo=${enc}`}>Log in</Link>
          </Button>
        </>
      ) : to ? (
        <Button asChild size="lg" className="mt-6 w-full max-w-xs">
          <Link to={to}>{cta}</Link>
        </Button>
      ) : (
        <Button size="lg" className="mt-6 w-full max-w-xs" onClick={() => base44.auth.redirectToLogin()}>
          {cta}
        </Button>
      )}
      {/* Guests always get a way back into an existing account. */}
      {!guest && showLogin && to && (
        <Button asChild variant="outline" size="lg" className="mt-3 w-full max-w-xs">
          <Link to="/login">Log in</Link>
        </Button>
      )}
    </div>
  );
}