import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

/**
 * Admin-only sweep: deletes listings whose trader no longer exists. Accounts
 * removed before server-side deletion (deleteAccount) could leave orphaned
 * stones behind that feeds would keep showing forever.
 *
 * Body: { confirm: "PURGE" } — required so it can't fire by accident.
 */

const PAGE = 500;

async function all(entity: any) {
  const rows: any[] = [];
  for (let skip = 0; ; skip += PAGE) {
    const page = await entity.list('-created_date', PAGE, skip);
    rows.push(...(page || []));
    if (!page || page.length < PAGE) return rows;
  }
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const admin = await base44.auth.me().catch(() => null);
    if (admin?.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const { confirm } = await req.json().catch(() => ({}));
    if (confirm !== 'PURGE') {
      return Response.json({ error: 'Send confirm: "PURGE"' }, { status: 400 });
    }

    const svc = base44.asServiceRole.entities;
    const [traders, listings] = await Promise.all([all(svc.Trader), all(svc.Listing)]);
    const live = new Set(traders.map((t: any) => t.id));
    const orphans = listings.filter((l: any) => l.trader_id && !live.has(l.trader_id));

    await Promise.all(orphans.map((l: any) => svc.Listing.delete(l.id).catch(() => null)));

    return Response.json({ removed: orphans.length, scanned: listings.length });
  } catch (error: any) {
    console.error('purgeOrphanListings failed', error);
    return Response.json({ error: 'Cleanup failed.' }, { status: 500 });
  }
}
