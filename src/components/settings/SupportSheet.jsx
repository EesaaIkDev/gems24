import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import BottomSheet from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2 } from "lucide-react";
import { haptic } from "@/lib/despia";

const TOPICS = ["Account", "Subscription & billing", "Listings", "Verification", "Messages", "Something else"];

/** Contact-support form: the message is emailed to the Gems24 support inbox. */
export default function SupportSheet({ open, onOpenChange }) {
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("idle"); // idle|sending|sent
  const [error, setError] = useState("");

  const close = (o) => {
    onOpenChange(o);
    if (!o && status === "sent") {
      setTopic("");
      setMessage("");
      setStatus("idle");
    }
  };

  const send = async () => {
    setError("");
    setStatus("sending");
    try {
      await base44.functions.invoke("contactSupport", { topic, message });
      haptic("success");
      setStatus("sent");
    } catch (e) {
      setError(e?.response?.data?.error || "Couldn't send your message. Please try again.");
      setStatus("idle");
      haptic("error");
    }
  };

  const canSend = topic && message.trim().length >= 10 && status === "idle";

  return (
    <BottomSheet open={open} onOpenChange={close} title="Contact support">
      {status === "sent" ? (
        <div className="py-10 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-primary" />
          <p className="mt-3 font-heading text-lg font-semibold">Message sent</p>
          <p className="mt-1 text-sm text-muted-foreground">We'll reply to your account email as soon as we can.</p>
          <Button className="mt-6 w-full" onClick={() => close(false)}>Done</Button>
        </div>
      ) : (
        <div className="mx-auto max-w-md space-y-4">
          <div>
            <p className="mb-2 text-sm font-medium">What do you need help with?</p>
            <div className="flex flex-wrap gap-2">
              {TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => { setTopic(t); haptic("light"); }}
                  className={`rounded-full border px-3 py-1.5 text-[13px] font-medium ${
                    topic === t ? "border-primary bg-accent text-accent-foreground" : "border-border text-foreground/80"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium">Message</p>
            <Textarea
              rows={6}
              maxLength={3000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe the issue and we'll get back to you by email."
              className="resize-none rounded-xl"
            />
          </div>
          {error && <p className="rounded-xl bg-destructive/10 px-3 py-2 text-[13px] text-destructive">{error}</p>}
          <Button className="w-full" onClick={send} disabled={!canSend}>
            {status === "sending" ? "Sending…" : "Send message"}
          </Button>
        </div>
      )}
    </BottomSheet>
  );
}