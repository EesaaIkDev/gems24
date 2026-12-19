# AGENTS.md

## Project Context

This is a Base44 app repository. Treat it as user-owned application code, keep changes focused on the user's request, and preserve existing project conventions.

Start with `README.md` for local setup, environment variables, and publish workflow.

## Base44 References

- CLI overview: https://docs.base44.com/developers/references/cli/get-started/overview.md
- Agent skills: https://docs.base44.com/developers/backend/overview/skills.md

If your agent supports Agent Skills, install or update Base44 skills before Base44-specific work:

```bash
npx skills add base44/skills
```

## Key Files

- `src/`: frontend application source.
- `src/api/base44Client.js`: frontend Base44 SDK client.
- `vite.config.js`: Vite config and Base44 Vite plugin setup.
- `.env.local`: local-only environment values; never commit secrets.

## Working Notes

- Use `base44 dev` as the default local development command when you need the local Base44 backend. It can run the backend and frontend together.
- When docs or code mention the frontend being started automatically, that usually means the Base44 project config includes `site.serveCommand`, for example `"serveCommand": "npm run dev"` in `base44/config.jsonc`.
- Use `npm run dev` only for frontend-only work against the hosted Base44 backend.
- Prefer the existing Base44 CLI workflow over adding new npm scripts for Base44-specific tasks.
- Reuse the existing SDK client and Vite plugin patterns before adding new Base44 integration paths.
- Run the relevant checks from `package.json` before finishing code changes.
- Backend function tests run the real `base44/functions/*/entry.ts` handlers against an in-memory SDK mock: `deno test --allow-env --allow-read --config tests/backend/deno.json tests/backend`. Add a case there when changing permissions, the store webhook, listings, chat or connections.
- Listing reads are server-filtered and cursor-paginated through `src/hooks/usePagedListings.js` (`filter(query, { sort, limit, cursor })`). For multi-value filters use `{ field: { $in: [...] } }`, never the bare-array shorthand — verified on the live backend that the shorthand drops results with cursor pages. Marketplace order sorts on the server-stamped `Listing.placement` (grade, then newest).
- Presence writes go through `src/lib/presence.js` (foreground + every 4 min, throttled); keep `ACTIVE_WINDOW_MS` above `HEARTBEAT_MS` and the push-mute window in `pushNewMessage` in step with it.
- Verification runs on Shufti Pro's hosted page (`base44/shared/shufti.ts`). `submitVerification` starts/resumes a request (rate limited, link reused while valid); `shuftiCallback` is the only path that grants a badge and always re-reads the result from Shufti's `/status` endpoint after checking the `Signature` header. Levels: buyer = optional KYC, trader = KYC + AML, Platinum = business (KYB + KYC + AML). AML matches never auto-revoke: first screening → `status: review`, after approval → `Trader.aml_flagged`; admins decide via `reviewVerification` (`/admin/verifications`). Secrets: `SHUFTI_CLIENT_ID`, `SHUFTI_SECRET_KEY`, optional `SHUFTI_ONGOING_AML=1` (production accounts only), `SHUFTI_CALLBACK_URL`, `SHUFTI_REDIRECT_URL`.
- Account kinds: trader accounts are `trader_kind` `individual` (Bronze–Gold; Gold is the top trader plan) or `business` (Platinum only). Enforced by `tierAllowed` in `base44/shared/traders.ts` (store webhook + discount codes); chosen at signup, one-way switch via `upgradeToBusiness`. Business details live on Trader (`legal_business_name`, `business_type`, private `registration_number`, `year_founded`, `team_size`, `website`, `contact_role`); verification level `business` follows the kind. `curatePlatinum` (admin) seeds/removes `is_demo` sample businesses.
- Plans bill every 3 months (store products `gems24_<tier>_yearly`, mapped by `tierFromProduct`). Slots = `MONTHLY_SLOTS[tier]` (Bronze 2, Silver 4, Gold 6, Platinum 10) × the cycle month (30-day months from `Trader.subscription_start_date`, capped at 3; renewals stay at 3), plus referral and loyalty bonuses (`LOYALTY_STEP` per uninterrupted renewal). `effectiveLimit` in `base44/shared/traders.ts` is enforced; `src/lib/referral.js` mirrors it. Expiration, or 2 days past `plan_renews_at` without a renewal, drops to 0.
- Haptics: use `haptic(type)` from `src/lib/despia.js` (no-op outside the Despia app, never throws) — `light` for tabs/filter toggles, `heavy` for primary confirmations, `success` when an action completes, `error` for validation/failed lookups (`useErrorHaptic(error)` fires it whenever an error message appears). External pages in the app must open via `window.open(url, "_blank")` directly in the tap handler (see `src/lib/openExternal.js`).
- Security model: plan, referral, verification and listing-badge fields are server-only (FLS `write: admin`); chats, messages and connections are created only by backend functions and readable only by their participants (stamped user ids); phone/contact email/presence are owner-only and shared with accepted connections via `connectedProfile`.
- Liquid Glass: the kit lives verbatim in `src/components/liquid-glass/` (copied from bilalgursen/liquid-glass, do not edit). Glass is applied through shared primitives — `ui/button` (solid variants), `ui/card` (GlassCard), `ui/tabs` (TabsList), `ui/switch` (kit Switch), frosted CSS on inputs/badges/overlays — plus `data-glass-host` + `<GlassLayer material="tinted" swell={false} />` as first child on custom surfaces (BottomNav, AppHeader, MessageComposer, ListingCard, TraderCard, TierRow, WelcomeActions). Rule: the glass host must not have an opaque background on itself or an ancestor-painted surface covering it, and no `overflow-hidden` on the host (the canvas draws ~10px outside it).
- React is on 19 (required by `@ui-sdk/react`); `.npmrc` has `legacy-peer-deps=true` for `react-day-picker@8`.
- Git: the Base44 editor commits directly to `main`, often rewriting files (it rebuilt the bottom nav into `src/components/navigation/`). Always `git pull origin main` before starting a new task and again before every push; never force-push; resolve conflicts in favour of the editor's newer architecture unless the user says otherwise.
- Listing creation (Phase 2): `/add` is a 3-stage flow in `src/pages/AddListing.jsx` (PhotoStudio → glass form → review). Photos/certs upload in the background via `src/hooks/useMediaItems.js` (local object-URL previews, per-item retry/replace, index 0 = cover). Drafts autosave per-user to IndexedDB via `src/lib/listingDraft.js` (in-flight Files persist as Blobs; ready items persist as URLs only). Certificates are seller-provided lab reports stored as `Listing.certificates[]` (see `base44/entities/Listing.jsonc`) with files in Base44 *private* storage (`UploadPrivateFile` → `file_uri`, not a URL). Viewing always goes through the `certFileUrl` function, which mints a 1 h signed URL only when the file is attached to the given listing or the caller owns it — managed by `src/lib/certificates.js` + `CertificateSection.jsx` (shared by `/add` and `/my-listings/:id/edit`), viewed via `CertificateViewer.jsx` — never labelled verified. Non-sensitive suggestions (recent origins/labs) live in `src/lib/listingPrefs.js`. Bottom nav is hidden on `/add` (route-scoped in AppLayout).
- Publishing (Phase 3): the review-stage CTA is `GemstonePublishButton`, a product wrapper over the kit's `GlassActionButton` (do not fork the animation). Publish uses `createRecordConfirmed` (`src/lib/offlineSync.js`) so success/navigation waits for the outbox create to be accepted; `Listing.publish_key` is the retry/dedupe key kept in the draft. `EmeraldPulse` is a one-shot CSS/SVG rim fired only after confirmation; `src/lib/publishSound.js` is off by default and created inside the press gesture. Keyboard-aware fixed bars use `src/hooks/useKeyboardFieldScroll.js` (visualViewport inset + measured action bar, no hardcoded keyboard height). The published editor (`/my-listings/:id/edit`) reuses PhotoStudio/Glass fields/CertificateSection and updates in place — no slot, no celebration.

## Pre-Submission Checklist

Two Quick App Checks Before You Submit:

1. **User Blocking:** Apple strictly checks under Guideline 1.2 that users can actually **block** another user in chat/profiles (not just report them).
2. **Paywall:** Make sure your subscription paywall clearly displays the **total price per quarter** and working links to `gems24.lk/privacy` and `gems24.lk/terms`.
