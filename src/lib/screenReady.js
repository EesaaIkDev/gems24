import { drawDom, drawMisses } from "@/components/liquid-glass/dom-snapshot";
import { requestsInFlight } from "@/lib/apiHealth";

const CHECK_EVERY = 100;
const CALM_CHECKS = 3;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Photos and icons are pictured from the engine's own copies, which only start
// loading when first drawn. Drawing here first keeps blank patches out of the wave.
function drawable(root) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const before = drawMisses();
  drawDom(canvas.getContext("2d"), root, {
    origin: { left: 0, top: 0 },
    region: { left: 0, top: 0, right: innerWidth, bottom: innerHeight },
  });
  return drawMisses() === before;
}

function settled(root) {
  if (!root?.firstElementChild || requestsInFlight()) return false;
  if (root.querySelector('[role="status"][aria-label="Loading"]')) return false;
  return drawable(root);
}

/** Resolves once a mounted screen has stopped loading: data in, visible photos ready. Gives up after `limit` ms. */
export async function screenReady(getRoot, limit = 8000) {
  const until = performance.now() + limit;
  let calm = 0;
  while (calm < CALM_CHECKS && performance.now() < until) {
    calm = settled(getRoot()) ? calm + 1 : 0;
    await wait(CHECK_EVERY);
  }
}