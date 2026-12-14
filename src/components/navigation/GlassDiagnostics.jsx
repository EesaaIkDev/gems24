import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { glassDiag, probeWebGL2 } from "@/components/navigation/navGlassDiagnostics";
import useNavGlassTest, { setNavGlassTest } from "@/hooks/useNavGlassTest";

// TEMPORARY developer tool, admins only: a small chip above the bottom bar that opens the readout.
export default function GlassDiagnostics() {
  const { user } = useAuth();
  const testOn = useNavGlassTest();
  const [open, setOpen] = useState(false);
  const [, tick] = useState(0);
  const last = useRef({ t: performance.now(), draws: 0, steps: 0, fps: 0, sps: 0 });
  const admin = user?.role === "admin";

  useEffect(() => {
    glassDiag.enabled = admin && open;
    if (!admin || !open) return;
    probeWebGL2();
    const id = setInterval(() => {
      const l = last.current, now = performance.now(), s = (now - l.t) / 1000;
      Object.assign(l, { fps: Math.round((glassDiag.draws - l.draws) / s), sps: Math.round((glassDiag.steps - l.steps) / s), t: now, draws: glassDiag.draws, steps: glassDiag.steps });
      tick((n) => n + 1);
    }, 500);
    return () => { clearInterval(id); glassDiag.enabled = false; };
  }, [admin, open]);

  if (!admin) return null;
  const position = { bottom: "calc(var(--safe-bottom) + var(--tabbar-h) + 0.75rem)", left: "calc(var(--safe-left) + 0.75rem)" };
  if (!open) {
    return (
      <button onClick={() => setOpen(true)} style={position}
        className="fixed z-[100] rounded-full bg-black/70 px-2.5 py-1 font-mono text-[10px] text-white">
        Glass {testOn ? "· test" : ""}
      </button>
    );
  }
  const d = glassDiag, l = last.current;
  const yes = (v) => (v ? "yes" : "no");
  const rows = [
    ["Selector", testOn ? "original lens (test)" : "production"],
    ["WebGL2 available", d.webgl2 === null ? "…" : yes(d.webgl2)],
    ["Renderer (shader linked)", yes(d.engine)],
    ["Context lost", yes(d.lost)],
    ["Fallback (CSS only)", yes(!d.gpu)],
    ["Interaction", d.state],
    ["Glass depth", d.depth.toFixed(2)],
    ["Refraction", d.refract.toFixed(1)],
    ["Magnification", d.magnify.toFixed(3)],
    ["Glass FPS (draws)", l.fps],
    ["Motion steps/s", l.sps],
    ["Texture capture", d.capture],
    ["Captures / last ms", `${d.paints} / ${d.paintMs.toFixed(1)}`],
  ];
  return (
    <div style={position} className="fixed right-3 z-[100] rounded-lg bg-black/85 p-2 font-mono text-[10px] leading-tight text-white">
      <button onClick={() => setOpen(false)} className="absolute right-2 top-1 text-sm" aria-label="Collapse diagnostics">×</button>
      <p className="mb-1 font-bold">Liquid Glass diagnostics</p>
      {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-2"><span className="text-white/60">{k}</span><span>{String(v)}</span></div>)}
      <p className="mt-1 text-white/60">WebGL errors:</p>
      {d.errors.length ? d.errors.map((e, i) => <p key={i} className="break-words text-red-300">{e}</p>) : <p>none</p>}
      <button onClick={() => setNavGlassTest(!testOn)} className="mt-2 w-full rounded bg-white/15 py-1.5 font-bold">
        {testOn ? "Switch back to production selector" : "Try original GlassTabs lens"}
      </button>
    </div>
  );
}