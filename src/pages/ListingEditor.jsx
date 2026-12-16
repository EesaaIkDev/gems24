import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import PhotoUploader from "@/components/listings/PhotoUploader";
import CertificateSection from "@/components/listings/CertificateSection";
import Spinner from "@/components/common/Spinner";
import SignInPrompt from "@/components/common/SignInPrompt";
import useCurrentTrader from "@/hooks/useCurrentTrader";
import useMediaItems from "@/hooks/useMediaItems";
import { GEM_TYPES, TREATMENTS, cap, isBusiness } from "@/lib/gems";
import { effectiveLimit } from "@/lib/referral";
import { heldLevel, isVerified } from "@/lib/verification";
import { createRecord, updateRecord } from "@/lib/offlineSync";
import { haptic } from "@/lib/despia";
import useOnline from "@/hooks/useOnline";
import {
  LABORATORIES,
  certFileError,
  certsPayload,
  certToMeta,
  uploadCertificateFile,
} from "@/lib/certificates";
import { getListingPrefs, recordListingPrefs } from "@/lib/listingPrefs";

const EMPTY = {
  photos: [],
  gemstone_type: "sapphire",
  weight_carats: "",
  color: "",
  treatment: "",
  origin: "",
  description: "",
  status: "available",
};

export default function ListingEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, trader, loading } = useCurrentTrader();
  const online = useOnline();
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState(false);
  const [prefs, setPrefs] = useState({ origins: [], labs: [] });

  // Certificates use the same upload queue + section as the creation flow.
  const certs = useMediaItems({ validate: certFileError, upload: uploadCertificateFile });

  useEffect(() => {
    if (user?.id) setPrefs(getListingPrefs(user.id));
  }, [user?.id]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    if (!id) return;
    base44.entities.Listing.get(id).then((l) => {
      setForm({ ...EMPTY, ...l });
      // Hydrate stored certificates as ready items so owners can view,
      // update metadata, replace or remove them.
      certs.restore(
        (l?.certificates || []).map((c) => ({
          id: c.file_uri,
          name: c.file_name || "certificate",
          type: c.mime_type || "",
          size: c.file_size || 0,
          url: c.file_uri,
          status: "ready",
          meta: certToMeta(c),
        }))
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!trader?.id || id) return;
    base44.entities.Listing.filter({ trader_id: trader.id }).then((rows) => {
      const active = rows.filter((l) => l.status !== "sold").length;
      setBlocked(active >= effectiveLimit(trader));
    });
  }, [trader?.id, trader?.subscription_tier, trader?.pending_tier, id]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.weight_carats || !form.treatment || !form.gemstone_type) {
      setError("Gemstone type, weight and treatment are required.");
      haptic("error");
      return;
    }
    if (certs.hasPending) {
      setError("Certificates are still uploading — give them a moment.");
      haptic("warning");
      return;
    }
    if (certs.errored.length) {
      setError("A certificate failed to upload. Retry it or remove it before saving.");
      haptic("warning");
      return;
    }
    haptic("heavy");
    setError("");
    setSaving(true);
    const certificates = certsPayload(certs.ready);
    const payload = {
      photos: form.photos,
      // Ready certificate items → stored metadata; removed items are dropped,
      // untouched ones are preserved exactly.
      certificates,
      gemstone_type: form.gemstone_type,
      weight_carats: Number(form.weight_carats),
      color: form.color,
      treatment: form.treatment,
      origin: form.origin,
      description: form.description,
      status: form.status,
      trader_id: trader.id,
      trader_name: (isBusiness(trader) && (trader.business_name || trader.legal_business_name)) || trader.full_name,
      trader_country: trader.country || "",
      trader_tier: trader.subscription_tier || "none",
      trader_verified: isVerified(trader),
      trader_verified_level: heldLevel(trader),
    };
    // Optimistic write — queued in the outbox when the network is unavailable.
    if (id) await updateRecord("Listing", id, payload);
    else await createRecord("Listing", payload);
    recordListingPrefs(user.id, {
      origin: form.origin,
      labs: certificates.map((c) => c.lab).filter((l) => l && l !== "Other"),
    });
    haptic("success");
    navigate("/profile", { replace: true });
  };

  // Labs this trader has used before float to the top of the picker.
  const recentLabs = (prefs.labs || []).filter((l) => LABORATORIES.includes(l));
  const labOptions = [...recentLabs, ...LABORATORIES.filter((l) => !recentLabs.includes(l))];

  if (loading) return <Spinner />;
  if (!user) return <SignInPrompt title="Log in to create a listing" />;
  if (!trader) return <SignInPrompt title="Create your trader profile first" cta="Get started" to="/onboarding" />;
  if (blocked)
    return (
      <SignInPrompt
        title="Upgrade to add more listings"
        description="You've reached the active listing limit for your current plan."
        cta="View plans"
        to="/subscription"
      />
    );

  return (
    <div className="px-4 pt-4 pb-10 max-w-lg mx-auto">
      <Link to="/profile" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeft className="w-4 h-4" /> My listings
      </Link>
      <h1 className="mt-4 text-[26px] font-bold leading-tight">{id ? "Edit listing" : "New listing"}</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">Prices are never shown publicly — buyers enquire instead.</p>

      <form onSubmit={submit} className="mt-6 space-y-5">
        <div className="space-y-2">
          <Label>Photos</Label>
          <PhotoUploader photos={form.photos} onChange={(p) => set("photos", p)} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Gemstone type</Label>
            <Select value={form.gemstone_type} onValueChange={(v) => set("gemstone_type", v)}>
              <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
              <SelectContent>
                {GEM_TYPES.map((g) => (
                  <SelectItem key={g} value={g}>{cap(g)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Weight (carats)</Label>
            <Input
              type="number"
              step="0.01"
              value={form.weight_carats}
              onChange={(e) => set("weight_carats", e.target.value)}
              className="h-11"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Colour</Label>
            <Input value={form.color} onChange={(e) => set("color", e.target.value)} className="h-11" placeholder="Royal blue" />
          </div>
          <div className="space-y-1.5">
            <Label>Treatment</Label>
            <Select value={form.treatment} onValueChange={(v) => set("treatment", v)}>
              <SelectTrigger className="h-11"><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                {TREATMENTS.map((t) => (
                  <SelectItem key={t} value={t}>{cap(t)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Origin / provenance (optional)</Label>
          <Input value={form.origin} onChange={(e) => set("origin", e.target.value)} className="h-11" placeholder="Ceylon, Sri Lanka" />
        </div>

        <div className="space-y-1.5">
          <Label>Description</Label>
          <Textarea rows={4} value={form.description} onChange={(e) => set("description", e.target.value)} />
        </div>

        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select value={form.status} onValueChange={(v) => set("status", v)}>
            <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="reserved">Reserved</SelectItem>
              <SelectItem value="sold">Sold</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Enter inside certificate fields must not submit the whole form. */}
        <div
          onKeyDown={(e) => {
            if (e.key === "Enter" && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) e.preventDefault();
          }}
        >
          {/* No listingId: newly added certificates are not on the listing
              yet — the viewer falls back to the owner's authenticated path. */}
          <CertificateSection media={certs} labOptions={labOptions} />
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <Button type="submit" disabled={saving} className="w-full h-12 text-base font-semibold">
          {saving ? "Saving…" : id ? "Save changes" : "Publish listing"}
        </Button>
      </form>
    </div>
  );
}