import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { connectionBetween, sessionTrader } from '../../shared/traders.ts';

/**
 * Blocks or unblocks another trader for the caller. Blocking also removes any
 * connection between the two, so contact details and chat access end at once.
 */
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const { user, trader } = await sessionTrader(base44);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!trader) return Response.json({ error: 'Finish your profile first.' }, { status: 404 });

    const { trader_id, action } = await req.json().catch(() => ({}));
    const otherId = String(trader_id || '');
    if (!otherId || otherId === trader.id) return Response.json({ error: 'Invalid trader' }, { status: 400 });

    const existing = await base44.asServiceRole.entities.Block.filter({
      blocker_trader_id: trader.id,
      blocked_trader_id: otherId,
    });

    if (action === 'unblock') {
      for (const b of existing || []) await base44.asServiceRole.entities.Block.delete(b.id);
      return Response.json({ blocked: false });
    }

    const other = (await base44.asServiceRole.entities.Trader.filter({ id: otherId }))?.[0];
    if (!other) return Response.json({ error: 'Trader not found' }, { status: 404 });
    if (!existing?.length) {
      await base44.asServiceRole.entities.Block.create({
        blocker_trader_id: trader.id,
        blocker_user_id: user.id,
        blocked_trader_id: otherId,
        blocked_name: other.business_name || other.full_name || '',
      });
    }
    const connection = await connectionBetween(base44, trader.id, otherId);
    if (connection) await base44.asServiceRole.entities.Connection.delete(connection.id);
    return Response.json({ blocked: true });
  } catch (error: any) {
    console.error('blockTrader failed', error);
    return Response.json({ error: 'Could not update block.' }, { status: 500 });
  }
}