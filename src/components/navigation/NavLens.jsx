// The bottom bar's Liquid Glass selector: the original bilalgursen/liquid-glass GlassLens, run on our engine.
// Two states, like the original: at rest the selected tab shows a flat frosted green pill; pressing, holding,
// dragging or travelling turns it into clear, swollen glass that bends the icons and labels beneath it.
// Added from our earlier selector: velocity-dependent stretch/squash with a leading edge, and gestures that
// reset when iOS sends the app to the background. engine.light()/lit() are not in our engine, so no landing glint.
import { useEffect, useLayoutEffect, useRef } from "react";
import { drawAround } from "@/components/liquid-glass/dom-snapshot";
import { GlassStyles } from "@/components/liquid-glass/glass-layer";
import { SPRINGS, clamp, getGlassEngine, lerp, stepSpring, surfaceColorOf } from "@/components/liquid-glass/engine";
import { glassDiag, watchGlassErrors } from "@/components/navigation/navGlassDiagnostics";
import paintOptions from "@/components/navigation/navPaintOptions";

const OPTION_UNITS = 80;
const OPTICS = (OPTION_UNITS * 1.35) / 120;
const TRAVEL_W = 0.12;
const TRAVEL_H = 0.35;
const HOLD = 100;
const GRACE = 80;
// Liquid stretch: share of the width added per px/s of travel, capped; height squashes as it stretches.
const STRETCH_PER_SPEED = 0.00018, MAX_STRETCH = 0.5, SQUASH = 0.3, MAX_SQUASH = 0.14, LEAD = 0.35;

export default function NavLens({ value }) {
  const canvasRef = useRef(null);
  const syncRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    watchGlassErrors();
    const engine = getGlassEngine();
    glassDiag.engine = Boolean(engine);
    glassDiag.gpu = Boolean(engine);
    if (!canvas || !root || !ctx || !engine) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    let target = null, active = false, pressed = false, finger = -1;
    let dragX = null, apart = false, leaving = false, holdTimer = 0, graceTimer = 0, fade = null;
    let color = [0, 0, 0], surface = [1, 1, 1], track = [1, 1, 1], selectedColor = "white";
    const luminance = (c) => {
      const [r, g, b] = c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const reads = (css) => {
      const c = engine.resolveColor(css);
      const a = luminance([0, 1, 2].map((i) => lerp(track[i], c[i], c[3])));
      const b = luminance(track);
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    };
    const through = (own) => (reads(selectedColor) >= reads(own) ? selectedColor : own);
    const mx = { x: 0, v: 0 }, my = { x: 0, v: 0 }, mw = { x: 0, v: 0 }, mh = { x: 0, v: 0 };
    const press = { x: 0, v: 0 }, bud = { x: 1, v: 0 };
    const place = (b) => { mx.x = b.x; my.x = b.y; mw.x = b.w; mh.x = b.h; mx.v = my.v = mw.v = mh.v = 0; };
    const options = () => {
      const a = root.getBoundingClientRect();
      return [...root.querySelectorAll('[role="radio"]')].map((el) => {
        const b = el.getBoundingClientRect();
        return { el, x: b.left - a.left + b.width / 2, y: b.top - a.top + b.height / 2, w: b.width, h: b.height };
      });
    };
    const clampGoal = (x, all, near) => {
      const xs = all.map((o) => o.x);
      return { x: clamp(x, Math.min(...xs), Math.max(...xs)), y: near.y, w: near.w, h: near.h };
    };
    const nearest = (x, list = options()) => list.reduce((best, o) => (!best || Math.abs(o.x - x) < Math.abs(best.x - x) ? o : best), null);
    const stop = () => {
      active = false;
      press.x = press.v = 0;
      apart = leaving = false;
      bud.x = 1; bud.v = 0;
      fade?.cancel(); fade = null;
      if (target) place(target);
      delete root.dataset.glassMoving;
      delete root.dataset.glassTraveling;
      delete root.dataset.glassActive;
      glassDiag.state = "idle"; glassDiag.depth = 0; glassDiag.refract = 0; glassDiag.magnify = 0; glassDiag.opacity = 0;
      view.dirty = true;
      setTimeout(() => {
        const el = root.querySelector("[data-glass-highlight]")?.parentElement;
        if (!active && el) selectedColor = window.getComputedStyle(el).color;
      }, 400);
    };
    const start = () => { if (active || !target) return; place(target); active = true; root.dataset.glassActive = ""; };

    const view = {
      canvas, ctx, dirty: false, visible: false,
      step: (dt, still) => {
        glassDiag.steps++;
        if (!active || !target) return false;
        if (still) { stop(); return false; }
        let goal = target;
        const dragging = dragX !== null;
        if (dragging) {
          const all = options();
          const near = nearest(dragX, all);
          if (near) goal = clampGoal(dragX, all, near);
        } else if (apart) goal = { x: mx.x, y: my.x, w: mw.x, h: mh.x };
        const spring = dragging ? SPRINGS.drag : SPRINGS.slide;
        const a = stepSpring(mx, goal.x, spring, dt);
        const b = stepSpring(my, goal.y, spring, dt);
        const c = stepSpring(mw, goal.w, spring, dt);
        const d = stepSpring(mh, goal.h, spring, dt);
        const traveling = !dragging && Math.abs(mx.x - goal.x) > target.w * 0.06;
        const open = pressed || traveling || apart;
        if (!open || leaving) delete root.dataset.glassTraveling;
        else if ("glassMoving" in root.dataset) root.dataset.glassTraveling = "";
        const e = stepSpring(press, open ? 1 : 0, SPRINGS.press, dt);
        const g = stepSpring(bud, leaving ? 0 : 1, SPRINGS.press, dt);
        glassDiag.state = dragging ? "dragging" : pressed ? "pressing" : traveling ? "traveling" : "settling";
        if (leaving && bud.x < 0.02) { stop(); return false; }
        const moving = a || b || c || d || e || g;
        if (!moving && !pressed && !apart) stop();
        return moving;
      },
      lens: () => {
        if (!active || !target) return null;
        const s = clamp(bud.x, 0, 1.15);
        if (s < 0.02) return null;
        const p = clamp(press.x, -0.12, 1.15);
        const pc = clamp(press.x);
        const frost = 1 - pc;
        const padX = 16;
        const tall = Math.max(target.h, mh.x);
        const padTop = Math.round(tall * 0.3 + 6);
        const padBottom = Math.round(tall * 1.1 + 8);
        const box = root.getBoundingClientRect();
        const unit = (mh.x / OPTION_UNITS) * s;
        const stretch = Math.min(MAX_STRETCH, Math.abs(mx.v) * STRETCH_PER_SPEED);
        const baseX = (mw.x / 2) * (1 + TRAVEL_W * p) * s;
        const hx = baseX * (1 + stretch);
        const hy = (mh.x / 2) * (1 + TRAVEL_H * p) * (1 - Math.min(MAX_SQUASH, stretch * SQUASH)) * s;
        const lead = Math.tanh(mx.v / 400) * (hx - baseX) * LEAD;
        const refract = lerp(6, 37, pc) * OPTICS * lerp(0.06, 1, pc);
        glassDiag.depth = pc; glassDiag.refract = refract; glassDiag.magnify = 0.12 * pc; glassDiag.opacity = 1;
        return {
          left: -padX, top: -padTop,
          width: root.offsetWidth + 2 * padX,
          height: root.offsetHeight + padTop + padBottom,
          unit, cx: padX + mx.x + lead, cy: padTop + my.x, hx, hy, radius: 999, bodyX: 0,
          bevel: lerp(OPTION_UNITS * 0.42, 62 * OPTICS, pc),
          shadow: 0.12 * lerp(0.55, 1, pc),
          shadowSoftness: 34 * OPTICS * lerp(0.6, 1, pc),
          shadowOffset: 22 * OPTICS * lerp(0.5, 1, pc),
          strength: pc, color, surface, edgeClear: 0,
          refraction: {
            paint: (back, front) => {
              const t = performance.now();
              back.translate(padX, padTop);
              front.translate(padX, padTop);
              paintOptions(back, front, root, selectedColor, through, () => { view.dirty = true; engine.wake(); });
              glassDiag.paints++;
              glassDiag.paintMs = performance.now() - t;
              glassDiag.capture = "ok (bar icons + labels)";
            },
            refract, magnify: 0.12 * pc, dispersion: 0.12 * pc,
            blurCenter: lerp(0.35, 4, frost), blurEdge: lerp(2.2, 4, frost), frost,
          },
          cursorLight: true, pointerLight: true,
          reflection: {
            height: tall,
            paint: (around, reach) => {
              drawAround(around, document.body, { left: box.left - padX, top: box.top - padTop, width: root.offsetWidth + 2 * padX, height: root.offsetHeight + padTop + padBottom }, reach, {
                skip: (el) => el === canvas || el.hasAttribute("data-glass-skip"),
                onStale: () => { view.dirty = true; engine.wake(); },
              });
            },
          },
          screenX: box.left + mx.x + lead, screenY: box.top + my.x,
        };
      },
      drawn: () => {
        glassDiag.draws++;
        if (!active || "glassMoving" in root.dataset) return;
        root.dataset.glassMoving = "";
        root.dataset.glassTraveling = "";
      },
      lost: () => {
        glassDiag.lost = true; glassDiag.gpu = false;
        clearTimeout(holdTimer); clearTimeout(graceTimer);
        pressed = false; finger = -1; dragX = null;
        stop();
      },
    };

    // Frosted colour = highlight tint over the bar, so rest and travel ends match the flat pill.
    const measure = () => {
      const hl = root.querySelector("[data-glass-highlight]");
      const el = hl?.parentElement;
      if (!hl || !el) return null;
      const a = root.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      if (b.width < 2 || b.height < 2) return null;
      const s = engine.resolveColor(surfaceColorOf(root.parentElement));
      surface = [s[0], s[1], s[2]];
      const c = engine.resolveColor(window.getComputedStyle(hl).backgroundColor);
      color = [0, 1, 2].map((i) => c[i] * c[3] + surface[i] * (1 - c[3]));
      const t = engine.resolveColor(window.getComputedStyle(root.parentElement).backgroundColor);
      track = [0, 1, 2].map((i) => lerp(s[i], t[i], t[3]));
      if (!active) selectedColor = window.getComputedStyle(el).color;
      return { x: b.left - a.left + b.width / 2, y: b.top - a.top + b.height / 2, w: b.width, h: b.height };
    };
    const sync = (slide) => {
      const keepColor = selectedColor;
      const old = target;
      const next = measure();
      if (next && old && Math.abs(next.x - old.x) < 0.5 && Math.abs(next.y - old.y) < 0.5 && Math.abs(next.w - old.w) < 0.5 && Math.abs(next.h - old.h) < 0.5) return;
      if (apart) { apart = leaving = false; clearTimeout(graceTimer); fade?.cancel(); fade = null; }
      if (!slide || !next || !old || !view.visible || reduced.matches) {
        target = next;
        if (active && !pressed) stop();
        return;
      }
      selectedColor = keepColor;
      start();
      target = next;
      engine.wake();
    };
    syncRef.current = sync;
    sync(false);

    let downX = 0, moved = false;
    const localX = (e) => e.clientX - root.getBoundingClientRect().left;
    const appear = () => {
      holdTimer = 0;
      if (!pressed || active || !target || !view.visible) return;
      const all = options();
      const x = dragX ?? downX;
      const near = nearest(x, all);
      if (!near) return;
      place(clampGoal(x, all, near));
      bud.x = bud.v = 0;
      press.x = 1; press.v = 0;
      apart = active = true;
      root.dataset.glassActive = "";
      dragX = x;
      const hl = root.querySelector("[data-glass-highlight]");
      fade = hl?.animate([{ opacity: window.getComputedStyle(hl).opacity }, { opacity: 0 }], { duration: 140, easing: "ease-out", fill: "both" }) ?? null;
      engine.wake();
    };
    const leave = () => {
      graceTimer = 0;
      if (!apart || pressed) return;
      leaving = true;
      fade?.reverse();
      engine.wake();
    };
    const onMove = (e) => {
      if (e.pointerId !== finger) return;
      const x = localX(e);
      if (!moved && Math.abs(x - downX) < 4) return;
      moved = true;
      dragX = x;
      if (holdTimer) { clearTimeout(holdTimer); appear(); }
      engine.wake();
    };
    const onUp = (e) => {
      if (e.pointerId !== finger) return;
      finger = -1;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      clearTimeout(holdTimer); holdTimer = 0;
      pressed = false;
      if (moved && dragX !== null && e.type === "pointerup") {
        const near = nearest(dragX);
        if (near && !near.el.querySelector("[data-glass-highlight]")) near.el.click();
        else apart = false;
      }
      if (apart) {
        if (e.type === "pointercancel") leave();
        else graceTimer = window.setTimeout(leave, GRACE);
      }
      dragX = null;
      engine.wake();
    };
    const onDown = (e) => {
      if (e.button !== 0 || finger !== -1 || reduced.matches || !target || !view.visible) return;
      const option = e.target instanceof Element ? e.target.closest('[role="radio"]') : null;
      if (!option) return;
      clearTimeout(holdTimer); clearTimeout(graceTimer);
      if (leaving) stop();
      pressed = true;
      finger = e.pointerId;
      moved = false;
      downX = localX(e);
      if (!active && !option.querySelector("[data-glass-highlight]")) holdTimer = window.setTimeout(appear, HOLD);
      else start();
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      engine.wake();
    };
    // iOS WebViews often send only blur/visibilitychange (app switcher, notification pull), never pointerup.
    const interrupt = () => { if (finger !== -1) onUp({ pointerId: finger, type: "pointercancel" }); };
    const hidden = () => { if (document.hidden) interrupt(); };
    // A drag that ends in a click must not also follow the link the finger went down on.
    const onClick = (e) => { if (moved && e.isTrusted) { e.preventDefault(); e.stopPropagation(); moved = false; } };
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("click", onClick, true);
    window.addEventListener("blur", interrupt);
    document.addEventListener("visibilitychange", hidden);
    const touchAction = root.style.touchAction;
    root.style.touchAction = "pan-y";
    const io = new IntersectionObserver(([entry]) => { view.visible = entry.isIntersecting; });
    io.observe(root);
    const ro = new ResizeObserver(() => { if (!active) sync(false); });
    ro.observe(root);
    engine.add(view);

    return () => {
      engine.remove(view);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      io.disconnect(); ro.disconnect();
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("click", onClick, true);
      window.removeEventListener("blur", interrupt);
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      clearTimeout(holdTimer); clearTimeout(graceTimer);
      fade?.cancel();
      root.style.touchAction = touchAction;
      syncRef.current = null;
      delete root.dataset.glassMoving;
      delete root.dataset.glassTraveling;
      delete root.dataset.glassActive;
    };
  }, []);

  // Before paint, so the newly selected tab never flashes its filled icon ahead of the glass.
  useLayoutEffect(() => { syncRef.current?.(true); }, [value]);

  return (
    <>
      <GlassStyles />
      <canvas ref={canvasRef} aria-hidden style={{ position: "absolute", zIndex: 30, maxWidth: "none", pointerEvents: "none", width: 0, height: 0 }} />
    </>
  );
}