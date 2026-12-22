import React from "react";
import { MailCheck } from "@/components/icons/IconMap";
import { Button } from "@/components/ui/button";

/** Confirmation shown after a report is submitted. */
export default function ReportSent({ replyTo, listingHidden, onDone }) {
  return (
    <div className="py-8 text-center">
      <MailCheck className="mx-auto h-10 w-10 text-primary" />
      <p className="mt-3 font-heading text-lg font-semibold">Report received</p>
      <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
        Thanks for letting us know. The Gems24 team will look into it and get back to you by email.
      </p>
      {listingHidden && (
        <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">
          This listing won't appear in your feed anymore.
        </p>
      )}
      <p className="mx-auto mt-3 max-w-xs rounded-xl bg-secondary px-3 py-2 text-[13px] text-foreground/80">
        Please keep an eye on your inbox{replyTo ? <> at <span className="font-semibold">{replyTo}</span></> : ""}, and check
        your spam folder too.
      </p>
      <Button className="mt-6 w-full" onClick={onDone}>Done</Button>
    </div>
  );
}