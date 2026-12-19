// Helpers shared by public-facing forms (support, reports) to limit abuse.

export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
export const DAY_MS = 24 * 60 * 60 * 1000;

export const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export function clientIp(req: Request) {
  const h = req.headers;
  return (h.get('cf-connecting-ip') || h.get('x-forwarded-for')?.split(',')[0] || h.get('x-real-ip') || '').trim();
}

/** One-way hash of the caller's IP, so rate limits never store the raw address. */
export async function ipHash(req: Request, scope: string) {
  const ip = clientIp(req);
  if (!ip) return '';
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`gems24-${scope}:${ip}`));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const sinceIso = (ms: number) => new Date(Date.now() - ms).toISOString();