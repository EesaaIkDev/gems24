import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Camera, Loader2, User } from "@/components/icons/IconMap";
import { detectCountry } from "@/lib/locale";
import { toPhotoFile } from "@/lib/photoFile";
import { countWords, limitWords } from "@/lib/words";
import CountrySelect from "./CountrySelect";
import BusinessFields, { businessForm } from "./BusinessFields";
import { businessDetails } from "./ProfileWizard";

const SPECIALTY_WORD_LIMIT = 20;
const BIO_WORD_LIMIT = 70;

export default function TraderForm({ initial = {}, onSave, saving, submitLabel = "Save profile" }) {
  const business = initial.account_type === "trader" && initial.trader_kind === "business";
  const [form, setForm] = useState({
    ...businessForm(initial),
    full_name: initial.full_name || "",
    business_name: initial.business_name || "",
    profile_photo: initial.profile_photo || "",
    country: initial.country || detectCountry(),
    city: initial.city || "",
    years_experience: initial.years_experience ?? "",
    bio: initial.bio || "",
    contact_email: initial.contact_email || "",
  });
  const [specialtiesText, setSpecialtiesText] = useState((initial.specialties || []).join(", "));
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const set = (k, v) => setForm({ ...form, [k]: v });

  const uploadPhoto = async (e) => {
    const picked = e.target.files?.[0];
    e.target.value = "";
    const file = picked && toPhotoFile(picked);
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    set("profile_photo", file_url);
    setUploading(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.full_name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (business && form.legal_business_name.trim().length < 2) {
      setError("Please enter your registered business name.");
      return;
    }
    // Check if contact email is already in use by another trader
    if (form.contact_email?.trim()) {
      try {
        const existing = await base44.entities.Trader.filter({ contact_email: form.contact_email.trim() });
        const currentTrader = existing.find(t => t.id !== initial.id);
        if (currentTrader) {
          setError("This contact email is already being used by another user. Please use a different email.");
          return;
        }
      } catch (err) {
        // Continue if check fails
      }
    }
    setError("");
    const { legal_business_name, business_type, registration_number, year_founded, team_size, website, contact_role, ...personal } = form;
    onSave({
      ...personal,
      ...(business
        ? businessDetails({ legal_business_name, business_name: form.business_name, business_type, registration_number, year_founded: String(year_founded ?? ""), team_size, website, contact_role })
        : {}),
      specialties: specialtiesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      years_experience: form.years_experience === "" ? undefined : Number(form.years_experience),
    });
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 rounded-xl overflow-hidden bg-secondary flex items-center justify-center">
          {form.profile_photo ? (
            <Image src={form.profile_photo} alt="Profile" className="w-full h-full" />
          ) : (
            <User className="w-7 h-7 text-muted-foreground/50" />
          )}
        </div>
        <label className="inline-flex items-center gap-2 rounded-xl border border-border px-4 h-11 text-sm font-medium cursor-pointer hover:border-primary/50">
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
          {form.profile_photo ? "Change photo" : "Upload photo"}
          <input type="file" accept="image/*" className="hidden" onChange={uploadPhoto} disabled={uploading} />
        </label>
      </div>

      {business && <BusinessFields form={form} set={set} />}

      <div className="space-y-1.5">
        <Label>{business ? "Contact person (your full name)" : "Full name"}</Label>
        <Input value={form.full_name} onChange={(e) => set("full_name", e.target.value)} className="h-11" />
      </div>

      {!business && (
        <div className="space-y-1.5">
          <Label>Business name (optional)</Label>
          <Input value={form.business_name} onChange={(e) => set("business_name", e.target.value)} className="h-11" />
        </div>
      )}

      <div className="field-row">
        <div className="space-y-1.5">
          <Label>Country</Label>
          <CountrySelect value={form.country} onChange={(v) => set("country", v)} />
        </div>
        <div className="space-y-1.5">
          <Label>City</Label>
          <Input value={form.city} onChange={(e) => set("city", e.target.value)} className="h-11" />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>How long have you been in this industry?</Label>
        <Input
          type="number"
          placeholder="Years, e.g. 8"
          value={form.years_experience}
          onChange={(e) => set("years_experience", e.target.value)}
          className="h-11"
        />
      </div>

      <div className="space-y-1.5">
        <Label>What do you specialise in?</Label>
        <Textarea
          rows={2}
          placeholder="e.g. Ceylon blue sapphires, unheated padparadscha, rough spinel"
          value={specialtiesText}
          onChange={(e) => setSpecialtiesText(limitWords(e.target.value, SPECIALTY_WORD_LIMIT))}
        />
        <p className="text-xs text-muted-foreground">
          Separate with commas · {countWords(specialtiesText)}/{SPECIALTY_WORD_LIMIT} words
        </p>
      </div>

      <div className="space-y-1.5">
        <Label>Short bio</Label>
        <Textarea
          rows={4}
          value={form.bio}
          onChange={(e) => set("bio", limitWords(e.target.value, BIO_WORD_LIMIT))}
        />
        <p className="text-xs text-muted-foreground">
          {countWords(form.bio)}/{BIO_WORD_LIMIT} words
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Contact email</Label>
          <Input value={form.contact_email} onChange={(e) => set("contact_email", e.target.value)} className="h-11" />
        </div>
      </div>
      <p className="text-xs text-muted-foreground -mt-2">
        Contact details are only shown to traders you've accepted a connection with.
      </p>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={saving} className="w-full h-12 text-base font-semibold">
        {saving ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}