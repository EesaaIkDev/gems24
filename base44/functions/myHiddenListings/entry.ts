import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/**
 * The listing ids the signed-in user has reported and that are still under
 * review. The client hides exactly these listings for this account on every
 * device — other listings, including other stones by the same trader, are
 * unaffected. Reports dismissed by the team stop hiding the listing.
 */
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Please sign in.' }, { status: 401 });

    const reports = await base44.asServiceRole.entities.Report.filter(
      { reporter_user_id: user.id, target_type: 'listing', status: { $ne: 'dismissed' } },
      '-created_date',
      500
    );
    const listingIds = [...new Set((reports || []).map((r: any) => String(r.target_id)))];
    return Response.json({ listing_ids: listingIds });
  } catch (error: any) {
    console.error('myHiddenListings failed', error);
    return Response.json({ error: 'Could not load hidden listings.' }, { status: 500 });
  }
}
