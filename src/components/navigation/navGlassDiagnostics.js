// TEMPORARY: live numbers for the nav selector's Liquid Glass, read by GlassDiagnostics.
export const glassDiag = {
  enabled: false, webgl2: null, engine: false, gpu: false, lost: false,
  state: "idle", depth: 0, refract: 0, magnify: 0, opacity: 0, lensCalls: 0, lensIdle: 0,
  draws: 0, steps: 0, paints: 0, paintMs: 0, lastPaintAt: 0, capture: "not attempted yet", errors: [],
};

export function pushGlassError(message) {
  glassDiag.errors = [...glassDiag.errors.slice(-3), String(message).slice(0, 160)];
}

let watching = false;
// Catches the engine's own shader-compile warning and any WebGL/runtime error on the page.
export function watchGlassErrors() {
  if (watching) return;
  watching = true;
  const warn = console.warn;
  console.warn = (...args) => {
    if (args.some((a) => String(a).includes("liquid-glass") || String(a).includes("WebGL"))) pushGlassError(args.join(" "));
    warn(...args);
  };
  window.addEventListener("error", (e) => { if (/webgl|texImage|shader|SecurityError/i.test(e.message || "")) pushGlassError(e.message); });
}

export function probeWebGL2() {
  if (glassDiag.webgl2 !== null) return;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2");
  glassDiag.webgl2 = Boolean(gl);
  if (gl) {
    glassDiag.gpuName = gl.getParameter(gl.VERSION);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}