import React, { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import SheetSurface from "@/components/ui/sheet-surface";
import { SheetGrip, SheetHandle } from "@/components/ui/sheet-grip";
import { Link2, QrCode, Share2, X } from "@/components/icons/IconMap";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { haptic } from "@/lib/despia";
import { referralLink, shareInvite } from "@/lib/referral";
import InviteCard from "@/components/referral/InviteCard";

/** Full-height invite sheet: card front or QR, plus one-tap share. */
export default function InviteSheet({ open, onOpenChange, name, code }) {
  const [showQr, setShowQr] = useState(false);

  const share = async () => {
    haptic("heavy");
    if ((await shareInvite(code)) === "copied") toast({ title: "Invite copied" });
  };

  const copyLink = async () => {
    haptic("light");
    await navigator.clipboard.writeText(referralLink(code));
    toast({ title: "Link copied" });
  };

  const iconBtn = "tap-scale flex h-11 w-11 items-center justify-center rounded-full text-foreground";

  return (
    <SheetSurface
      open={open}
      onOpenChange={onOpenChange}
      className="h-[92dvh] rounded-t-2xl text-foreground"
      paddingBottom="var(--safe-bottom) + 1.25rem"
      aria-describedby={undefined}
    >
      <Dialog.Title className="sr-only">Invite a trader</Dialog.Title>
      <SheetGrip className="flex min-h-0 flex-1 flex-col">
          <SheetHandle />

          <div className="flex items-center justify-between px-5 pt-3">
            <button className={`${iconBtn} border border-border hover:bg-secondary`} onClick={() => onOpenChange(false)} aria-label="Close">
              <X className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-0.5 rounded-full border border-border bg-background p-0.5">
              <button
                className={`${iconBtn} ${showQr ? "bg-accent text-primary" : "hover:bg-secondary"}`}
                onClick={() => { haptic("light"); setShowQr((v) => !v); }}
                aria-label={showQr ? "Show invite card" : "Show QR code"}
                aria-pressed={showQr}
              >
                <QrCode className="h-5 w-5" />
              </button>
              <button className={`${iconBtn} hover:bg-secondary`} onClick={copyLink} aria-label="Copy invite link">
                <Link2 className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 items-center px-7 py-4">
            <InviteCard name={name} code={code} showQr={showQr} />
          </div>

      </SheetGrip>
          <div className="px-6">
            <Button onClick={share} size="lg" className="h-12 w-full">
              <Share2 className="h-4 w-4" /> Share Invite Link
            </Button>
          </div>
    </SheetSurface>
  );
}