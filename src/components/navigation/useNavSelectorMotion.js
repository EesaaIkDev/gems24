import { useLayoutEffect, useRef } from "react";
import { getGlassEngine, stepSpring } from "@/components/liquid-glass/engine";
import navGlassOptics from "@/components/navigation/navGlassOptics";
import { glassDiag, watchGlassErrors } from "@/components/navigation/navGlassDiagnostics";

// One spring carries the centre; the shape is derived from its velocity, so stretch, lead and
// squash change continuously with the finger and pass smoothly through zero when it reverses.
const TRAVEL = { omega: 24, zeta: 1 };    // tap / release: no overshoot
const DRAG = { omega: 46, zeta: 1 };      // follows the finger closely
const STRETCH = { omega: 20, zeta: 0.72 }; // relaxes with a small, natural contraction
const rates = { height: { omega: 26, zeta: 0.85 }, depth: { omega: 16, zeta: 1 }, show: { omega: 28, zeta: 1 } };
const STRETCH_PER_SPEED = 0.00018; // share of the resting width added per px/s
const MAX_STRETCH = 0.5;
const LEAD = 0.35;      // share of the stretch pushed ahead of the centre (leading edge leads)
const SQUASH = 0.3, MAX_SQUASH = 0.14;
const PRESS_GROW = 4;

export default function useNavSelectorMotion(layer, tint, canvas, target, onSlot) {
  const desired = useRef(target);
  const report = useRef(onSlot);
  const wake = useRef(null);
  report.current = onSlot;
  useLayoutEffect(() => { desired.current = target; wake.current?.(); }, [target]);
  useLayoutEffect(() => {
    const root = layer.current, capsule = tint.current, optical = canvas.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const state = Object.fromEntries(["c", "w", ...Object.keys(rates)].map((key) => [key, { x: 0, v: 0 }]));
    const geometry = { current: {} };
    watchGlassErrors();
    const engine = getGlassEngine();
    const view = engine && navGlassOptics(engine, root, optical, geometry);
    glassDiag.engine = Boolean(engine);
    glassDiag.gpu = Boolean(view);
    let gpu = Boolean(view), initialized = false, frame = 0, dimensions, prevWidth = 0, shown = null;
    // The tab under the capsule's centre; the Add slot belongs to whichever side it is heading to.
    const slotAt = (x, col, goal) => {
      const s = x / col;
      if (s < 2) return Math.max(0, Math.min(1, Math.floor(s)));
      if (s >= 3) return Math.min(4, Math.floor(s));
      return goal === 1 || goal === 3 ? goal : s < 2.5 ? 1 : 3;
    };
    function step(dt, immediate = reduced.matches) {
      const { activeSlot, preview, route } = desired.current;
      const { width, height } = dimensions;
      glassDiag.steps++;
      glassDiag.gpu = gpu;
      glassDiag.state = !preview ? "idle" : preview.settling ? "settling" : preview.dragging ? "dragging" : "pressing";
      if (!width || !height) { initialized = false; optical.style.opacity = "0"; return false; }
      const col = width / 5;
      const live = preview && !preview.settling;
      const slotX = preview?.x ?? (activeSlot >= 0 ? activeSlot + 0.5 : null);
      const center = slotX != null ? slotX * col : initialized ? state.c.x : col / 2;
      const restW = Math.max(1, col - 4), restH = Math.max(1, height - 10);
      const visible = activeSlot >= 0 || Boolean(preview);
      const press = live ? (preview.dragging ? 1 : 0.7) : 0;
      const goals = {
        c: center,
        w: Math.min(MAX_STRETCH, Math.abs(state.c.v) * STRETCH_PER_SPEED),
        height: restH * (1 - Math.min(MAX_SQUASH, state.w.x * SQUASH)) + PRESS_GROW * 0.5 * state.depth.x,
        depth: Math.max(press, Math.min(0.6, state.w.x * 1.6)),
        show: visible ? 1 : 0,
      };
      const springs = { ...rates, c: live && preview.dragging ? DRAG : TRAVEL, w: STRETCH };
      const reset = immediate || !initialized || Math.abs(width - prevWidth) > 1;
      let moving = false;
      for (const key of Object.keys(springs)) {
        const before = state[key].x;
        if (reset) Object.assign(state[key], { x: key === "w" || key === "depth" ? 0 : goals[key], v: 0 });
        else moving = stepSpring(state[key], goals[key], springs[key], dt) || moving;
        moving = moving || before !== state[key].x;
      }
      initialized = true; prevWidth = width;
      const extra = Math.max(0, state.w.x) * restW;
      const h = state.height.x;
      const w = Math.max(h, restW + PRESS_GROW * state.depth.x + extra);
      const x = state.c.x + Math.tanh(state.c.v / 400) * extra * LEAD;
      const g = { width, height, route, x, w, h, radius: h / 2, depth: state.depth.x * state.show.x };
      geometry.current = g;
      Object.assign(capsule.style, { width: `${w}px`, height: `${h}px`, borderRadius: `${h / 2}px`,
        transform: `translate3d(${x - w / 2}px, ${(height - h) / 2}px, 0)`, opacity: String(state.show.x) });
      const slot = visible ? slotAt(state.c.x, col, preview?.slot ?? activeSlot) : -1;
      if (slot !== shown) { shown = slot; report.current?.(slot); }
      return moving;
    }
    function fallback() { frame = 0; if (step(1 / 60)) frame = window.requestAnimationFrame(fallback); }
    wake.current = () => {
      if (gpu) { view.dirty = true; engine.wake(); }
      else if (!frame) frame = window.requestAnimationFrame(fallback);
    };
    if (view) { view.step = step; view.lost = () => { gpu = false; optical.style.opacity = "0"; wake.current?.(); }; }
    const measure = () => { dimensions = { width: root.clientWidth, height: root.clientHeight }; step(0); wake.current(); };
    const observer = new ResizeObserver(measure);
    measure(); observer.observe(root);
    const preferences = () => wake.current?.();
    reduced.addEventListener("change", preferences);
    return () => {
      wake.current = null; observer.disconnect(); reduced.removeEventListener("change", preferences);
      window.cancelAnimationFrame(frame); if (view) engine.remove(view);
    };
  }, [layer, tint, canvas]);
}