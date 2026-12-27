/**
 * Shared motion rules for floating surfaces.
 * Springs start from wherever the surface is and keep its speed, so a surface
 * can be turned round at any moment without finishing its first move.
 */
export const SURFACE_SPRING = { type: "spring", stiffness: 420, damping: 40 };

/** Fade + scale for dialogs and popovers. */
export const SURFACE_MOTION = {
  initial: { opacity: 0, scale: 0.94 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.96 },
  transition: SURFACE_SPRING,
};

/** Where a released surface would coast to, given its speed in px per second. */
export const projectRelease = (position, velocity) => position + velocity * 0.2;

const VELOCITY_WINDOW = 100; // ms: only the end of a gesture counts as its speed

/** Speed in px per second at `now`, from recent { x, t } samples; 0 if the finger had stopped. */
export function releaseVelocity(samples, now) {
  const recent = samples.filter((s) => now - s.t <= VELOCITY_WINDOW);
  if (recent.length < 2) return 0;
  const first = recent[0];
  const last = recent[recent.length - 1];
  return last.t > first.t ? ((last.x - first.x) / (last.t - first.t)) * 1000 : 0;
}