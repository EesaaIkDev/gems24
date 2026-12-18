import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import BottomSheet from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2 } from "lucide-react";
import { haptic } from "@/lib/despia";

const REASONS = [
  ["scam", "Scam or fraud"],
  ["fake_listing", "Fake or misleading"],
  ["offensive", "Offensive content"],
  ["harassment", "Harassment or abuse"],
  ["spam", "Spam"],
  ["other", "Something else"],
];

/** Report a listing or a profile to the Gems24 team. */
export default function ReportSheet({ open, onOpenChange, targetType, targetId }) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const noun = targetType === "listing" ? "listing" : "profile";

  const close = (o) => {
    onOpenChange(o);
    if (!o) {
      setReason("");
      setDetails("");
      setStatus("idle");
      setError("");
    }
  };

  const send = async () => {
    setError("");
    setStatus("sending");
    try {
      await base44.functions.invoke("reportContent", { target_type: targetType, target_id: targetId, reason, details });
      haptic("success");
      setStatus("sent");
    } catch (e) {
      setError(e?.response?.data?.error || "Couldn't send your report. Please try again.");
      setStatus("idle");
    }
  };

  return (
    <BottomSheet open={open} onOpenChange={close} title={`Report ${noun}`}>
      {status === "sent" ? (
        <div className="py-10 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-primary" />
          <p className="mt-3 font-heading text-lg font-semibold">Thanks for reporting</p>
          <p className="mt-1 text-sm text-muted-foreground">Our team will review this {noun} shortly.</p>
          <Button className="mt-6 w-full" onClick={() => close(false)}>Done</Button>
        </div>
      ) : (
        <div className="mx-auto max-w-md space-y-4">
          <p className="text-sm font-medium">Why are you reporting this {noun}?</p>
          <div className="flex flex-wrap gap-2">
            {REASONS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setReason(key)}
                className={`rounded-full border px-3 py-1.5 text-[13px] font-medium ${
                  reason === key ? "border-primary bg-accent text-accent-foreground" : "border-border text-foreground/80"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <Textarea
            rows={4}
            maxLength={2000}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Add any details that help us (optional)"
            className="resize-none rounded-xl"
          />
          {error && <p className="rounded-xl bg-destructive/10 px-3 py-2 text-[13px] text-destructive">{error}</p>}
          <Button variant="destructive" className="w-full" onClick={send} disabled={!reason || status !== "idle"}>
            {status === "sending" ? "Sending…" : "Send report"}
          </Button>
        </div>
      )}
    </BottomSheet>
  );
}