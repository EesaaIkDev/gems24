import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import BottomSheet from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { haptic } from "@/lib/despia";
import useKeyboardFieldScroll from "@/hooks/useKeyboardFieldScroll";
import { hideListing } from "@/lib/hiddenListings";
import ReportSent from "./ReportSent";

const REASONS = [
  ["scam", "Scam or fraud"],
  ["fake_listing", "Fake or misleading info"],
  ["offensive", "Offensive content"],
  ["harassment", "Harassment or abuse"],
  ["spam", "Spam"],
  ["other", "Something else"],
];
const MIN = 20;
const today = () => new Date().toISOString().slice(0, 10);

/** Report a listing or an account (trader or buyer) to the Gems24 team. Signed-in users only. */
export default function ReportSheet({ open, onOpenChange, targetType, targetId }) {
  const { actionBarRef, onFocusCapture } = useKeyboardFieldScroll();
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [replyTo, setReplyTo] = useState("");
  const noun = targetType === "listing" ? "listing" : "account";

  const close = (o) => {
    onOpenChange(o);
    if (!o) {
      setReason(""); setDetails(""); setDate(""); setStatus("idle"); setError(""); setReplyTo("");
    }
  };

  const send = async () => {
    setError("");
    setStatus("sending");
    try {
      const res = await base44.functions.invoke("reportContent", {
        target_type: targetType, target_id: targetId, reason, details, occurred_on: date,
      });
      setReplyTo(res.data?.reply_to || "");
      haptic("success");
      // A reported listing stops appearing for the reporter right away.
      if (targetType === "listing") hideListing(String(targetId));
      setStatus("sent");
    } catch (e) {
      setError(e?.response?.data?.error || "Couldn't send your report. Please try again.");
      setStatus("idle");
    }
  };

  const tooShort = details.trim().length < MIN;
  return (
    <BottomSheet open={open} onOpenChange={close} title={`Report ${noun}`}>
      {status === "sent" ? (
        <ReportSent replyTo={replyTo} listingHidden={targetType === "listing"} onDone={() => close(false)} />
      ) : (
        <div className="mx-auto max-w-md space-y-4" onFocusCapture={onFocusCapture}>
          <p className="text-sm font-medium">What's the problem with this {noun}?</p>
          <div className="flex flex-wrap gap-2">
            {REASONS.map(([key, label]) => (
              <button key={key} type="button" onClick={() => setReason(key)}
                className={`rounded-full border px-3 py-1.5 text-[13px] font-medium ${
                  reason === key ? "border-primary bg-accent text-accent-foreground" : "border-border text-foreground/80"
                }`}>
                {label}
              </button>
            ))}
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium">What happened?</p>
            <Textarea rows={5} maxLength={3000} value={details} onChange={(e) => setDetails(e.target.value)}
              placeholder="Describe what happened and why you're reporting. Include names, listing details, or anything that helps us investigate."
              className="resize-none rounded-xl" />
            <p className="text-[11px] text-muted-foreground">
              {tooShort ? `At least ${MIN} characters` : `${details.length}/3000`}
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium">When did it happen? <span className="font-normal text-muted-foreground">(optional)</span></p>
            <Input type="date" max={today()} value={date} onChange={(e) => setDate(e.target.value)} className="rounded-xl" />
          </div>
          {error && <p className="rounded-xl bg-destructive/10 px-3 py-2 text-[13px] text-destructive">{error}</p>}
          <div ref={actionBarRef}>
            <Button variant="destructive" className="w-full" onClick={send} disabled={!reason || tooShort || status !== "idle"}>
              {status === "sending" ? "Sending…" : "Submit report"}
            </Button>
          </div>
          <p className="text-center text-[11px] text-muted-foreground">
            Reports are confidential. The person you report isn't told who reported them.
          </p>
        </div>
      )}
    </BottomSheet>
  );
}