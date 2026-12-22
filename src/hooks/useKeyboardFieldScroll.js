import { useRef } from "react";
import useKeyboardInset from "./useKeyboardInset";

/**
 * Keeps the focused field above the fixed bottom action bar while the software
 * keyboard is open. Measures the real bar and visual-viewport inset — no
 * hardcoded keyboard height — and respects reduced-motion for scrolling.
 */
export default function useKeyboardFieldScroll() {
  const keyboardInset = useKeyboardInset();
  const actionBarRef = useRef(null);

  const scrollFieldIntoView = (el) => {
    // Sheets/drawers render their own .app-scroll container in a portal — scroll
    // the nearest one to the field, falling back to the main app scroller.
    const scroller = el.closest?.(".app-scroll") || document.getElementById("app-scroll");
    const bar = actionBarRef.current;
    if (!scroller || !(el instanceof HTMLElement)) return;
    const srect = scroller.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    const limitBottom = (bar ? bar.getBoundingClientRect().top : srect.bottom) - 12;
    const limitTop = srect.top + 8;
    const delta =
      rect.bottom > limitBottom ? rect.bottom - limitBottom : rect.top < limitTop ? rect.top - limitTop : 0;
    if (!delta) return;
    const max = scroller.scrollHeight - scroller.clientHeight;
    const top = Math.max(0, Math.min(scroller.scrollTop + delta, max));
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    scroller.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  };

  const onFocusCapture = (e) => {
    const el = e.target;
    const field = el instanceof HTMLElement ? el.closest("input, textarea, select, [contenteditable='true']") : null;
    if (!field) return;
    requestAnimationFrame(() => scrollFieldIntoView(field));
    // The keyboard animates in after focus; check again once it has settled.
    window.setTimeout(() => scrollFieldIntoView(field), 320);
  };

  return { keyboardInset, actionBarRef, onFocusCapture };
}
