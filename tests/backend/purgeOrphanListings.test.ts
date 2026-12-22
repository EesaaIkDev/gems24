// Orphan sweep: listings whose trader row is gone must be deleted so feeds
// stop showing stones from deleted accounts. Admin only.
import { assert, assertEquals } from 'jsr:@std/assert@1';
import { db, reset, state } from './mock.ts';
import purgeOrphanListings from '../../base44/functions/purgeOrphanListings/entry.ts';

const ADMIN = { id: 'a1', email: 'admin@x.com', role: 'admin' };

const call = async (body: unknown) => {
  const res = await purgeOrphanListings(
    new Request('http://x', { method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json' } })
  );
  return { status: res.status, body: await res.json() };
};

const seed = () => {
  reset();
  state.user = ADMIN;
  db.Trader = [{ id: 'T', user_email: 't@x.com' }];
  db.Listing = [
    { id: 'L1', trader_id: 'T' },
    { id: 'L2', trader_id: 'GHOST' }, // trader was deleted, listing survived
    { id: 'L3', trader_id: 'GHOST2' },
  ];
};

Deno.test('purgeOrphanListings: deletes only listings with no live trader', async () => {
  seed();
  const res = await call({ confirm: 'PURGE' });
  assertEquals(res.status, 200);
  assertEquals(res.body.removed, 2);
  assertEquals(db.Listing.map((l) => l.id), ['L1']);
});

Deno.test('purgeOrphanListings: requires confirm and admin role', async () => {
  seed();
  assertEquals((await call({})).status, 400);
  state.user = { id: 'u', email: 'u@x.com', role: 'user' };
  assertEquals((await call({ confirm: 'PURGE' })).status, 403);
  assertEquals(db.Listing.length, 3);
});
