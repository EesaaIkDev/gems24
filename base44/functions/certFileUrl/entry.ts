import { createClientFromRequest } from 'npm:@base44/sdk@0.8.63';

const URI_RE = /^private\/[A-Za-z0-9._~/-]+$/;

/**
 * Mints a short-lived signed URL (max 1 h) for a private certificate file.
 *
 * Two access paths, both verified server-side:
 *  - `listing_id` + `file_uri`: the file must be attached to that listing's
 *    `certificates` — this is how public listing viewers open reports.
 *  - `file_uri` alone: requires an authenticated user — owners previewing
 *    certificates that are not saved to a listing yet.
 *
 * A bare `file_uri` is never enough to fetch the object itself; the private
 * storage key is not directly addressable.
 */
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const { file_uri, listing_id } = await req.json().catch(() => ({}));
    const uri = String(file_uri || '');

    if (!URI_RE.test(uri)) {
      return Response.json({ error: 'Invalid file reference' }, { status: 400 });
    }

    if (listing_id) {
      const listing = (
        await base44.asServiceRole.entities.Listing.filter({ id: String(listing_id) })
      )?.[0];
      const certs = listing?.certificates || [];
      if (!certs.some((c: any) => c?.file_uri === uri)) {
        return Response.json({ error: 'Certificate not found' }, { status: 404 });
      }
    } else {
      let user: any = null;
      try {
        user = await base44.auth.me();
      } catch {
        user = null;
      }
      if (!user) {
        return Response.json({ error: 'Authentication required' }, { status: 401 });
      }
    }

    const { signed_url } = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({
      file_uri: uri,
      expires_in: 3600,
    });
    return Response.json({ signed_url });
  } catch (error: any) {
    console.error('certFileUrl failed', error);
    return Response.json({ error: 'Could not open certificate' }, { status: 500 });
  }
}
