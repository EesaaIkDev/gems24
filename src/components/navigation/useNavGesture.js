import { useEffect, useRef, useState } from "react";

export default function useNavGesture(grid, route, select) {
  const held = useRef(null);
  const ignoreClick = useRef(false);
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    const interrupt = () => {
      if (held.current) ignoreClick.current = true;
      held.current = null;
      setPreview(null);
    };
    interrupt();
    window.addEventListener("blur", interrupt);
    return () => window.removeEventListener("blur", interrupt);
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
    setPreview(null);
    if (!g.drag && commit) return;
    ignoreClick.current = true;
    const { top, bottom } = grid.current.getBoundingClientRect();
    if (g.drag && commit && e.clientY >= top - 20 && e.clientY <= bottom + 20) {
      select(grid.current.querySelector(`[data-nav-slot="${nearest(point(e), g.direction)}"]`)?.dataset.navTo);
    }
  };
  return { preview, handlers: {
    onPointerDown(e) {
      if (!e.isPrimary || e.button !== 0 || held.current) return;
      ignoreClick.current = false;
      const tab = e.target.closest("[data-nav-slot]");
      if (!tab) return;
      tab.setPointerCapture(e.pointerId); // Capture on the link so an ordinary tap still clicks it.
      held.current = { id: e.pointerId, x: e.clientX, y: e.clientY, lastX: e.clientX, at: e.timeStamp, drag: false, direction: 0 };
      const slot = Number(tab.dataset.navSlot);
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