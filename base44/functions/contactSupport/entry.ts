import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const SUPPORT_EMAIL = 'eesaa@gems24.lk';
const TOPICS = ['Account', 'Subscription & billing', 'Listings', 'Verification', 'Messages', 'Something else'];

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));

    const { topic, message, email } = await req.json().catch(() => ({}));
    const text = String(message || '').trim();
    const guestEmail = String(email || '').trim().slice(0, 200);
    if (!user && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) {
      return Response.json({ error: 'Enter a valid email so we can reply.' }, { status: 400 });
    }
    let replyTo = guestEmail;
    if (user) {
      const traders = await base44.entities.Trader.filter({ user_email: user.email }).catch(() => []);
      replyTo = traders?.[0]?.contact_email || user.email;
    }
    if (!TOPICS.includes(topic)) return Response.json({ error: 'Choose a topic.' }, { status: 400 });
    if (text.length < 10) return Response.json({ error: 'Tell us a little more (at least 10 characters).' }, { status: 400 });
    if (text.length > 3000) return Response.json({ error: 'Keep your message under 3000 characters.' }, { status: 400 });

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
      return Response.json({ error: "Couldn't send your message right now. Please try again later." }, { status: 502 });
    }
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}