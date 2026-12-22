// myHiddenListings: returns only the caller's own reported listing ids that
// are still under review. Trader reports, other users' reports and dismissed
// reports must never hide anything.
import { assert, assertEquals } from 'jsr:@std/assert@1';
import { db, reset, state } from './mock.ts';
import myHiddenListings from '../../base44/functions/myHiddenListings/entry.ts';

const USER = { id: 'u1', email: 'u@x.com', role: 'user' };

const call = async () => {
  const res = await myHiddenListings(new Request('http://x', { method: 'POST', body: '{}' }));
  return { status: res.status, body: await res.json() };
};

Deno.test('myHiddenListings: returns caller listing reports, skips dismissed and traders', async () => {
  reset();
  state.user = USER;
  db.Report = [
    { id: 'R1', reporter_user_id: 'u1', target_type: 'listing', target_id: 'L1', status: 'open' },
    { id: 'R2', reporter_user_id: 'u1', target_type: 'listing', target_id: 'L2', status: 'reviewed' },
    { id: 'R3', reporter_user_id: 'u1', target_type: 'listing', target_id: 'L3', status: 'dismissed' },
    { id: 'R4', reporter_user_id: 'u1', target_type: 'trader', target_id: 'T9', status: 'open' },
    { id: 'R5', reporter_user_id: 'u2', target_type: 'listing', target_id: 'L9', status: 'open' },
    { id: 'R6', reporter_user_id: 'u1', target_type: 'listing', target_id: 'L1', status: 'open' }, // dupe id
  ];
  const res = await call();
  assertEquals(res.status, 200);
  assertEquals(res.body.listing_ids.sort(), ['L1', 'L2']);
});

Deno.test('myHiddenListings: requires sign-in', async () => {
  reset();
  state.user = null;
  const res = await call();
  assertEquals(res.status, 401);
});
