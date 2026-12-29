import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { blockedBetween, connectionBetween, keepOldest, sessionTrader } from '../../shared/traders.ts';

const MAX_LENGTH = 4000;

/**
 * Sends a chat message as the caller. Messages are only created here so the
 * sender can't be spoofed, nobody can post into a chat they aren't part of,
 * and the recipient's user id (used by Message read rules) comes from the
 * conversation rather than the browser.
 */
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const { user, trader } = await sessionTrader(base44);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!trader) return Response.json({ error: 'No profile found' }, { status: 404 });

    const { conversation_id, text, image_uri, client_key } = await req.json().catch(() => ({}));
    const body = String(text || '').trim().slice(0, MAX_LENGTH);
    const image = typeof image_uri === 'string' ? image_uri.slice(0, 1000) : '';
    if (image && trader.account_type === 'buyer') {
      return Response.json({ error: 'Only traders can send photos.' }, { status: 403 });
    }
    if (!body && !image) return Response.json({ error: 'Empty message' }, { status: 400 });

    const c = (
      await base44.asServiceRole.entities.Conversation.filter({ id: String(conversation_id || '') })
    )?.[0];
    const isA = c?.participant_a_id === trader.id;
    if (!c || (!isA && c.participant_b_id !== trader.id)) {
      return Response.json({ error: 'Not found' }, { status: 404 });
    }
    const otherId = isA ? c.participant_b_id : c.participant_a_id;
    if (await blockedBetween(base44, trader.id, otherId)) {
      return Response.json({ error: "You can't message this user." }, { status: 403 });
    }
    const connection = await connectionBetween(base44, trader.id, otherId);
    if (connection?.status !== 'accepted') {
      return Response.json({ error: 'Messaging needs an accepted connection.' }, { status: 403 });
    }

    // The app resends with the same key when an answer got lost on the way.
    const key = typeof client_key === 'string' ? client_key.slice(0, 64) : '';
    const sameSend = { conversation_id: c.id, sender_id: trader.id, client_key: key };
    const earlier = key ? (await base44.asServiceRole.entities.Message.filter(sameSend))?.[0] : null;
    if (earlier) return Response.json({ message: earlier, conversation: c });

    const message = await base44.asServiceRole.entities.Message.create({
      ...(key ? { client_key: key } : {}),
      conversation_id: c.id,
      sender_id: trader.id,
      sender_user_id: user.id,
      text: body,
      ...(image ? { image_uri: image } : {}),
      recipient_user_id: isA ? c.participant_b_user_id : c.participant_a_user_id,
    });
    if (key) {
      const kept = keepOldest(await base44.asServiceRole.entities.Message.filter(sameSend), message);
      if (kept.id !== message.id) {
        await base44.asServiceRole.entities.Message.delete(message.id);
        return Response.json({ message: kept, conversation: c });
      }
    }
    const conversation = await base44.asServiceRole.entities.Conversation.update(c.id, {
      last_message: body || 'Photo',
      last_message_at: message.created_date,
      last_message_id: message.id,
      last_sender_id: trader.id,
      [isA ? 'unread_b' : 'unread_a']: ((isA ? c.unread_b : c.unread_a) || 0) + 1,
    });
    return Response.json({ message, conversation: { ...c, ...conversation } });
  } catch (error: any) {
    console.error('sendChatMessage failed', error);
    return Response.json({ error: 'Could not send message.' }, { status: 500 });
  }
}