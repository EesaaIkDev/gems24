import React from "react";

/** The lens circle and gem share one centre, which sits at the middle of the box. */
export default function GemLoader({ className = "h-12 w-12", spinning = true, style }) {
  return <svg viewBox="-5.5 -3.8 100 100" className={`text-primary ${className}`} style={{ overflow: "visible", ...style }} aria-hidden="true">
    <polygon fill="currentColor" points="34.3,30.3 54.8,30.3 63.2,40.1 44.5,62.1 25.9,40.1" />
    <g className={spinning ? "gem-loader-orbit" : ""}>
      <circle cx="44.5" cy="46.2" r="24" fill="none" stroke="currentColor" strokeWidth="5.5" />
      <path d="M67.8 69.5 74.2 75.9" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
    </g>
  </svg>;
}