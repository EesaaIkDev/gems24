import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { CheckCircle2 } from "@/components/icons/IconMap";
import { haptic } from "@/lib/despia";

const TOPICS = ["Account", "Subscription & billing", "Listings", "Verification", "Messages", "Something else"];

/** Contact-support form: the message is emailed to the Gems24 support inbox. */
export default function SupportForm({ isGuest, contactEmail, onDone, doneLabel = "Done" }) {
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("idle"); // idle|sending|sent
  const [error, setError] = useState("");
  const [website, setWebsite] = useState(""); // honeypot, hidden from people

  const send = async () => {
    setError("");
    setStatus("sending");
    try {
      await base44.functions.invoke("contactSupport", { topic, message, website, ...(isGuest ? { email } : {}) });
      haptic("success");
      setStatus("sent");
    } catch (e) {
      setError(e?.response?.data?.error || "Couldn't send your message. Please try again.");
      setStatus("idle");
      haptic("error");
    }
  };

  const finish = () => {
    setTopic("");
    setMessage("");
    setStatus("idle");
    onDone?.();
  };

  const emailOk = !isGuest || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const canSend = topic && emailOk && message.trim().length >= 10 && status === "idle";
  const replyNote = isGuest
    ? "Be sure to check your emails for the support team's response."
    : `Check ${contactEmail} for the support team's response!`;

  if (status === "sent") {
    return (
      <div className="py-10 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-primary" />
        <p className="mt-3 font-heading text-lg font-semibold">Message sent</p>
        <p className="mt-1 break-words text-sm text-muted-foreground">{replyNote}</p>
        <Button className="mt-6 w-full" onClick={finish}>{doneLabel}</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-4">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
        value={website} onChange={(e) => setWebsite(e.target.value)}
        className="absolute -left-[9999px] h-px w-px opacity-0" />
      {isGuest && (
        <div>
          <p className="mb-2 text-sm font-medium">Your email</p>
          <Input type="email" inputMode="email" autoComplete="email" value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="h-11 rounded-xl" />
        </div>
      )}
      <div>
        <p className="mb-2 text-sm font-medium">What do you need help with?</p>
        <div className="flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <button key={t} type="button" onClick={() => { setTopic(t); haptic("light"); }}
              className={`rounded-full border px-3 py-1.5 text-[13px] font-medium ${
                topic === t ? "border-primary bg-accent text-accent-foreground" : "border-border text-foreground/80"
              }`}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium">Message</p>
        <Textarea rows={6} maxLength={3000} value={message} onChange={(e) => setMessage(e.target.value)}
          placeholder="Describe the issue and we'll get back to you by email." className="resize-none rounded-xl" />
      </div>
      {error && <p className="rounded-xl bg-destructive/10 px-3 py-2 text-[13px] text-destructive">{error}</p>}
      <Button className="w-full" onClick={send} disabled={!canSend}>
        {status === "sending" ? "Sending…" : "Send message"}
      </Button>
    </div>
  );
}