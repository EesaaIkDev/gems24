import React, { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import Intro from "@/pages/Intro";
import { markIntroSeen } from "@/lib/firstRun";
import { safeReturnTo } from "@/lib/authReturnTo";
import { screenReady } from "@/lib/screenReady";

// Screens a guest may open. Others can redirect to sign-in as they mount, so they wait for the slide.
const OPEN_TO_GUESTS = /^\/($|\?|gemstones|listing\/|trader\/)/;

/**
 * Shows the intro as a layer over the screen it leads to. That screen is the real
 * one: it mounts and loads underneath, and stays mounted when the layer goes.
 * Stages: null, loading (screen mounted), opening (slid), revealed, done.
 */
export default function IntroStage({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [stage, setStage] = useState(null);
  const [to, setTo] = useState("/");
  const layer = useRef(null);
  const screen = useRef(null);

  const here = location.pathname.replace(/\/+$/, "") === "/intro";
  const showIntro = stage === "opening" || stage === "revealed" || (here && stage !== "done");

  useEffect(() => {
    if (!here && stage === "done") setStage(null);
  }, [here, stage]);

  useEffect(() => {
    if (stage === "loading") screenReady(() => screen.current);
  }, [stage]);

  const prepare = () => {
    const path = safeReturnTo();
    if (!OPEN_TO_GUESTS.test(path)) return;
    setTo(path);
    setStage((s) => s ?? "loading");
  };

  const intro = {
    layer,
    onPrepare: prepare,
    onStart: () => {
      markIntroSeen(true);
      setTo(safeReturnTo());
      setStage("opening");
    },
    ready: () => screenReady(() => screen.current),
    onReveal: () => flushSync(() => setStage("revealed")),
    onDone: () => {
      flushSync(() => setStage("done"));
      if (here) navigate(to, { replace: true });
    },
  };
  const latest = useRef(intro);
  latest.current = intro;

  return (
    <>
      {(!here || stage) && (
        <div
          ref={screen}
          className="h-full"
          inert={showIntro}
          data-glass-skip={showIntro && stage !== "revealed" ? "" : undefined}
        >
          {children(here ? to : location)}
        </div>
      )}
      {showIntro && (
        <div ref={layer} className="fixed inset-0 z-[200] bg-background">
          <Intro stage={latest} />
        </div>
      )}
    </>
  );
}