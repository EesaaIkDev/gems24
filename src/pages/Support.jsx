import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "@/components/icons/IconMap";
import SupportForm from "@/components/settings/SupportForm";
import Spinner from "@/components/common/Spinner";
import useCurrentTrader from "@/hooks/useCurrentTrader";

/** Public support page (App Store "Support URL"): anyone can send a ticket. */
export default function Support() {
  const { user, trader, loading } = useCurrentTrader();

  return (
    <div className="mx-auto max-w-lg px-4 pb-12 pt-4">
      <Link to="/settings" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4" /> Settings
      </Link>
      <h1 className="mt-3 text-[1.625rem] font-bold leading-tight">Gems24 Support</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Questions about your account, subscription, listings or verification? Send us a message and the
        Gems24 team will reply by email.
      </p>
      <div className="mt-5 rounded-xl border border-border bg-card p-5">
        {loading ? (
          <Spinner className="py-8" />
        ) : (
          <SupportForm isGuest={!user} contactEmail={trader?.contact_email || user?.email} doneLabel="Send another message" />
        )}
      </div>
    </div>
  );
}