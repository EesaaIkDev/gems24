// Adaptive Liquid Glass fidelity. The shared engine already caps devicePixelRatio,
// draws only visible glass and falls back on context loss, so this module only
// decides whether the app's own denser glass asks (form-field frost) should be
// trimmed. It never disables Liquid Glass: the default is full fidelity, and lite
// mode engages only on statically constrained hardware or a measured slow probe.

let lite = null; // null = not decided yet
let probing = false;
const listeners = new Set();

const PROBE_MS = 600;
const PROBE_FRAMES = 40;
// iPhone 8-class hardware: two performance cores, ~3 GB RAM, 60 Hz panel.
const SLOW_FRAME_MS = 26;

function constrainedDevice() {
  if (typeof navigator === "undefined") return false;
  const cores = navigator.hardwareConcurrency || 8;
  const memory = navigator.deviceMemory || 8;
  const saveData = navigator.connection?.saveData === true;
  return cores <= 2 || memory <= 4 || saveData;
}

function decide(next) {
  lite = next;
  listeners.forEach((fn) => fn(next));
}

function probe() {
  if (probing || lite !== null || typeof requestAnimationFrame !== "function") return;
  probing = true;
  let frames = 0;
  let slow = 0;
  let last = 0;
  const start = performance.now();
  const tick = (now) => {
    if (last) {
      const dt = now - last;
      frames += 1;
      if (dt > SLOW_FRAME_MS) slow += 1;
    }
    last = now;
    if (frames < PROBE_FRAMES && performance.now() - start < PROBE_MS * 4) {
      requestAnimationFrame(tick);
      return;
    }
    probing = false;
    // Need a real sample before judging; an inconclusive probe keeps full fidelity.
    decide(frames >= 20 ? slow / frames > 0.4 : constrainedDevice());
  };
  requestAnimationFrame(tick);
}

export function isGlassLite() {
  if (lite === null && !constrainedDevice()) probe();
  return lite === true || constrainedDevice();
}

export function subscribeGlassLite(fn) {
  listeners.add(fn);
  isGlassLite();
  return () => listeners.delete(fn);
}
