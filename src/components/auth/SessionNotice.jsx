import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";

const AUTH_PAGES = ["/login", "/register", "/forgot-password", "/reset-password", "/oauth"];

/** Login ended mid-session: say so and bring the user back to the same page. */
export default function SessionNotice() {
  const { pathname } = useLocation();
  const [expired, setExpired] = useState(false);
  const checking = useRef(false);

  useEffect(() => {
    const check = async () => {
      if (checking.current) return;
      checking.current = true;
      try {
        await base44.auth.me();
        checking.current = false;
      } catch (e) {
        if (e.status !== 401) {
          checking.current = false;
          return;
        }
        localStorage.removeItem("base44_access_token");
        localStorage.removeItem("token");
        setExpired(true);
      }
    };
    window.addEventListener("session:check", check);
    return () => window.removeEventListener("session:check", check);
  }, []);

  if (!expired || AUTH_PAGES.some((p) => pathname.startsWith(p))) return null;

  return (
    <div
      role="alert"
      className="fixed inset-x-4 z-[70] mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-border bg-popover p-3 pl-4 text-popover-foreground shadow-dialog"
      style={{ bottom: "calc(var(--safe-bottom) + var(--tabbar-h) + 1.5rem)" }}
    >
      <p className="flex-1 text-sm">Your login has expired. Log in again to carry on.</p>
      <Button size="sm" onClick={() => base44.auth.redirectToLogin(window.location.href)}>
        Log in
      </Button>
    </div>
  );
}