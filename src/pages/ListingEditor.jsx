import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft } from "@/components/icons/IconMap";
import { GlassSelect } from "@/components/liquid-glass/glass-select";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionList,
  GlassAccordionTrigger,
} from "@/components/liquid-glass/glass-accordion";
import PhotoStudio from "@/components/listings/PhotoStudio";
import ListingPreview from "@/components/listings/ListingPreview";
import FieldLabelled from "@/components/listings/FieldLabelled";
import CertificateSection from "@/components/listings/CertificateSection";
import DeleteListingButton from "@/components/listings/DeleteListingButton";
import Spinner from "@/components/common/Spinner";
import SignInPrompt from "@/components/common/SignInPrompt";
import LoadError from "@/components/common/LoadError";
import useCurrentTrader from "@/hooks/useCurrentTrader";
import useMediaItems from "@/hooks/useMediaItems";
import useKeyboardFieldScroll from "@/hooks/useKeyboardFieldScroll";
import useGlassLite from "@/hooks/useGlassLite";
import { GEM_TYPES, TREATMENTS, cap, isBusiness } from "@/lib/gems";
import { effectiveLimit } from "@/lib/referral";
import { heldLevel, isVerified } from "@/lib/verification";
import { createRecord, updateRecord } from "@/lib/offlineSync";
import { haptic } from "@/lib/despia";
import { photoFileError, uploadPhotoFile } from "@/lib/photoFile";
import {
  LABORATORIES,
  certFileError,
  certsPayload,
  certToMeta,
  uploadCertificateFile,
} from "@/lib/certificates";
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

const typeOptions = GEM_TYPES.map((g) => ({ value: g, label: cap(g) }));
const treatmentOptions = TREATMENTS.map((t) => ({ value: t, label: cap(t) }));
const statusOptions = [
  { value: "available", label: "Available" },
  { value: "reserved", label: "Reserved" },
  { value: "sold", label: "Sold" },
];

const weightValid = (v) => parseFloat(v) > 0;

export default function ListingEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, trader, loading } = useCurrentTrader();
  const [listing, setListing] = useState(() => (id ? null : {}));
  const [loadError, setLoadError] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState(false);
  const [prefs, setPrefs] = useState({ origins: [], labs: [] });
  const { keyboardInset, actionBarRef, onFocusCapture } = useKeyboardFieldScroll();
  const glassLite = useGlassLite();
  const fieldGlass = glassLite ? { blur: 0.8, tint: 0.5 } : { blur: 1.5, tint: 0.62 };

  const photos = useMediaItems({ validate: photoFileError, upload: uploadPhotoFile });
  const certs = useMediaItems({ validate: certFileError, upload: uploadCertificateFile });

  useEffect(() => {
    if (user?.id) setPrefs(getListingPrefs(user.id));
  }, [user?.id]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    base44.entities.Listing.get(id)
      .then((l) => {
        if (cancelled) return;
        if (!l) {
          setLoadError(true);
          return;
        }
        setListing(l);
        setForm({ ...EMPTY, ...l });
        photos.restore(
          (l.photos || []).map((url, i) => ({
            id: `photo-${i}-${url}`,
            name: `Photo ${i + 1}`,
            type: "",
            size: 0,
            url,
            status: "ready",
            meta: { cover: i === 0 },
          }))
        );
        certs.restore(
          (l.certificates || []).map((c) => ({
            id: c.file_uri,
            name: c.file_name || "certificate",
            type: c.mime_type || "",
            size: c.file_size || 0,
            url: c.file_uri,
            status: "ready",
            meta: { ...certToMeta(c), uploaded_at: c.uploaded_at || "" },
          }))
        );
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!trader?.id || id) return;
    base44.entities.Listing.filter({ trader_id: trader.id }).then((rows) => {
      const active = rows.filter((l) => l.status !== "sold").length;
      setBlocked(active >= effectiveLimit(trader));
    });
  }, [trader?.id, trader?.subscription_tier, trader?.pending_tier, id]);

  const coverUrl = photos.ready[0]?.url || null;
  const recentLabs = (prefs.labs || []).filter((l) => LABORATORIES.includes(l));
  const labOptions = [...recentLabs, ...LABORATORIES.filter((l) => !recentLabs.includes(l))];
  const optionalSummary = [
    form.origin && `Origin: ${form.origin}`,
    form.description && "Description added",
  ]
    .filter(Boolean)
    .join(" · ");

  const submit = async () => {
    if (saving) return;
    if (!form.gemstone_type || !weightValid(form.weight_carats) || !form.treatment) {
      setError("Gemstone type, weight and treatment are required.");
      haptic("error");
      return;
    }
    if (photos.hasPending || certs.hasPending) {
      setError("Uploads are still finishing — give them a moment.");
      haptic("warning");
      return;
    }
    if (photos.errored.length) {
      setError("A photo failed to upload. Retry it or remove it before saving.");
      haptic("warning");
      return;
    }
    if (certs.errored.length) {
      setError("A certificate failed to upload. Retry it or remove it before saving.");
      haptic("warning");
      return;
    }
    const photoUrls = photos.ready.map((it) => it.url);
    if (!id && !photoUrls.length) {
      setError("Add at least one photo before publishing.");
      haptic("warning");
      return;
    }

    haptic("heavy");
    setError("");
    setSaving(true);
    try {
      const certificates = certsPayload(certs.ready);
      // AI-metadata flags accumulate: a flag raised at publish stays on the
      // listing, and newly uploaded flagged photos can add to it on edit.
      const aiHit = photos.items.find((it) => !it.meta?.transient && it.meta?.ai_flag);
      const payload = {
        photos: photoUrls,
        certificates,
        metadata_ai_flagged: !!(listing?.metadata_ai_flagged || aiHit),
        metadata_ai_reason: aiHit?.meta?.ai_reason || listing?.metadata_ai_reason || "",
        gemstone_type: form.gemstone_type,
        weight_carats: Number(form.weight_carats),
        color: form.color,
        treatment: form.treatment,
        origin: form.origin,
        description: form.description,
        status: form.status,
        trader_id: trader.id,
        trader_name:
          (isBusiness(trader) && (trader.business_name || trader.legal_business_name)) || trader.full_name,
        trader_country: trader.country || "",
        trader_tier: trader.subscription_tier || "none",
        trader_verified: isVerified(trader),
        trader_verified_level: heldLevel(trader),
      };
      // Editing an existing listing updates in place — it never consumes
      // another slot and never runs the publish celebration.
      if (id) await updateRecord("Listing", id, payload);
      else await createRecord("Listing", payload);
      recordListingPrefs(user.id, {
        origin: form.origin,
        labs: certificates.map((c) => c.lab).filter((l) => l && l !== "Other"),
      });
      haptic("success");
      navigate("/profile", { replace: true });
    } catch (e) {
      setError(e?.message || "Couldn't save — your changes are kept, try again.");
      haptic("error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;
  if (!user) return <SignInPrompt title="Log in to edit listings" />;
  if (!trader) return <SignInPrompt title="Create your trader profile first" cta="Get started" to="/onboarding" />;
  if (id && loadError)
    return <LoadError title="Couldn't load this listing" onRetry={() => window.location.reload()} />;
  if (id && !listing) return <Spinner />;
  const ownerId = /** @type {any} */ (listing)?.trader_id;
  if (ownerId && trader?.id && ownerId !== trader.id)
    return <LoadError title="Only the listing owner can edit this" description="This listing belongs to a different trader account." />;
  if (blocked)
    return (
      <SignInPrompt
        title="Upgrade to add more listings"
        description="You've reached the active listing limit for your current plan."
        cta="View plans"
        to="/subscription"
      />
    );

  const saveDisabled =
    saving || photos.hasPending || certs.hasPending || photos.errored.length > 0 || certs.errored.length > 0;

  return (
    <div
      className="listing-enter -mx-4 flex min-h-full flex-col px-4 sm:-mx-6 sm:px-6"
      onFocusCapture={onFocusCapture}
    >
      <header className="pt-1">
        <div className="flex items-center gap-2">
          <Link
            to="/profile"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-foreground/80 transition-colors hover:bg-secondary"
            aria-label="Back to my listings"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[17px] font-bold leading-tight">{id ? "Edit listing" : "New listing"}</h1>
            <p className="text-[11px] text-muted-foreground">Update the stone, photos and certificates.</p>
          </div>
        </div>
      </header>

      <div className="glass-strong flex-1 space-y-4 pt-4" style={{ paddingBottom: `calc(8rem + ${keyboardInset}px)` }}>
        <ListingPreview photo={coverUrl} form={form} certCount={certs.ready.length} />

        <PhotoStudio media={photos} />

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
            value={form.treatment || undefined}
            onValueChange={(v) => {
              set("treatment", v || "");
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

        {/* Certificate management stays available after publication. */}
        <CertificateSection media={certs} labOptions={labOptions} listingId={id || undefined} />

        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground">
          Prices are never shown publicly — traders network with you directly.
        </p>

        {id && <DeleteListingButton listing={{ ...form, id }} />}
      </div>

      <div
        ref={actionBarRef}
        className="pointer-events-none fixed inset-x-0 z-30 px-4"
        style={{ bottom: `calc(var(--safe-bottom) + 0.75rem + ${keyboardInset}px)` }}
      >
        <div className="pointer-events-auto mx-auto max-w-md">
          {(photos.hasPending || certs.hasPending) && (
            <p className="mb-1.5 text-center text-[11px] font-medium text-muted-foreground">
              Uploading in the background… you can keep editing.
            </p>
          )}
          {error && (
            <p className="mb-1.5 rounded-xl bg-destructive/10 px-3 py-1.5 text-center text-[12px] font-medium text-destructive">
              {error}
            </p>
          )}
          <div className="glass-frost rounded-full p-1.5">
            <GlassButton
              material="tinted"
              className="w-full bg-[#00a86b] text-white hover:bg-[#00935e]"
              size="lg"
              onClick={submit}
              disabled={saveDisabled}
            >
              {saving ? "Saving…" : id ? "Save changes" : "Publish listing"}
            </GlassButton>
          </div>
        </div>
      </div>
    </div>
  );
}