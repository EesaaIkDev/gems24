// TEST ONLY. Upstream GlassLens's paintOptions: draws the bar's icons and labels into `back`
// (what the lens bends) and `front` (the selected colour riding on the lens).
// Skips faded and data-glass-skip elements so icons never double and the Add button stays out.
const svgCache = new WeakMap();

function drawSvg(ctx, el, color, x, y, w, h, redraw) {
  let byColor = svgCache.get(el);
  if (!byColor) svgCache.set(el, (byColor = new Map()));
  let img = byColor.get(color);
  if (!img) {
    const clone = el.cloneNode(true);
    clone.removeAttribute("class");
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", String(w));
    clone.setAttribute("height", String(h));
    clone.style.color = color;
    img = new Image();
    img.onload = redraw;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
    byColor.set(color, img);
  }
  if (img.complete && img.naturalWidth) ctx.drawImage(img, x, y, w, h);
}

const visible = (c) => !!c && c !== "transparent" && !/rgba\(.*,\s*0\)$/.test(c) && !/\/\s*0\)$/.test(c);

export default function paintOptions(back, front, root, selectedColor, through, redraw) {
  const o = root.getBoundingClientRect();
  const walk = (el) => {
    if (el instanceof HTMLCanvasElement || el.hasAttribute("data-glass-highlight") || el.hasAttribute("data-glass-skip")) return;
    const st = window.getComputedStyle(el);
    if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity) < 0.05) return;
    const r = el.getBoundingClientRect();
    const x = r.left - o.left;
    const y = r.top - o.top;
    if (el instanceof SVGSVGElement) {
      if (r.width < 1 || r.height < 1) return;
      drawSvg(back, el, through(st.color), x, y, r.width, r.height, redraw);
      drawSvg(front, el, selectedColor, x, y, r.width, r.height, redraw);
      return;
    }
    if (st.display !== "contents" && r.width > 1 && r.height > 1 && visible(st.backgroundColor)) {
      back.beginPath();
      back.roundRect(x, y, r.width, r.height, Math.min(parseFloat(st.borderTopLeftRadius) || 0, r.width / 2, r.height / 2));
      back.fillStyle = st.backgroundColor;
      back.fill();
    }
    for (const n of el.childNodes) {
      if (n instanceof Element) walk(n);
      else if (n.nodeType === Node.TEXT_NODE && n.textContent?.trim()) {
        const range = document.createRange();
        range.selectNodeContents(n);
        const m = range.getBoundingClientRect();
        if (m.width < 1) continue;
        const text = n.textContent.trim();
        for (const [ctx, color] of [[back, through(st.color)], [front, selectedColor]]) {
          ctx.font = `${st.fontStyle} ${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
          ctx.textAlign = "left";
          ctx.textBaseline = "alphabetic";
          const mt = ctx.measureText(text);
          ctx.fillStyle = color;
          ctx.fillText(text, m.left - o.left, m.top - o.top + (m.height - mt.fontBoundingBoxAscent - mt.fontBoundingBoxDescent) / 2 + mt.fontBoundingBoxAscent);
        }
      }
    }
  };
  walk(root);
}