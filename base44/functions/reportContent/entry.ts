import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { DAY_MS, TWO_HOURS_MS, esc, ipHash, sinceIso } from '../../shared/abuse.ts';

const MODERATION_EMAIL = 'eesaa@gems24.lk';
const REASONS: Record<string, string> = {
  scam: 'Scam or fraud',
  fake_listing: 'Fake or misleading information',
  offensive: 'Offensive content',
  harassment: 'Harassment or abuse',
  spam: 'Spam',
  other: 'Something else',
};
const PER_SENDER_LIMIT = 5;     // per account and per IP/device, every 2 hours
const DAILY_GLOBAL_LIMIT = 150; // hard ceiling for the whole app per 24h

/** Files a report about a listing or profile and emails the Gems24 team. Signed-in users only. */
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Please sign in to report.' }, { status: 401 });

    const { target_type, target_id, reason, details, occurred_on } = await req.json().catch(() => ({}));
    if (!['listing', 'trader'].includes(target_type) || !target_id) {
      return Response.json({ error: 'Invalid report' }, { status: 400 });
    }
    if (!REASONS[reason]) return Response.json({ error: 'Choose a reason.' }, { status: 400 });
    const note = String(details || '').trim();
    if (note.length < 20) return Response.json({ error: 'Tell us what happened (at least 20 characters).' }, { status: 400 });
    if (note.length > 3000) return Response.json({ error: 'Keep your report under 3000 characters.' }, { status: 400 });
    const date = /^\d{4}-\d{2}-\d{2}$/.test(String(occurred_on || '')) ? String(occurred_on) : '';

    // Service role: the report log is admin-only, and reads of other traders need it.
    const Reports = base44.asServiceRole.entities.Report;

    // Rate limits, checked before any email is sent.
    const hash = await ipHash(req, 'report');
    const since = sinceIso(TWO_HOURS_MS);
    const [byUser, byIp, today] = await Promise.all([
      Reports.count({ reporter_user_id: user.id, created_date: { $gte: since } }),
      hash ? Reports.count({ ip_hash: hash, created_date: { $gte: since } }) : 0,
      Reports.count({ created_date: { $gte: sinceIso(DAY_MS) } }),
    ]);
    if (byUser >= PER_SENDER_LIMIT || byIp >= PER_SENDER_LIMIT) {
      return Response.json({ error: "You've sent several reports recently. Please wait a couple of hours before sending another." }, { status: 429 });
    }
    if (today >= DAILY_GLOBAL_LIMIT) {
      return Response.json({ error: "We're receiving a lot of reports right now. Please try again later." }, { status: 429 });
    }

    // Label and owner come from the database, never the browser.
    let label = '';
    let ownerTraderId = '';
    let accountType = '';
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
      accountType = t.account_type === 'buyer' ? 'Buyer' : 'Trader';
    }

    // One open report per user per item is enough.
    const dupe = await Reports.filter({ target_id: String(target_id), reporter_user_id: user.id, status: 'open' });
    if (dupe?.length) return Response.json({ ok: true, duplicate: true });

    const me = (await base44.entities.Trader.filter({ user_email: user.email }).catch(() => []))?.[0];
    const replyTo = me?.contact_email || user.email;

    await Reports.create({
      target_type,
      target_id: String(target_id),
      target_label: label,
      target_trader_id: ownerTraderId,
      reason,
      details: note,
      occurred_on: date || undefined,
      reporter_user_id: user.id,
      reporter_email: replyTo,
      ip_hash: hash,
      status: 'open',
    });

    const path = target_type === 'listing' ? `/listing/${target_id}` : `/trader/${target_id}`;
    const kind = target_type === 'listing' ? 'listing' : `${accountType.toLowerCase()} account`;
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: MODERATION_EMAIL,
      from_name: 'Gems24 Reports',
      subject: `Report: ${REASONS[reason]} — ${kind} "${label}"`,
      category: 'transactional',
      body: `
        <p><strong>Reported ${esc(kind)}:</strong> ${esc(label)}</p>
        <p><a href="https://gems24.lk${esc(path)}">Open on Gems24</a></p>
        <p><strong>Reason:</strong> ${esc(REASONS[reason])}</p>
        ${date ? `<p><strong>When it happened:</strong> ${esc(date)}</p>` : ''}
        <p><strong>Reported by:</strong> ${esc(user.full_name || '')} &lt;${esc(user.email)}&gt;</p>
        <p><strong>Reply to:</strong> ${esc(replyTo)}</p>
        <hr />
        <p style="white-space:pre-wrap">${esc(note)}</p>
      `,
    });
    return Response.json({ ok: true, reply_to: replyTo });
  } catch (error: any) {
    console.error('reportContent failed', error);
    return Response.json({ error: 'Could not send report.' }, { status: 500 });
  }
}