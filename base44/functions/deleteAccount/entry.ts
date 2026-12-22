import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { sessionTrader } from '../../shared/traders.ts';

/**
 * Permanently deletes the caller's account and everything attached to it.
 * Runs server-side with the service role so no listing, chat or connection
 * can survive a partial client-side failure — a deleted trader's stones must
 * never remain visible to other users.
 *
 * Body: { confirm: "DELETE" }
 */

const PAGE = 500;
const MAX_PASSES = 20;

/** Delete every row matching `query`, re-querying until the entity is empty. */
async function purge(entity: any, query: Record<string, any>) {
  for (let pass = 0; pass < MAX_PASSES; pass += 1) {
    const rows = (await entity.filter(query, '-created_date', PAGE)) || [];
    if (!rows.length) return;
    await Promise.all(rows.map((r: any) => entity.delete(r.id).catch(() => null)));
  }
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const { user, trader } = await sessionTrader(base44);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!trader) return Response.json({ error: 'No profile found' }, { status: 404 });

    const { confirm } = await req.json().catch(() => ({}));
    if (confirm !== 'DELETE') {
      return Response.json({ error: 'Send confirm: "DELETE"' }, { status: 400 });
    }

    const svc = base44.asServiceRole.entities;
    const tid = trader.id;

    // Conversations the trader took part in (ids are trader ids, sorted pair).
    const [asA, asB] = await Promise.all([
      svc.Conversation.filter({ participant_a_id: tid }, '-created_date', PAGE),
      svc.Conversation.filter({ participant_b_id: tid }, '-created_date', PAGE),
    ]);
    const conversations = [...(asA || []), ...(asB || [])];

    // Messages first — they reference the conversations being removed.
    await Promise.all(
      conversations.map((c: any) => purge(svc.Message, { conversation_id: c.id }))
    );
    await Promise.all(conversations.map((c: any) => svc.Conversation.delete(c.id).catch(() => null)));

    await Promise.all([
      purge(svc.Connection, { requester_id: tid }),
      purge(svc.Connection, { recipient_id: tid }),
      purge(svc.Block, { blocker_trader_id: tid }),
      purge(svc.Block, { blocked_trader_id: tid }),
      purge(svc.Listing, { trader_id: tid }),
      purge(svc.Verification, { trader_id: tid }),
      purge(svc.VerificationAttempt, { trader_id: tid }),
      purge(svc.CodeRedemption, { trader_id: tid }),
      purge(svc.Referral, { referred_trader_id: tid }),
      // Saved listings are keyed by the auth user, not the trader row.
      purge(svc.SavedListing, { created_by_id: user.id }),
    ]);

    // The profile goes last — until now the trader row still resolves, so
    // nothing above can be orphaned mid-delete.
    await svc.Trader.delete(tid).catch(() => null);

    return Response.json({ ok: true });
  } catch (error: any) {
    console.error('deleteAccount failed', error);
    return Response.json({ error: 'Could not delete account.' }, { status: 500 });
  }
}
