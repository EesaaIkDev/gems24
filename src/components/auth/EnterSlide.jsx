import React, { useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { GlassSlideToConfirm } from "@/components/liquid-glass/glass-slide-to-confirm";
import { GATHER } from "@/components/liquid-glass/glass-gather";
import { pullPage, sweepFrom, sweepPage } from "@/components/liquid-glass/glass-sweep";

const EMERALD = ["#005C3B", "#00A86B", "#5AD9A0", "#D6F5E5"];
const LOADING_MS = 1500;
// Stronger and wider than the kit's default lean, so the whole screen falls towards the thumb.
const GRAVITY = { pull: 0.4, falloff: 0.8 };

/** Slide to enter: the screen is drawn into the loading thumb, then a wave bursts out and reveals the app. */
export default function EnterSlide({ disabled, onStart, onEnter }) {
  const ref = useRef(null);

  useEffect(() => {
    const { pull, falloff } = GATHER;
    Object.assign(GATHER, GRAVITY);
    const stop = pullPage(ref.current.querySelector('[role="slider"]'), "center");
    return () => {
      stop();
      Object.assign(GATHER, { pull, falloff });
    };
  }, []);

  const open = () => {
    onStart();
    const work = new Promise((resolve) => setTimeout(resolve, LOADING_MS));
    const change = () => flushSync(onEnter);
    const playing = sweepPage({
      ...sweepFrom(ref.current.querySelector('[role="slider"]'), "center"),
      colors: EMERALD,
      tune: { gather: LOADING_MS, hold: 1.5, strike: 2, beat: 450 },
      work,
      change,
    });
    if (!playing) work.then(change);
    return work;
  };

  return (
    <div ref={ref} className="mx-auto w-full max-w-[16rem]">
      <GlassSlideToConfirm
        size="lg"
        disabled={disabled}
        pendingLabel="Opening"
        successLabel="Welcome"
        fillClassName="bg-primary text-primary-foreground"
        onConfirm={open}
      >
        Slide to enter
      </GlassSlideToConfirm>
    </div>
  );
}