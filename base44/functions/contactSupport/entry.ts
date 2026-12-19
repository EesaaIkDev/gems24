import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const SUPPORT_EMAIL = 'eesaa@gems24.lk';
const TOPICS = ['Account', 'Subscription & billing', 'Listings', 'Verification', 'Messages', 'Something else'];

// Abuse limits, so the form can't be used to burn email credits.
const WINDOW_MS = 2 * 60 * 60 * 1000; // 2 hours
const PER_SENDER_LIMIT = 5;           // per IP/device, and per account or reply address, per window
const DAILY_GLOBAL_LIMIT = 150;       // hard ceiling for the whole app per 24h

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function clientIp(req) {
  const h = req.headers;
  return (h.get('cf-connecting-ip') || h.get('x-forwarded-for')?.split(',')[0] || h.get('x-real-ip') || '').trim();
}

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

const tooMany = () =>
  Response.json({ error: "You've sent several messages recently. Please wait a couple of hours before sending another." }, { status: 429 });

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));

    const { topic, message, email, website } = await req.json().catch(() => ({}));
    // Honeypot: a hidden field real people never fill. Bots get a fake success and nothing is sent.
    if (website) return Response.json({ ok: true });

    const text = String(message || '').trim();
    const guestEmail = String(email || '').trim().toLowerCase().slice(0, 200);
    if (!user && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) {
      return Response.json({ error: 'Enter a valid email so we can reply.' }, { status: 400 });
    }
    if (!TOPICS.includes(topic)) return Response.json({ error: 'Choose a topic.' }, { status: 400 });
    if (text.length < 10) return Response.json({ error: 'Tell us a little more (at least 10 characters).' }, { status: 400 });
    if (text.length > 3000) return Response.json({ error: 'Keep your message under 3000 characters.' }, { status: 400 });

    let replyTo = guestEmail;
    if (user) {
      const traders = await base44.entities.Trader.filter({ user_email: user.email }).catch(() => []);
      replyTo = traders?.[0]?.contact_email || user.email;
    }

    // Rate limits. Service role is needed because guests submit too and the log is admin-only.
    const Requests = base44.asServiceRole.entities.SupportRequest;
    const ip = clientIp(req);
    const ipHash = ip ? await sha256(`gems24-support:${ip}`) : '';
    const since = new Date(Date.now() - WINDOW_MS).toISOString();
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const [byIp, bySender, today] = await Promise.all([
      ipHash ? Requests.count({ ip_hash: ipHash, created_date: { $gte: since } }) : 0,
      Requests.count({ ...(user ? { user_id: user.id } : { reply_to: replyTo }), created_date: { $gte: since } }),
      Requests.count({ created_date: { $gte: dayAgo } }),
    ]);
    if (byIp >= PER_SENDER_LIMIT || bySender >= PER_SENDER_LIMIT) return tooMany();
    if (today >= DAILY_GLOBAL_LIMIT) {
      return Response.json({ error: 'Support is receiving a lot of messages right now. Please try again later.' }, { status: 429 });
    }

    // Log first so a failed send still counts toward the limit.
    const record = await Requests.create({
      topic, message: text, reply_to: replyTo, user_id: user?.id || '', ip_hash: ipHash, status: 'sent',
    });

    const body = `
      <p><strong>Topic:</strong> ${esc(topic)}</p>
      <p><strong>Reply to:</strong> ${esc(replyTo)}</p>
      ${user
        ? `<p><strong>From:</strong> ${esc(user.full_name || '')} &lt;${esc(user.email)}&gt;</p><p><strong>User id:</strong> ${esc(user.id)}</p>`
        : '<p><strong>From:</strong> Guest (not signed in)</p>'}
      <hr />
      <p style="white-space:pre-wrap">${esc(text)}</p>
    `;

    const res = await base44.asServiceRole.integrations.Core.SendEmail({
      to: SUPPORT_EMAIL,
      from_name: 'Gems24 Support Form',
      subject: `Support: ${topic} — ${replyTo}${user ? '' : ' (guest)'}`,
      body,
      category: 'transactional',
    });
    if (res && res.success === false) {
      await Requests.update(record.id, { status: 'failed' });
      return Response.json({ error: "Couldn't send your message right now. Please try again later." }, { status: 502 });
    }
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}