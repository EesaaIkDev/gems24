import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useOutlet } from "react-router-dom";
import AppHeader from "./AppHeader";
import BottomNav from "./BottomNav";
import GlassDiagnostics from "@/components/navigation/GlassDiagnostics";
import useTheme from "@/hooks/useTheme";
import useCurrentTrader from "@/hooks/useCurrentTrader";
import useMessageNotifications from "@/hooks/useMessageNotifications";
import useSwipeBack from "@/hooks/useSwipeBack";
import useActivityHeartbeat from "@/hooks/useActivityHeartbeat";
import usePullToRefresh from "@/hooks/usePullToRefresh";
import PullIndicator from "./PullIndicator";
import { queryClientInstance } from "@/lib/query-client";
import AppLockGate from "@/components/native/AppLockGate";
import ErrorBoundary from "@/components/common/ErrorBoundary";
import OfflineBanner from "@/components/common/OfflineBanner";
import AuthGateSheet from "@/components/auth/AuthGateSheet";
import { setSyncErrorHandler } from "@/lib/offlineSync";
import { useToast } from "@/components/ui/use-toast";

export default function AppLayout() {
  useTheme();
  const { user, trader } = useCurrentTrader();
  const unreadMessages = useMessageNotifications(trader?.id);
  useActivityHeartbeat(trader?.id);
  const { pathname } = useLocation();
  const outlet = useOutlet();
  const scrollRef = useRef(null);

  useSwipeBack(scrollRef);
  const { toast } = useToast();

  // Hide bottom nav during onboarding, login, register, welcome screens, and individual chat conversations
  const hideNav = [
    "/onboarding",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/welcome",
    "/join",
    "/oauth/consent",
    "/intro",
  ].some((path) => pathname.startsWith(path)) || pathname === "/add" || (pathname.startsWith("/messages/") && pathname !== "/messages");

  // Track if this is the first render after intro (for smooth bottom nav fade-in)
  const [navVisible, setNavVisible] = useState(false);
  const [navAnimating, setNavAnimating] = useState(false);
  const prevHideNav = useRef(hideNav);

  useEffect(() => {
    // If we just came from intro (hideNav was true, now false), animate the nav in
    if (prevHideNav.current && !hideNav) {
      setNavAnimating(true);
      const timer = setTimeout(() => {
        setNavVisible(true);
        setNavAnimating(false);
      }, 300);
      return () => clearTimeout(timer);
    }
    prevHideNav.current = hideNav;
    if (!hideNav) setNavVisible(true);
  }, [hideNav]);

  // Pull down at the top of any page to refetch everything on screen.
  const refreshApp = useCallback(async () => {
    window.dispatchEvent(new CustomEvent("app:refresh", { detail: { pulled: true } }));
    await queryClientInstance.invalidateQueries();
    await new Promise((r) => setTimeout(r, 600));
  }, []);
  const { pull, progress, refreshing, dragging } = usePullToRefresh(scrollRef, refreshApp);

  useEffect(() => {
    setSyncErrorHandler(() =>
      toast({
        title: "A change couldn't be saved",
        description: "It was undone — please try again.",
        variant: "destructive",
      })
    );
    return () => setSyncErrorHandler(null);
  }, [toast]);

  return (
    <AppLockGate>
      <div id="app-shell" className="fixed inset-0 flex flex-col overflow-hidden bg-background">
        {pathname !== "/add" && <AppHeader />}

        <div className="pointer-events-none absolute inset-x-0 top-0 z-40">
          <OfflineBanner />
        </div>

        <PullIndicator pull={pull} progress={progress} refreshing={refreshing} dragging={dragging} />

        <div
          id="app-scroll"
          ref={scrollRef}
          className="app-scroll"
          style={{
            paddingTop: pathname === "/add" ? "calc(var(--safe-top) + 0.75rem)" : "calc(var(--safe-top) + var(--header-h) + 1rem)",
            paddingBottom: "calc(var(--safe-bottom) + var(--tabbar-h) + 1.5rem)",
            paddingLeft: "var(--safe-left)",
            paddingRight: "var(--safe-right)",
          }}
        >
          <main className="mx-auto max-w-6xl">
            {/* No route animation: exiting pages were left mounted and pushed new pages off-screen. */}
            <ErrorBoundary resetKey={pathname}>{outlet}</ErrorBoundary>
          </main>
        </div>

        <div
          hidden={hideNav || !navVisible}
          className={navAnimating ? "animate-in fade-in slide-in-from-bottom-4 duration-300" : ""}
        >
          <BottomNav badge={unreadMessages} />
          <GlassDiagnostics />
        </div>
        <AuthGateSheet />
      </div>
    </AppLockGate>
  );
}