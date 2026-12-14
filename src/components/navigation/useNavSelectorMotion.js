import { useLayoutEffect, useRef } from "react";
import { getGlassEngine, stepSpring } from "@/components/liquid-glass/engine";
import navGlassOptics from "@/components/navigation/navGlassOptics";

// Each edge of the capsule is its own spring: the edge facing the motion leads, the other trails
// with a little give, so the width (and the squash) follows the velocity instead of a fixed scale.
const SETTLE = { omega: 26, zeta: 1 };
const LEAD = { omega: 34, zeta: 1 };
const TRAIL = { omega: 17, zeta: 0.84 };
const DRAG_LEAD = { omega: 52, zeta: 1 };
const DRAG_TRAIL = { omega: 24, zeta: 0.82 };
const rates = { height: { omega: 30, zeta: 0.9 }, depth: { omega: 16, zeta: 1 }, show: { omega: 28, zeta: 1 }, stretch: { omega: 30, zeta: 1 } };
const PRESS_GROW = 4;   // px wider (and half that taller) at full depth
const SQUASH = 0.32;    // vertical compression per unit of horizontal stretch
const MAX_SQUASH = 0.16;

export default function useNavSelectorMotion(layer, tint, canvas, target) {
  const desired = useRef(target);
  const wake = useRef(null);
  useLayoutEffect(() => { desired.current = target; wake.current?.(); }, [target]);
  useLayoutEffect(() => {
    const root = layer.current, capsule = tint.current, optical = canvas.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const state = Object.fromEntries(["a", "b", ...Object.keys(rates)].map((key) => [key, { x: 0, v: 0 }]));
    const geometry = { current: {} };
    const engine = getGlassEngine();
    const view = engine && navGlassOptics(engine, root, optical, geometry);
    let gpu = Boolean(view), initialized = false, frame = 0, dimensions;
    let prevWidth = 0;
    function step(dt, immediate = reduced.matches) {
      const { activeSlot, preview, route } = desired.current;
      const { width, height } = dimensions;
      if (!width || !height) { initialized = false; optical.style.opacity = "0"; return false; }
      const col = width / 5;
      const live = preview && !preview.settling;
      const current = (state.a.x + state.b.x) / 2;
      const slotX = preview?.x ?? (activeSlot >= 0 ? activeSlot + 0.5 : null);
      const center = slotX != null ? slotX * col : initialized ? current : col / 2;
      const restW = Math.max(1, col - 4), restH = Math.max(1, height - 10);
      const travel = initialized ? Math.abs(center - current) : 0;
      const dir = travel > 0.5 ? Math.sign(center - current) : 0;
      const stretched = initialized ? Math.max(0, (state.b.x - state.a.x) / restW - 1) : 0;
      const still = immediate || !initialized;
      const press = live ? (preview.dragging ? 1 : 0.7) : 0;
      const depth = still ? 0 : Math.min(1, Math.max(press, Math.min(0.55, (travel / col) * 0.45), stretched * 2.2));
      const pull = still || !live ? 0 : (preview.stretch || 0) * Math.exp(-Math.max(0, performance.now() - (preview.at ?? 0)) / 120);
      const half = (restW + PRESS_GROW * state.depth.x) / 2;
      const extra = state.stretch.x * restW;
      const goals = {
        a: center - half - (dir < 0 ? extra : 0), b: center + half + (dir > 0 ? extra : 0),
        height: restH * (1 - Math.min(MAX_SQUASH, stretched * SQUASH)) + PRESS_GROW * 0.5 * state.depth.x,
        depth, show: activeSlot >= 0 || preview ? 1 : 0, stretch: pull,
      };
      const lead = live && preview.dragging ? DRAG_LEAD : LEAD, trail = live && preview.dragging ? DRAG_TRAIL : TRAIL;
      const edge = (leads) => (dir === 0 ? SETTLE : leads ? lead : trail);
      const springs = { ...rates, a: edge(dir < 0), b: edge(dir > 0) };
      const reset = still || Math.abs(width - prevWidth) > 1;
      let moving = false;
      for (const key of Object.keys(springs)) {
        const before = state[key].x;
        const pending = !reset && stepSpring(state[key], goals[key], springs[key], dt);
        if (reset) Object.assign(state[key], { x: goals[key], v: 0 });
        moving = pending || before !== state[key].x || moving;
      }
      initialized = true; prevWidth = width;
      const w = Math.max(state.height.x, state.b.x - state.a.x), h = state.height.x;
      const g = { width, height, route, x: (state.a.x + state.b.x) / 2, w, h, radius: h / 2, depth: state.depth.x * state.show.x };
      geometry.current = g;
      Object.assign(capsule.style, { width: `${g.w}px`, height: `${g.h}px`, borderRadius: `${g.radius}px`,
        transform: `translate3d(${g.x - g.w / 2}px, ${(height - g.h) / 2}px, 0)`, opacity: String(state.show.x) });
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