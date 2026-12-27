import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { haptic } from "@/lib/despia";
import { projectRelease, releaseVelocity } from "@/lib/motion";

const EDGE = 60;      // px from the left edge that starts the gesture
const DISTANCE = 60;  // px of travel, momentum included, needed to trigger back
const MIN_TRAVEL = 12; // px the finger itself must move, so a tap never counts

/** iOS-style edge swipe-back on the given element. */
export default function useSwipeBack(ref, enabled = true) {
  const navigate = useNavigate();

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;

    let startX = 0;
    let startY = 0;
    let tracking = false;
    let samples = [];

    const onStart = (e) => {
      const t = e.touches[0];
      tracking = t.clientX <= EDGE;
      startX = t.clientX;
      startY = t.clientY;
      samples = [{ x: startX, t: e.timeStamp }];
    };

    const onMove = (e) => {
      if (!tracking) return;
      samples.push({ x: e.touches[0].clientX, t: e.timeStamp });
      if (samples.length > 20) samples.shift();
    };

    const onEnd = (e) => {
      if (!tracking) return;
      tracking = false;
      const t = e.changedTouches[0];
      const dx = t.clientX - startX;
      const dy = Math.abs(t.clientY - startY);
      // A quick flick carries on past the finger; a slow drag counts for where it got to.
      const landing = projectRelease(dx, releaseVelocity(samples, e.timeStamp));
      if (dx > MIN_TRAVEL && dx > dy && landing > DISTANCE && dy < 60 && window.history.length > 1) {
        haptic("light");
        navigate(-1);
      }
    };

    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: true });
    el.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
    };
  }, [ref, enabled, navigate]);
}