import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { glassDiag, probeWebGL2 } from "@/components/navigation/navGlassDiagnostics";

// TEMPORARY developer overlay: admins only, hidden for this device with the × button.
const HIDE_KEY = "gems24.glassDiagHidden";

export default function GlassDiagnostics() {
  const { user } = useAuth();
  const [hidden, setHidden] = useState(() => localStorage.getItem(HIDE_KEY) === "1");
  const [, tick] = useState(0);
  const last = useRef({ t: performance.now(), draws: 0, steps: 0, fps: 0, sps: 0 });
  const on = user?.role === "admin" && !hidden;

  useEffect(() => {
    glassDiag.enabled = on;
    if (!on) return;
    probeWebGL2();
    const id = setInterval(() => {
      const l = last.current, now = performance.now(), s = (now - l.t) / 1000;
      Object.assign(l, { fps: Math.round((glassDiag.draws - l.draws) / s), sps: Math.round((glassDiag.steps - l.steps) / s), t: now, draws: glassDiag.draws, steps: glassDiag.steps });
      tick((n) => n + 1);
    }, 500);
    return () => { clearInterval(id); glassDiag.enabled = false; };
  }, [on]);

  if (!on) return null;
  const d = glassDiag, l = last.current;
  const yes = (v) => (v ? "yes" : "no");
  const rows = [
    ["WebGL2 available", d.webgl2 === null ? "…" : yes(d.webgl2)],
    ["Renderer (shader linked)", yes(d.engine)],
    ["Context lost", yes(d.lost)],
    ["Fallback (CSS only)", yes(!d.gpu)],
    ["Interaction", d.state],
    ["Glass depth", d.depth.toFixed(2)],
    ["Canvas opacity", d.opacity.toFixed(2)],
    ["Refraction px", d.refract.toFixed(1)],
    ["Magnification", d.magnify.toFixed(3)],
    ["Glass FPS (draws)", l.fps],
    ["Motion steps/s", l.sps],
    ["Lens calls / idle", `${d.lensCalls} / ${d.lensIdle}`],
    ["Texture capture", d.capture],
    ["Captures / last ms", `${d.paints} / ${d.paintMs.toFixed(1)}`],
    ["GL version", d.gpuName || "-"],
  ];
  return (
    <div className="pointer-events-auto fixed left-2 right-2 z-[100] rounded-lg bg-black/85 p-2 font-mono text-[10px] leading-tight text-white"
      style={{ top: "calc(var(--safe-top) + 0.5rem)" }}>
      <button onClick={() => { localStorage.setItem(HIDE_KEY, "1"); setHidden(true); }} className="absolute right-2 top-1 text-sm" aria-label="Hide diagnostics">×</button>
      <p className="mb-1 font-bold">Liquid Glass diagnostics (temporary)</p>
      {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-2"><span className="text-white/60">{k}</span><span>{String(v)}</span></div>)}
      <p className="mt-1 text-white/60">WebGL errors:</p>
      {d.errors.length ? d.errors.map((e, i) => <p key={i} className="break-words text-red-300">{e}</p>) : <p>none</p>}
    </div>
  );
}