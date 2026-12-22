// Account deletion must remove the trader AND every listing, so no stone can
// stay visible to other users after the profile is gone.
import { assert, assertEquals } from 'jsr:@std/assert@1';
import { db, reset, state } from './mock.ts';
import deleteAccount from '../../base44/functions/deleteAccount/entry.ts';

const ME = { id: 'u1', email: 'me@x.com', role: 'user' };
const OTHER = { id: 'u2', email: 'other@x.com', role: 'user' };

const call = async (body: unknown) => {
  const res = await deleteAccount(
    new Request('http://x', { method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json' } })
  );
  return { status: res.status, body: await res.json() };
};

const seed = () => {
  reset();
  state.user = ME;
  db.Trader = [
    { id: 'T', full_name: 'Me', user_email: ME.email, created_by_id: ME.id, account_type: 'trader' },
    { id: 'O', full_name: 'Other', user_email: OTHER.email, created_by_id: OTHER.id, account_type: 'trader' },
  ];
  db.Listing = [
    { id: 'L1', trader_id: 'T', gemstone_type: 'sapphire' },
    { id: 'L2', trader_id: 'T', gemstone_type: 'ruby' },
    { id: 'L3', trader_id: 'O', gemstone_type: 'emerald' },
  ];
  db.Connection = [
    { id: 'C1', requester_id: 'T', recipient_id: 'O', status: 'accepted' },
    { id: 'C2', requester_id: 'O', recipient_id: 'T', status: 'pending' },
  ];
  db.Conversation = [{ id: 'V1', participant_a_id: 'O', participant_b_id: 'T' }];
  db.Message = [
    { id: 'M1', conversation_id: 'V1', sender_id: 'O', text: 'hi' },
    { id: 'M2', conversation_id: 'V1', sender_id: 'T', text: 'hello' },
  ];
  db.Verification = [{ id: 'VF1', trader_id: 'T', status: 'approved' }];
};

Deno.test('deleteAccount: removes trader, listings and social graph; leaves others intact', async () => {
  seed();
  const res = await call({ confirm: 'DELETE' });
  assertEquals(res.status, 200);
  assertEquals(res.body.ok, true);

  assertEquals(db.Trader.map((t) => t.id), ['O']);
  // No listing of the deleted trader can remain visible to anyone.
  assertEquals(db.Listing.map((l) => l.id), ['L3']);
  assertEquals(db.Conversation.length, 0);
  assertEquals(db.Message.length, 0);
  assertEquals(db.Connection.length, 0);
  assertEquals(db.Verification.length, 0);
});

Deno.test('deleteAccount: requires the DELETE confirmation', async () => {
  seed();
  const res = await call({ confirm: 'yes' });
  assertEquals(res.status, 400);
  assertEquals(db.Trader.length, 2);
  assertEquals(db.Listing.length, 3);
});

Deno.test('deleteAccount: rejects signed-out callers', async () => {
  seed();
  state.user = null;
  const res = await call({ confirm: 'DELETE' });
  assertEquals(res.status, 401);
  assertEquals(db.Trader.length, 2);
});
