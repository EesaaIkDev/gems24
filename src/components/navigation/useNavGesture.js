import { useEffect, useRef, useState } from "react";

// Only one bottom nav is ever mounted, so its settle timer can live here.
const settleTimer = { current: 0 };

export default function useNavGesture(grid, route, select) {
  const held = useRef(null);
  const ignoreClick = useRef(false);
  const [preview, setPreview] = useState(null);
  const clearPreview = () => { window.clearTimeout(settleTimer.current); setPreview(null); };
  // After release the chosen tab stays highlighted (not committed) until the route changes, so the
  // icon, label and capsule never snap back to the old tab for a frame. Fallback if nothing navigates.
  const settleOn = (slot) => {
    window.clearTimeout(settleTimer.current);
    setPreview({ slot, x: slot + 0.5, stretch: 0, dragging: false, settling: true });
    settleTimer.current = window.setTimeout(() => setPreview(null), 700);
  };
  useEffect(() => {
    const interrupt = () => {
      if (held.current) ignoreClick.current = true;
      held.current = null;
      clearPreview();
    };
    // iOS WebViews often send only visibilitychange (app switcher, notification pull) and never blur.
    const hidden = () => { if (document.hidden) interrupt(); };
    interrupt();
    window.addEventListener("blur", interrupt);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener("blur", interrupt);
      document.removeEventListener("visibilitychange", hidden);
      window.clearTimeout(settleTimer.current);
    };
  }, [route]);

  const point = (e) => {
    const { left, width } = grid.current.getBoundingClientRect();
    return Math.min(4.5, Math.max(0.5, ((e.clientX - left) / width) * 5));
  };
  const nearest = (x, direction) => x >= 2 && x <= 3 ? (x > 2.5 || (x === 2.5 && direction > 0) ? 3 : 1) : Math.floor(x);
  const finish = (e, commit) => {
    const g = held.current;
    if (!g || e.pointerId !== g.id) return;
    held.current = null;
    if (!g.drag && commit) { settleOn(g.slot); return; } // the tap's click navigates
    ignoreClick.current = true;
    const { top, bottom } = grid.current.getBoundingClientRect();
    if (g.drag && commit && e.clientY >= top - 20 && e.clientY <= bottom + 20) {
      const slot = nearest(point(e), g.direction);
      settleOn(slot);
      select(grid.current.querySelector(`[data-nav-slot="${slot}"]`)?.dataset.navTo);
    } else clearPreview();
  };
  return { preview, handlers: {
    onPointerDown(e) {
      // A new primary press always replaces an old gesture whose up/cancel never arrived.
      if (!e.isPrimary || e.button !== 0) return;
      held.current = null;
      ignoreClick.current = false;
      const tab = e.target.closest("[data-nav-slot]");
      if (!tab) return;
      tab.setPointerCapture(e.pointerId); // Capture on the link so an ordinary tap still clicks it.
      const slot = Number(tab.dataset.navSlot);
      held.current = { id: e.pointerId, slot, x: e.clientX, y: e.clientY, lastX: e.clientX, at: e.timeStamp, drag: false, direction: 0 };
      window.clearTimeout(settleTimer.current);
      setPreview({ slot, x: slot + 0.5, stretch: 0, dragging: false });
    },
    onPointerMove(e) {
      const g = held.current;
      if (!g || g.id !== e.pointerId) return;
      const dx = e.clientX - g.x;
      if (!g.drag && Math.abs(dx) < Math.max(6, Math.abs(e.clientY - g.y))) return;
      g.drag = true;
      const delta = e.clientX - g.lastX;
      g.direction = Math.sign(delta) || g.direction;
      const stretch = Math.min(0.14, Math.abs(delta) / Math.max(8, e.timeStamp - g.at) * 0.07);
      g.lastX = e.clientX;
      g.at = e.timeStamp;
      const x = point(e);
      setPreview({ x, slot: nearest(x, g.direction), stretch, dragging: true, at: performance.now() });
    },
    onPointerUp: (e) => finish(e, true),
    onPointerCancel: (e) => finish(e, false),
    onLostPointerCapture: (e) => finish(e, false),
    onClickCapture(e) {
      if (!ignoreClick.current || e.detail === 0) return;
      ignoreClick.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
  } };
}