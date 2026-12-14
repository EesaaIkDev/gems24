import { useSyncExternalStore } from "react";

// TEMPORARY: per-device switch between the production selector and the original-lens test nav.
const KEY = "gems24.navGlassTest";
const EVENT = "gems24:navGlassTest";

export function setNavGlassTest(on) {
  if (on) localStorage.setItem(KEY, "1");
  else localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

const subscribe = (change) => {
  window.addEventListener(EVENT, change);
  return () => window.removeEventListener(EVENT, change);
};

export default function useNavGlassTest() {
  return useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) === "1", () => false);
}