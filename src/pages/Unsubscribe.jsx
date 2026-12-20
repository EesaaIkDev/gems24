import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, AlertCircle, MailX } from "@/components/icons/IconMap";
import { Button } from "@/components/ui/button";
import Spinner from "@/components/common/Spinner";

const isPreview = () =>
  window.self !== window.top || /^preview(-sandbox)?--/.test(window.location.hostname);

export default function Unsubscribe() {
  const [state, setState] = useState("loading"); // loading|done|preview|invalid|error

  const run = async () => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
    if (!token) {
      setState(isPreview() ? "preview" : "invalid");
      return;
    }
    setState("loading");
    const res = await fetch("/api/app-emails/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    }).catch(() => null);
    if (res?.ok) setState("done");
    else if (res?.status === 400) setState("invalid");
    else setState("error");
  };

  useEffect(() => { run(); }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-6 text-center">
        <p className="font-heading text-sm font-semibold text-primary">Gems24</p>
        {state === "loading" && <Spinner className="py-10" />}
        {(state === "done" || state === "preview") && (
          <>
            {state === "preview" && (
              <span className="mt-3 inline-block rounded-full bg-secondary px-2 py-0.5 text-[11px] text-muted-foreground">Preview</span>
            )}
            <CheckCircle2 className="mx-auto mt-4 h-10 w-10 text-primary" />
            <h1 className="mt-3 text-xl font-bold">You're unsubscribed</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              You won't receive marketing emails from Gems24 anymore. Important account emails, like receipts and
              password resets, will still arrive.
            </p>
          </>
        )}
        {state === "invalid" && (
          <>
            <MailX className="mx-auto mt-4 h-10 w-10 text-muted-foreground" />
            <h1 className="mt-3 text-xl font-bold">This link isn't valid</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              The unsubscribe link is broken or incomplete. Use the link at the bottom of the latest Gems24 email.
            </p>
          </>
        )}
        {state === "error" && (
          <>
            <AlertCircle className="mx-auto mt-4 h-10 w-10 text-destructive" />
            <h1 className="mt-3 text-xl font-bold">Something went wrong</h1>
            <p className="mt-2 text-sm text-muted-foreground">We couldn't unsubscribe you just now. Please try again.</p>
            <Button className="mt-5 w-full" onClick={run}>Try again</Button>
          </>
        )}
        {state !== "loading" && (
          <Link to="/" className="mt-5 inline-block text-sm text-muted-foreground hover:text-primary">Go to Gems24</Link>
        )}
      </div>
    </div>
  );
}