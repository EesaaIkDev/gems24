import { useLayoutEffect, useRef } from "react";
import { getGlassEngine, stepSpring } from "@/components/liquid-glass/engine";
import navGlassOptics from "@/components/navigation/navGlassOptics";

const spring = (omega) => ({ omega, zeta: 1 });
const rates = { x: spring(26), width: spring(28), height: spring(28), radius: spring(28), stretch: spring(32), depth: spring(23), show: spring(28) };

export default function useNavSelectorMotion(layer, tint, canvas, target) {
  const desired = useRef(target);
  const wake = useRef(null);
  useLayoutEffect(() => { desired.current = target; wake.current?.(); }, [target]);
  useLayoutEffect(() => {
    const root = layer.current, capsule = tint.current, optical = canvas.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const state = Object.fromEntries(Object.keys(rates).map((key) => [key, { x: 0, v: 0 }]));
    const geometry = { current: {} };
    const engine = getGlassEngine();
    const view = engine && navGlassOptics(engine, root, optical, geometry);
    let gpu = Boolean(view), initialized = false, frame = 0, dimensions;
    let prevWidth = 0;
    function step(dt, immediate = reduced.matches) {
      const { activeSlot, preview, route } = desired.current;
      const { width, height } = dimensions;
      if (!width || !height) { initialized = false; optical.style.opacity = "0"; return false; }
      const position = preview?.x ?? (activeSlot >= 0 ? activeSlot + 0.5 : initialized ? state.x.x : 0.5);
      const depth = immediate || !initialized ? 0 : preview ? (preview.dragging ? 1 : 0.68) : Math.min(0.48, Math.abs(state.x.x - position) * 0.42);
      const w = Math.max(1, width / 5 - 8), h = Math.max(1, height - 8);
      const goals = { x: position, width: w + 2 * depth, height: h + 2 * depth, radius: h / 2 + depth,
        stretch: immediate ? 0 : (preview?.stretch || 0) * Math.exp(-Math.max(0, performance.now() - (preview?.at ?? 0)) / 100),
        depth, show: activeSlot >= 0 || preview ? 1 : 0 };
      const reset = !initialized || immediate || Math.abs(width - prevWidth) > 1;
      let moving = false;
      for (const key of Object.keys(rates)) {
        const before = state[key].x;
        const pending = !reset && stepSpring(state[key], goals[key], key === "x" && preview?.dragging ? DRAG : rates[key], dt);
        if (reset) Object.assign(state[key], { x: goals[key], v: 0 });
        moving = pending || before !== state[key].x || moving;
      }
      initialized = true; prevWidth = width;
      const g = { width, height, route, x: state.x.x * width / 5, w: state.width.x * (1 + state.stretch.x), h: state.height.x, radius: state.radius.x, depth: state.depth.x * state.show.x };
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

const DRAG = spring(45);