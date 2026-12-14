import { drawDom } from "@/components/liquid-glass/dom-snapshot";

const MAX_REFRACTION = 7;
const MAX_MAGNIFY = 0.035;
const MAX_STRENGTH = 0.6;
const MAX_OPTICAL_OPACITY = 0.72;
const FROST_VEIL = 0.5; // share of the bar's frost laid over the page picture, so depth reads in dark mode
// rim stays a hair above 0 only to enable the shader's soft fresnel glow; its line is invisible.
// The page behind gives the glass its luminance and refraction only: its colour is drained to
// BACKDROP_CHROMA, then the brand green is mixed in at BRAND_COVER, so green survives any photo.
const BACKDROP_CHROMA = 0.12;
const BRAND_COVER = 0.34;
const LIGHTING = { rim: 0.03, rimWidth: 0.4, fresnel: 5, inner: 0.65, reflection: 0.55, caustic: 0.7, mirror: 0, bendCurve: 1.8, bendDepth: 1.05, saturation: BACKDROP_CHROMA };

export default function navGlassOptics(engine, layer, canvas, geometry) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  let paintedAt = -Infinity;
  let sourceKey = "";
  let surface = [0, 0, 0];
  let brand = [0, 0, 0];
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
      const ink = styles.getPropertyValue("--primary-ink").trim();
      const key = `${route}|${box.left}|${box.top}|${width}|${height}|${background}|${frost}|${ink}`;
      if (key !== sourceKey) {
        surface = engine.resolveColor(`oklch(${background})`).slice(0, 3);
        brand = engine.resolveColor(`oklch(${ink})`).slice(0, 3);
      }
      return {
        left: 0, top: 0, width, height, unit: h / 120,
        cx: x, cy: height / 2, hx: w / 2, hy: h / 2, radius, bodyX: 0,
        screenX: box.left + x, screenY: box.top + height / 2,
        bevel: 22, band: 15, strength: MAX_STRENGTH * depth, color: brand, surface, edgeClear: 0,
        shadow: 0, shadowSoftness: 1, shadowOffset: 0, borderAlpha: 0, borderWidth: 0,
        cursorLight: false, pointerLight: false, tune: LIGHTING,
        refraction: {
          refract: MAX_REFRACTION * depth, magnify: MAX_MAGNIFY * depth, dispersion: 0,
          blurCenter: 0.6, blurEdge: 2.4, frost: BRAND_COVER,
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
            back.globalAlpha = FROST_VEIL;
            back.fillStyle = `oklch(${frost})`;
            back.fillRect(0, 0, width, height);
            back.globalAlpha = 1;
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