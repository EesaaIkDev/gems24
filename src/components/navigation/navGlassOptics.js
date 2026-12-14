import { drawDom } from "@/components/liquid-glass/dom-snapshot";

const MAX_REFRACTION = 3.5;
const MAX_OPTICAL_OPACITY = 0.34;
const NO_HIGHLIGHTS = { rim: 0, fresnel: 0, inner: 0, mirror: 0, reflection: 0, caustic: 0 };

export default function navGlassOptics(engine, layer, canvas, geometry) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  let paintedAt = -Infinity;
  let sourceKey = "";
  let surface = [0, 0, 0];
  const view = {
    canvas, ctx, visible: true, dirty: true, choices: false,
    step: () => false,
    lens() {
      const { width, height, x, w, h, radius, depth, route } = geometry.current;
      if (depth <= 0 || width < 2 || height < 2) { canvas.style.opacity = "0"; return null; }
      const box = layer.getBoundingClientRect();
      const styles = window.getComputedStyle(layer);
      const background = styles.getPropertyValue("--background").trim();
      const frost = styles.getPropertyValue("--glass-frost").trim();
      const key = `${route}|${box.left}|${box.top}|${width}|${height}|${background}|${frost}`;
      if (key !== sourceKey) surface = engine.resolveColor(`oklch(${background})`).slice(0, 3);
      return {
        left: 0, top: 0, width, height, unit: h / 120,
        cx: x, cy: height / 2, hx: w / 2, hy: h / 2, radius, bodyX: 0,
        screenX: box.left + x, screenY: box.top + height / 2,
        bevel: 22, band: 15, strength: 0, color: surface, surface, edgeClear: 0,
        shadow: 0, shadowSoftness: 1, shadowOffset: 0, borderAlpha: 0, borderWidth: 0,
        cursorLight: false, pointerLight: false, tune: NO_HIGHLIGHTS,
        refraction: {
          refract: MAX_REFRACTION * depth, magnify: 0, dispersion: 0,
          blurCenter: 1.5, blurEdge: 2, frost: 0,
          // Exactly one painter argument: the shader receives no foreground texture.
          paint(back) {
            const now = performance.now();
            if (sourceKey === key && now - paintedAt < 120) return false;
            sourceKey = key;
            paintedAt = now;
            back.fillStyle = `oklch(${background})`;
            back.fillRect(0, 0, width, height);
            const page = document.getElementById("app-scroll");
            if (page) drawDom(back, page, { origin: box, region: box });
            back.fillStyle = `oklch(${frost})`;
            back.fillRect(0, 0, width, height);
          },
        },
      };
    },
    drawn() { canvas.style.opacity = String(geometry.current.depth * MAX_OPTICAL_OPACITY); },
    lost() { canvas.style.opacity = "0"; },
  };
  engine.add(view);
  return view;
}