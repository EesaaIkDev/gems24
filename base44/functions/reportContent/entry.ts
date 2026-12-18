import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

const MODERATION_EMAIL = 'eesaa@gems24.lk';
const REASONS: Record<string, string> = {
  scam: 'Scam or fraud',
  fake_listing: 'Fake or misleading',
  offensive: 'Offensive content',
  harassment: 'Harassment or abuse',
  spam: 'Spam',
  other: 'Something else',
};
const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

/** Files a report about a listing or profile and emails the Gems24 team. */
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Please log in to report.' }, { status: 401 });

    const { target_type, target_id, reason, details } = await req.json().catch(() => ({}));
    if (!['listing', 'trader'].includes(target_type) || !target_id) {
      return Response.json({ error: 'Invalid report' }, { status: 400 });
    }
    if (!REASONS[reason]) return Response.json({ error: 'Choose a reason.' }, { status: 400 });
    const note = String(details || '').trim().slice(0, 2000);

    // Label and owner come from the database, never the browser.
    let label = '';
    let ownerTraderId = '';
    if (target_type === 'listing') {
      const l = (await base44.asServiceRole.entities.Listing.filter({ id: String(target_id) }))?.[0];
      if (!l) return Response.json({ error: 'Listing not found' }, { status: 404 });
      label = `${l.weight_carats ?? ''} ct ${l.gemstone_type || ''} by ${l.trader_name || 'unknown'}`.trim();
      ownerTraderId = l.trader_id;
    } else {
      const t = (await base44.asServiceRole.entities.Trader.filter({ id: String(target_id) }))?.[0];
      if (!t) return Response.json({ error: 'Profile not found' }, { status: 404 });
      label = t.business_name || t.full_name || '';
      ownerTraderId = t.id;
    }

    // One open report per user per item is enough.
    const dupe = await base44.asServiceRole.entities.Report.filter({
      target_id: String(target_id),
      reporter_user_id: user.id,
      status: 'open',
    });
    if (dupe?.length) return Response.json({ ok: true, duplicate: true });

    await base44.asServiceRole.entities.Report.create({
      target_type,
      target_id: String(target_id),
      target_label: label,
      target_trader_id: ownerTraderId,
      reason,
      details: note,
      reporter_user_id: user.id,
      reporter_email: user.email,
      status: 'open',
    });

    const path = target_type === 'listing' ? `/listing/${target_id}` : `/trader/${target_id}`;
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: MODERATION_EMAIL,
      from_name: 'Gems24 Reports',
      subject: `Report: ${REASONS[reason]} — ${target_type} "${label}"`,
      category: 'transactional',
      body: `
        <p><strong>Reported ${esc(target_type)}:</strong> ${esc(label)}</p>
        <p><a href="https://gems24.lk${esc(path)}">Open on Gems24</a></p>
        <p><strong>Reason:</strong> ${esc(REASONS[reason])}</p>
        <p><strong>Reported by:</strong> ${esc(user.full_name || '')} &lt;${esc(user.email)}&gt;</p>
        ${note ? `<hr /><p style="white-space:pre-wrap">${esc(note)}</p>` : ''}
      `,
    });
    return Response.json({ ok: true });
  } catch (error: any) {
    console.error('reportContent failed', error);
    return Response.json({ error: 'Could not send report.' }, { status: 500 });
  }
}