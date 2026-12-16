import React, { useEffect, useState } from "react";

const DURATION_MS = 1320;

/**
 * One-shot emerald illumination fired only by a confirmed publish. A soft light
 * leaves the button, then a restrained emerald rim travels the safe-area frame
 * and fades. Pure CSS/SVG — no extra WebGL context, no input blocking.
 */
export default function EmeraldPulse({ pulse }) {
  const [active, setActive] = useState(null);

  useEffect(() => {
    if (!pulse?.id) {
      setActive(null);
      return;
    }
    setActive(pulse);
    const t = setTimeout(() => setActive(null), DURATION_MS + 80);
    return () => clearTimeout(t);
  }, [pulse]);

  if (!active) return null;

  return (
    <div key={active.id} className="emerald-pulse" aria-hidden="true">
      <div
        className="emerald-pulse-origin"
        style={/** @type {React.CSSProperties} */ ({
          "--pulse-x": `${active.x}px`,
          "--pulse-y": `${active.y}px`,
        })}
      />
      <div className="emerald-pulse-frame">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <rect
            className="emerald-pulse-glow"
            x="1.4"
            y="1.4"
            width="97.2"
            height="97.2"
            rx="3.2"
            pathLength="100"
            vectorEffect="non-scaling-stroke"
          />
          <rect
            className="emerald-pulse-line"
            x="1.4"
            y="1.4"
            width="97.2"
            height="97.2"
            rx="3.2"
            pathLength="100"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
    </div>
  );
}
