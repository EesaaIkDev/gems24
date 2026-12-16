const KEY = "gems24_publish_sound";
let ctx = null;

export function isPublishSoundEnabled() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function setPublishSoundEnabled(on) {
  try {
    localStorage.setItem(KEY, on ? "1" : "0");
  } catch {
    /* storage unavailable — sound simply stays off */
  }
}

/** Create/resume the shared AudioContext inside a user gesture. */
export function primePublishSound() {
  if (!isPublishSoundEnabled() || typeof window === "undefined") return;
  try {
    const w = /** @type {any} */ (window);
    const AC = w.AudioContext || w.webkitAudioContext;
    if (!AC) return;
    ctx = ctx || new AC();
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
  } catch {
    /* audio is optional polish */
  }
}

/** A short glass-like rise resolving into a clean chime. Under one second. */
export function playPublishSound() {
  if (!isPublishSoundEnabled()) return;
  primePublishSound();
  if (!ctx) return;
  try {
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    const t = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, t);
    master.gain.exponentialRampToValueAtTime(0.12, t + 0.07);
    master.gain.exponentialRampToValueAtTime(0.0001, t + 0.86);
    master.connect(ctx.destination);

    const rise = ctx.createOscillator();
    rise.type = "triangle";
    rise.frequency.setValueAtTime(392, t);
    rise.frequency.exponentialRampToValueAtTime(784, t + 0.52);
    const riseGain = ctx.createGain();
    riseGain.gain.setValueAtTime(0.0001, t);
    riseGain.gain.exponentialRampToValueAtTime(0.42, t + 0.09);
    riseGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);
    rise.connect(riseGain).connect(master);

    const chime = ctx.createOscillator();
    chime.type = "sine";
    chime.frequency.setValueAtTime(1568, t + 0.2);
    const chimeGain = ctx.createGain();
    chimeGain.gain.setValueAtTime(0.0001, t + 0.2);
    chimeGain.gain.exponentialRampToValueAtTime(0.18, t + 0.24);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.68);
    chime.connect(chimeGain).connect(master);

    rise.start(t);
    rise.stop(t + 0.78);
    chime.start(t + 0.2);
    chime.stop(t + 0.74);
  } catch {
    /* never let audio break publishing */
  }
}
