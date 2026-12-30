import React, { useEffect, useRef } from "react";
import { GlassSlideToConfirm } from "@/components/liquid-glass/glass-slide-to-confirm";
import { GATHER } from "@/components/liquid-glass/glass-gather";
import { SWEEP, pullPage, sweepFrom, sweepPage } from "@/components/liquid-glass/glass-sweep";

const EMERALD = ["#005C3B", "#00A86B", "#5AD9A0", "#D6F5E5"];
// The pull's own length: the spinner shows for most of it, the check for the rest.
const PULL_MS = 2000;
const SPIN_MS = 1400;
// Stronger and wider than the kit's default lean, so the whole screen falls towards the thumb.
const GRAVITY = { pull: 0.4, falloff: 0.8 };
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Slide to enter: the screen is drawn into the loading thumb, then a wave bursts out and reveals the app. */
export default function EnterSlide({ disabled, stage, onStart }) {
  const ref = useRef(null);
  const settle = useRef(null);
  const slider = () => ref.current.querySelector('[role="slider"]');

  useEffect(() => {
    const { pull, falloff } = GATHER;
    Object.assign(GATHER, GRAVITY);
    SWEEP.warm = 400;
    const stop = pullPage(slider(), "center");
    return () => {
      stop();
      Object.assign(GATHER, { pull, falloff });
    };
  }, []);

  const open = () => {
    onStart();
    stage.current.onStart();
    const loaded = Promise.all([stage.current.ready(), wait(SPIN_MS)]);
    // The wave waits for the check to finish; the time limit only keeps a stalled phone from being stuck.
    const played = new Promise((resolve) => (settle.current = resolve));
    const work = loaded.then(() => Promise.race([played, wait(3000)]));
    const change = () => stage.current.onReveal();
    const done = () => stage.current.onDone();
    const playing = sweepPage({
      ...sweepFrom(slider(), "center"),
      colors: EMERALD,
      tune: { gather: PULL_MS, hold: 1.5, strike: 2 },
      layer: stage.current.layer.current,
      work,
      change,
      done,
    });
    if (!playing) work.then(done);
    return loaded;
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
        onSettled={() => settle.current?.()}
      >
        Slide to enter
      </GlassSlideToConfirm>
    </div>
  );
}