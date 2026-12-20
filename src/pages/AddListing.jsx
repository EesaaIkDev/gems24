import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Textarea } from "@/components/ui/textarea";
import { FileText, ChevronRight } from "@/components/icons/IconMap";
import { GlassSelect } from "@/components/liquid-glass/glass-select";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassActionButton } from "@/components/liquid-glass/glass-action-button";
import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionList,
  GlassAccordionTrigger,
} from "@/components/liquid-glass/glass-accordion";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import PhotoStudio from "@/components/listings/PhotoStudio";
import ListingStepHeader from "@/components/listings/ListingStepHeader";
import ListingPreview from "@/components/listings/ListingPreview";
import FieldLabelled from "@/components/listings/FieldLabelled";
import CertificateSection from "@/components/listings/CertificateSection";
import Spinner from "@/components/common/Spinner";
import SignInPrompt from "@/components/common/SignInPrompt";
import useCurrentTrader from "@/hooks/useCurrentTrader";
import useGlassLite from "@/hooks/useGlassLite";
import usePopularDefaults from "@/hooks/usePopularDefaults";
import useMediaItems from "@/hooks/useMediaItems";
import useKeyboardFieldScroll from "@/hooks/useKeyboardFieldScroll";
import { markResumeListing } from "@/lib/resumeListing";
import { openAuthGate } from "@/lib/authGate";
import { GEM_TYPES, TREATMENTS, cap, isBusiness } from "@/lib/gems";
import { effectiveLimit } from "@/lib/referral";
import { heldLevel, isVerified } from "@/lib/verification";
import { createRecordConfirmed } from "@/lib/offlineSync";
import { haptic } from "@/lib/despia";
import { photoFileError, uploadPhotoFile } from "@/lib/photoFile";
import { certFileError, certsPayload, uploadCertificateFile, LABORATORIES } from "@/lib/certificates";
import { readListingDraft, saveListingDraft, clearListingDraft } from "@/lib/listingDraft";
import { getListingPrefs, recordListingPrefs } from "@/lib/listingPrefs";

const EMPTY = {
  gemstone_type: "sapphire",
  weight_carats: "",
  color: "",
  treatment: "heated",
  origin: "",
  description: "",
  status: "available",
};

const STAGE_NAMES = ["Photography", "Details", "Review"];

const EMERALD = ["#005C3B", "#00A86B", "#5AD9A0", "#D6F5E5"];

const typeOptions = GEM_TYPES.map((g) => ({ value: g, label: cap(g) }));
const treatmentOptions = TREATMENTS.map((t) => ({ value: t, label: cap(t) }));
const statusOptions = [
  { value: "available", label: "Available" },
  { value: "reserved", label: "Reserved" },
];

const weightValid = (v) => parseFloat(v) > 0;

const newPublishKey = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `p-${Date.now()}-${Math.random().toString(36).slice(2)}`;

// Guests can't upload yet: the file waits on the device until they sign in.
const holdUpload = () => new Promise(() => {});

function draftHasContent(d) {
  if (!d) return false;
  if ((d.photoItems || []).length || (d.certItems || []).length) return true;
  // Only what the trader typed counts — preset choices (type, treatment, status)
  // are filled in automatically and aren't worth resuming.
  const f = d.form || {};
  return ["weight_carats", "color", "origin", "description"].some((k) => String(f[k] ?? "").trim() !== "");
}

export default function AddListing() {
  const navigate = useNavigate();
  const { user, trader, loading, synced } = useCurrentTrader();
  const popular = usePopularDefaults();
  // Guests can build a whole listing; files stay on this device (in the draft)
  // and upload once they've signed in and come back.
  const isGuest = !loading && !user;
  const draftUid = user?.id || "anon";

  const photos = useMediaItems({ validate: photoFileError, upload: isGuest ? holdUpload : uploadPhotoFile });
  const certs = useMediaItems({ validate: certFileError, upload: isGuest ? holdUpload : uploadCertificateFile });

  const [stage, setStage] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [publishStatus, setPublishStatus] = useState("idle"); // idle|pending|success|error
  const [publishKey, setPublishKey] = useState(null);
  const [publishError, setPublishError] = useState("");
  const [activeCount, setActiveCount] = useState(null);
  const saving = publishStatus === "pending" || publishStatus === "success";

  // Draft lifecycle: check once, then autosave.
  const [draftChecked, setDraftChecked] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const [isFresh, setIsFresh] = useState(false);
  const [pendingDraft, setPendingDraft] = useState(null);
  const [draftPrompt, setDraftPrompt] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [draftStatus, setDraftStatus] = useState("idle"); // idle|saving|saved|error
  const [prefs, setPrefs] = useState({ origins: [], labs: [] });
  const publishingRef = useRef(false);
  const publishDestination = useRef(null);
  const prevUserId = useRef(undefined);
  const { keyboardInset, actionBarRef, onFocusCapture } = useKeyboardFieldScroll();
  const glassLite = useGlassLite();
  const fieldGlass = glassLite ? { blur: 0.8, tint: 0.5 } : { blur: 1.5, tint: 0.62 };

  useEffect(() => {
    if (user?.id) setPrefs(getListingPrefs(user.id));
  }, [user?.id]);

  // Account switched mid-session: never carry one trader's draft, uploads or
  // form state into another account's session.
  useEffect(() => {
    if (prevUserId.current && prevUserId.current !== user?.id) {
      photos.clearAll();
      certs.clearAll();
      setForm(EMPTY);
      setStage(0);
      setPublishStatus("idle");
      setPublishKey(null);
      setPublishError("");
      setPendingDraft(null);
      setDraftPrompt(false);
      setLeaveOpen(false);
      setDraftChecked(false);
      setDraftReady(false);
      setIsFresh(false);
      setPrefs({ origins: [], labs: [] });
    }
    prevUserId.current = user?.id;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  /* ------------------------------ draft restore ----------------------------- */
  useEffect(() => {
    if (loading || draftChecked) return;
    setDraftChecked(true);
    (async () => {
      let d = await readListingDraft(draftUid);
      // A listing started as a guest moves into the new account.
      if (user?.id && !draftHasContent(d)) {
        const guestDraft = await readListingDraft("anon");
        if (draftHasContent(guestDraft)) {
          d = guestDraft;
          clearListingDraft("anon");
        }
      }
      return d;
    })().then((d) => {
      if (draftHasContent(d)) {
        setPendingDraft(d);
        setDraftPrompt(true);
      } else {
        setIsFresh(true);
        setDraftReady(true);
      }
    });
  }, [loading, draftUid, draftChecked]);

  const applyDraft = () => {
    const d = pendingDraft;
    setPendingDraft(null);
    setDraftPrompt(false);
    if (d) {
      setForm({ ...EMPTY, ...(d.form || {}) });
      setPublishKey(d.publishKey || null);
      setPublishStatus("idle");
      setStage(Math.min(Math.max(d.stage || 0, 0), 2));
      photos.restore(d.photoItems);
      certs.restore(d.certItems);
    }
    setDraftReady(true);
  };

  const startFresh = () => {
    setPendingDraft(null);
    setDraftPrompt(false);
    setPublishKey(null);
    setPublishStatus("idle");
    clearListingDraft(draftUid);
    setIsFresh(true);
    setDraftReady(true);
  };

  /* -------------------------------- autosave -------------------------------- */
  useEffect(() => {
    if (!draftReady) return;
    const photoSnap = photos.snapshot();
    const certSnap = certs.snapshot();
    setDraftStatus("saving");
    const t = setTimeout(() => {
      saveListingDraft(draftUid, {
        stage,
        form,
        publishKey,
        photoItems: photoSnap,
        certItems: certSnap,
      }).then((ok) => setDraftStatus(ok ? "saved" : "error"));
    }, 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftReady, draftUid, stage, form, publishKey, photos.snapshot, certs.snapshot]);

  // Flush the draft when the page hides or unloads.
  useEffect(() => {
    if (!draftReady) return;
    const flush = () => {
      saveListingDraft(draftUid, {
        stage,
        form,
        publishKey,
        photoItems: photos.snapshot(),
        certItems: certs.snapshot(),
      });
    };
    const onVis = () => document.visibilityState === "hidden" && flush();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", flush);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftReady, draftUid, stage, form, publishKey, photos.snapshot, certs.snapshot]);

  /* --------------------------- smart defaults ------------------------------- */
  // Only for brand-new listings — never overwrite a resumed draft.
  useEffect(() => {
    if (!popular || !isFresh) return;
    setForm((f) => ({ ...f, gemstone_type: popular.gemstone_type, treatment: popular.treatment }));
  }, [popular, isFresh]);

  useEffect(() => {
    if (!trader?.id) return;
    base44.entities.Listing.filter({ trader_id: trader.id }).then((rows) =>
      setActiveCount(rows.filter((l) => l.status !== "sold").length)
    );
  }, [trader?.id]);

  /* --------------------------------- derived -------------------------------- */
  // Local preview until uploaded, so guests see their cover photo too.
  const coverUrl = photos.items.find((it) => !it.meta?.transient && it.preview)?.preview || null;
  const readyCerts = certs.ready;
  const failedCerts = certs.errored;
  const failedPhotos = photos.errored;
  const hasContent =
    photos.count > 0 ||
    certs.count > 0 ||
    Object.keys(EMPTY).some((k) => form[k] !== EMPTY[k]);

  const requirements = [
    { key: "photo", label: "Photo", done: photos.ready.length > 0 },
    { key: "type", label: "Type", done: !!form.gemstone_type },
    { key: "weight", label: "Weight", done: weightValid(form.weight_carats) },
    { key: "treatment", label: "Treatment", done: !!form.treatment },
  ];
  const doneCount = requirements.filter((r) => r.done).length;
  const progress = Math.round((doneCount / requirements.length) * 100);

  const canLeaveStage0 = photos.count > 0;
  const canLeaveStage1 = weightValid(form.weight_carats) && !!form.treatment;

  /* --------------------------------- actions -------------------------------- */
  const requestLeave = () => {
    if (hasContent) setLeaveOpen(true);
    else navigate(-1);
  };

  const scrollTop = () => document.getElementById("app-scroll")?.scrollTo({ top: 0 });

  const resetPublishUi = () => {
    setPublishStatus("idle");
    setPublishError("");
  };

  const fail = (message, targetStage) => {
    setPublishError(message);
    setPublishStatus("error");
    haptic("warning");
    if (targetStage != null) setStage(targetStage);
    throw new Error(message);
  };

  const next = () => {
    haptic("light");
    setStage((s) => Math.min(s + 1, 2));
    resetPublishUi();
    scrollTop();
  };

  const back = () => {
    if (stage > 0) {
      haptic("light");
      setStage((s) => s - 1);
      resetPublishUi();
      scrollTop();
      return;
    }
    requestLeave();
  };

  const publish = async () => {
    // Synchronous ref guard: two taps in the same frame can't both pass. A stray
    // call must fail the action, never resolve as a false success.
    if (saving || publishingRef.current) throw new Error("Publish already in progress");
    if (photos.hasPending || certs.hasPending) {
      fail("Some uploads are still finishing — give them a moment.");
    }
    // Failed uploads are never silently dropped: the trader must retry or
    // remove each one before the listing can go out.
    if (photos.errored.length) {
      fail(
        `${photos.errored.length} photo${photos.errored.length === 1 ? "" : "s"} failed to upload. Retry or remove ${photos.errored.length === 1 ? "it" : "them"} before publishing.`,
        0
      );
    }
    if (certs.errored.length) {
      fail("A certificate failed to upload. Retry it or remove it before publishing.", 1);
    }
    const photoUrls = photos.ready.map((it) => it.url);
    if (!photoUrls.length) {
      fail("Add at least one photo before publishing.", 0);
    }
    if (!weightValid(form.weight_carats) || !form.treatment) {
      fail("Complete the required stone details before publishing.", 1);
    }

    publishingRef.current = true;
    setPublishStatus("pending");
    setPublishError("");
    try {
      const certificates = certsPayload(readyCerts);
      const aiHit = photos.items.find((it) => !it.meta?.transient && it.meta?.ai_flag);
      const key = publishKey || newPublishKey();
      if (!publishKey) setPublishKey(key);
      const listing = await createRecordConfirmed(
        "Listing",
        {
          ...form,
          publish_key: key,
          weight_carats: Number(form.weight_carats),
          photos: photoUrls,
          certificates,
          metadata_ai_flagged: !!aiHit,
          metadata_ai_reason: aiHit?.meta?.ai_reason || "",
          trader_id: trader.id,
          trader_name:
            (isBusiness(trader) && (trader.business_name || trader.legal_business_name)) ||
            trader.full_name,
          trader_country: trader.country || "",
          trader_tier: trader.subscription_tier || "none",
          trader_verified: isVerified(trader),
          trader_verified_level: heldLevel(trader),
        },
        { idempotencyKey: key }
      );
      // Stop autosave first so a pending save can't bring the draft back.
      setDraftReady(false);
      await clearListingDraft(draftUid);
      recordListingPrefs(user.id, {
        origin: form.origin,
        labs: certificates.map((c) => c.lab).filter((l) => l && l !== "Other"),
      });
      setPublishStatus("success");
      publishDestination.current = String(listing.id).startsWith("local-") ? "/profile" : `/listing/${listing.id}`;
      haptic("success");
      return { listing, destination: publishDestination.current };
    } catch (e) {
      // Draft is untouched — the trader can fix and retry with the same key.
      publishingRef.current = false;
      setPublishStatus("error");
      setPublishError(e?.message || "Couldn't publish — your draft is saved, try again.");
      haptic("error");
      throw e;
    }
  };

  /* --------------------------------- render --------------------------------- */
  if (loading) return <Spinner />;
  // The tab bar is hidden on this screen, so every prompt needs its own way out.
  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate("/"));
  if (trader?.account_type === "buyer")
    return (
      <SignInPrompt
        onBack={goBack}
        title="Listings are for trader accounts"
        description="Buyer accounts can browse and message traders. Switch to a trader account from your profile to start listing."
        cta="Go to profile"
        to="/profile"
        showLogin={false}
      />
    );

  // Anyone can build a listing; a free slot is only needed to publish it.
  // The cached profile can lag behind a new plan, so wait for the server.
  const limit = effectiveLimit(trader);
  const limitKnown = synced && activeCount !== null;
  const atLimit = limitKnown && activeCount >= limit;

  const saveDraftNow = () =>
    saveListingDraft(draftUid, {
      stage: 2,
      form,
      publishKey,
      photoItems: photos.snapshot(),
      certItems: certs.snapshot(),
    });

  const saveAndUpgrade = async () => {
    haptic("light");
    await saveDraftNow();
    markResumeListing();
    navigate("/subscription");
  };

  // No trader account yet: save the draft, then sign up (or finish the trader
  // profile) and come back here to pick a plan and publish.
  const needsAccount = !trader;

  const draftLabel =
    draftStatus === "saving"
      ? "Saving…"
      : draftStatus === "saved"
      ? "Draft saved"
      : draftStatus === "error"
      ? "Couldn't save"
      : "";

  const nextLabel =
    stage === 0
      ? canLeaveStage0
        ? "Continue"
        : "Add a photo to continue"
      : stage === 1
      ? canLeaveStage1
        ? "Review listing"
        : "Add carat weight to continue"
      : saving
      ? "Publishing…"
      : "Publish listing";

  const nextDisabled =
    (stage === 0 && !canLeaveStage0) ||
    (stage === 1 && !canLeaveStage1) ||
    (stage === 2 && (!limitKnown || photos.hasPending || certs.hasPending || photos.errored.length > 0 || failedCerts.length > 0));

  // Labs this trader has used before float to the top of the picker —
  // suggestions only; the seller still chooses per certificate.
  const recentLabs = (prefs.labs || []).filter((l) => LABORATORIES.includes(l));
  const labOptions = [...recentLabs, ...LABORATORIES.filter((l) => !recentLabs.includes(l))];

  const optionalSummary = [
    form.origin && `Origin: ${form.origin}`,
    form.description && "Description added",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="listing-enter page-x flex min-h-full flex-col" onFocusCapture={onFocusCapture}>
      {/* ------------------------------- header -------------------------------- */}
      <ListingStepHeader stage={stage} onBack={back} onClose={requestLeave} />

      {/* -------------------------------- stages -------------------------------- */}
      <div className="flex-1 pt-4" style={{ paddingBottom: `calc(8rem + ${keyboardInset}px)` }}>
        {stage === 0 && <PhotoStudio media={photos} />}

        {stage === 1 && (
          <div key="details" className="listing-enter glass-strong space-y-4">
            <ListingPreview
              photo={coverUrl}
              form={form}
              certCount={readyCerts.length}
            />

            <GlassSelect
              label="Gemstone type"
              options={typeOptions}
              value={form.gemstone_type}
              onValueChange={(v) => {
                set("gemstone_type", v || EMPTY.gemstone_type);
                haptic("light");
              }}
              className="w-full"
            />

            <div className="field-row">
              <FieldLabelled label="Weight (carats)">
                <GlassInput {...fieldGlass}
                  value={form.weight_carats}
                  onChange={(e) => set("weight_carats", e.target.value)}
                  placeholder="0.00"
                  inputMode="decimal"
                  autoComplete="off"
                  aria-label="Weight in carats"
                  className="w-full"
                />
              </FieldLabelled>
              <FieldLabelled label="Colour">
                <GlassInput {...fieldGlass}
                  value={form.color}
                  onChange={(e) => set("color", e.target.value)}
                  placeholder="Royal blue"
                  autoComplete="off"
                  aria-label="Colour"
                  className="w-full"
                />
              </FieldLabelled>
            </div>

            <div className="field-row">
              <GlassSelect
                label="Treatment"
                options={treatmentOptions}
                value={form.treatment}
                onValueChange={(v) => {
                  set("treatment", v || EMPTY.treatment);
                  haptic("light");
                }}
                className="w-full"
              />
              <GlassSelect
                label="Availability"
                options={statusOptions}
                value={form.status}
                onValueChange={(v) => {
                  set("status", v || "available");
                  haptic("light");
                }}
                className="w-full"
              />
            </div>

            {/* Optional details — collapsed keeps its values */}
            <GlassAccordion variant="tiles" className="w-full">
              <GlassAccordionList aria-label="Optional details" className="w-full">
                <GlassAccordionItem value="optional">
                  <GlassAccordionTrigger className="w-full justify-between">
                    <span className="flex items-baseline gap-2">
                      Additional details
                      <span className="text-[11px] font-normal text-muted-foreground">
                        · {optionalSummary || "Optional"}
                      </span>
                    </span>
                  </GlassAccordionTrigger>
                  <GlassAccordionContent>
                    <div className="space-y-3">
                      <FieldLabelled label="Origin / provenance">
                        <GlassInput {...fieldGlass}
                          value={form.origin}
                          onChange={(e) => set("origin", e.target.value)}
                          placeholder="Ceylon, Sri Lanka"
                          autoComplete="off"
                          aria-label="Origin or provenance"
                          className="w-full"
                        />
                      </FieldLabelled>
                      {prefs.origins?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {prefs.origins.slice(0, 3).map((o) => (
                            <button
                              key={o}
                              type="button"
                              onClick={() => {
                                set("origin", o);
                                haptic("light");
                              }}
                              className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-foreground/75"
                            >
                              {o}
                            </button>
                          ))}
                        </div>
                      )}
                      <FieldLabelled label="Description">
                        <Textarea
                          rows={3}
                          value={form.description}
                          onChange={(e) => set("description", e.target.value)}
                          placeholder="Tell buyers about this stone — colour, clarity, character…"
                          aria-label="Description"
                          className="resize-none rounded-xl"
                        />
                      </FieldLabelled>
                    </div>
                  </GlassAccordionContent>
                </GlassAccordionItem>
              </GlassAccordionList>
            </GlassAccordion>

            <CertificateSection media={certs} labOptions={labOptions} />

            <p className="px-1 text-[11px] leading-relaxed text-muted-foreground">
              Prices are never shown publicly — traders network with you directly.
            </p>
          </div>
        )}

        {stage === 2 && (
          <div key="review" className="listing-enter space-y-4">
            <ListingPreview
              photo={coverUrl}
              form={form}
              certCount={readyCerts.length}
              large
            />

            {failedPhotos.length > 0 && (
              <p className="rounded-xl bg-destructive/10 px-3 py-2 text-[12px] font-medium text-destructive">
                {failedPhotos.length} photo{failedPhotos.length === 1 ? "" : "s"} failed to upload —
                retry or remove {failedPhotos.length === 1 ? "it" : "them"} before publishing.
              </p>
            )}

            {readyCerts.length > 0 && (
              <div className="rounded-2xl border border-border bg-card p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  <FileText className="h-3.5 w-3.5" /> Certificates attached ({readyCerts.length})
                </p>
                <ul className="mt-2 space-y-1.5">
                  {readyCerts.map((it) => (
                    <li key={it.id} className="truncate text-[13px] text-foreground/85">
                      {it.name}
                      {it.meta?.lab ? ` · ${it.meta.lab === "Other" ? it.meta.lab_name || "Other" : it.meta.lab}` : ""}
                      {it.meta?.report_number ? ` · #${it.meta.report_number}` : ""}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[11px] text-muted-foreground">Seller-provided — not independently verified.</p>
              </div>
            )}

            <div className="flex gap-2">
              <GlassButton className="flex-1" onClick={() => { setStage(0); resetPublishUi(); haptic("light"); scrollTop(); }}>
                Edit photos
              </GlassButton>
              <GlassButton className="flex-1" onClick={() => { setStage(1); resetPublishUi(); haptic("light"); scrollTop(); }}>
                Edit details
              </GlassButton>
            </div>

            <p className="px-1 text-[11px] leading-relaxed text-muted-foreground">
              Make sure everything in this listing is accurate. If your listing is reported for false or misleading
              information, Gems24 will investigate, and if the report is found to be valid, your account may be banned
              without prior notice.
            </p>

          </div>
        )}
      </div>

      {/* --------------------------- bottom action bar --------------------------- */}
      <div
        ref={actionBarRef}
        className="pointer-events-none fixed inset-x-0 z-30 px-4"
        style={{ bottom: `calc(var(--safe-bottom) + 0.75rem + ${keyboardInset}px)` }}
      >
        <div className="pointer-events-auto mx-auto max-w-md">
          {(photos.hasPending || certs.hasPending) && (
            <p className="mb-1.5 text-center text-[11px] font-medium text-muted-foreground">
              {isGuest
                ? "Your files stay on this device and upload once you sign in."
                : "Uploading in the background… you can keep editing."}
            </p>
          )}
          {publishError && (
            <p className="mb-1.5 rounded-xl bg-destructive/10 px-3 py-1.5 text-center text-[12px] font-medium text-destructive">
              {publishError}
            </p>
          )}
          {stage === 2 && needsAccount ? (
            <>
              <p className="mb-1.5 text-center text-[11px] font-medium text-muted-foreground">
                Your listing is saved. Create a trader account and choose a plan to publish it.
              </p>
              <GlassActionButton
                size="lg"
                material="tinted"
                className="w-full bg-[#00a86b] text-white hover:bg-[#00935e]"
                pendingLabel="Saving draft"
                successLabel="Draft saved"
                errorLabel="Couldn't save — try again"
                onAction={async () => {
                  haptic("light");
                  await saveDraftNow();
                }}
                disabled={photos.errored.length > 0 || failedCerts.length > 0}
                sweep={{
                  from: "center",
                  colors: EMERALD,
                  change: () => {
                    if (!user) openAuthGate({ intent: "add", returnTo: "/add" });
                    else navigate("/onboarding?type=trader&returnTo=%2Fadd");
                  },
                }}
              >
                Create trader account to publish
              </GlassActionButton>
            </>
          ) : stage === 2 && atLimit ? (
            <>
              <p className="mb-1.5 text-center text-[11px] font-medium text-muted-foreground">
                {limit > 0
                  ? `All ${limit} of your listing slots are in use — upgrade to publish this one.`
                  : "Choose a plan to publish this listing."}
              </p>
              <GlassButton
                material="tinted"
                className="w-full bg-[#00a86b] text-white hover:bg-[#00935e]"
                size="lg"
                onClick={saveAndUpgrade}
                disabled={photos.hasPending || certs.hasPending || photos.errored.length > 0 || failedCerts.length > 0}
              >
                Save draft & upgrade
                <ChevronRight className="h-4 w-4" />
              </GlassButton>
            </>
          ) : stage === 2 ? (
            <GlassActionButton
              size="lg"
              material="tinted"
              className="w-full bg-[#00a86b] text-white hover:bg-[#00935e]"
              pendingLabel="Publishing"
              successLabel="Published"
              errorLabel="Couldn't publish — try again"
              onAction={publish}
              onPointerDown={() => {
                if (!nextDisabled) haptic("light");
              }}
              disabled={nextDisabled}
              sweep={{
                from: "center",
                colors: EMERALD,
                change: () => {
                  if (publishDestination.current) navigate(publishDestination.current, { replace: true });
                },
              }}
            >
              Publish listing
            </GlassActionButton>
          ) : (
            <GlassButton
              // Remount per label: the letter-by-letter label swap left the new text invisible.
              key={nextLabel}
              material="tinted" className="w-full bg-[#00a86b] text-white hover:bg-[#00935e]"
              size="lg"
              onClick={next}
              disabled={nextDisabled}
            >
              {nextLabel}
              <ChevronRight className="h-4 w-4" />
            </GlassButton>
          )}
        </div>
      </div>

      {/* ------------------------------ dialogs --------------------------------- */}
      <GlassDialog open={draftPrompt} onOpenChange={() => {}}>
        <GlassDialogContent tint={0.88} blur={28}>
          <GlassDialogTitle>Resume your draft?</GlassDialogTitle>
          <GlassDialogDescription>
            You have an unfinished listing saved on this device.
          </GlassDialogDescription>
          <GlassDialogFooter stack>
            <GlassButton material="tinted" className="w-full bg-[#00a86b] text-white hover:bg-[#00935e]" onClick={applyDraft}>
              Resume draft
            </GlassButton>
            <GlassButton className="w-full" onClick={startFresh}>
              Start a new listing
            </GlassButton>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>

      <GlassDialog open={leaveOpen} onOpenChange={setLeaveOpen}>
        <GlassDialogContent tint={0.88} blur={28}>
          <GlassDialogTitle>Leave this listing?</GlassDialogTitle>
          <GlassDialogDescription>
            Your progress is saved automatically as a draft on this device.
          </GlassDialogDescription>
          <GlassDialogFooter stack>
            <GlassDialogClose className="w-full">Keep editing</GlassDialogClose>
            <GlassDialogClose variant="solid" className="w-full !bg-[#00a86b] !text-white hover:!bg-[#00935e]" onClick={() => navigate(-1)}>
              Leave — draft saved
            </GlassDialogClose>
            <button
              type="button"
              className="w-full py-2 text-center text-[13px] font-medium text-destructive"
              onClick={() => {
                setLeaveOpen(false);
                clearListingDraft(draftUid);
                navigate(-1);
              }}
            >
              Discard draft and close
            </button>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </div>
  );
}