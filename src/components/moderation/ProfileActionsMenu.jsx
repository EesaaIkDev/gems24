import React, { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { EllipsisIcon } from "@hugeicons/core-free-icons";
import { Ban, Flag } from "@/components/icons/IconMap";
import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuItem,
  GlassMenuSeparator,
  GlassMenuTrigger,
} from "@/components/liquid-glass/glass-menu";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/components/ui/use-toast";
import { base44 } from "@/api/base44Client";
import { setBlocked, useBlockedIds } from "@/lib/blocks";
import ReportSheet from "./ReportSheet";

/** Report / block actions on another trader's profile. */
export default function ProfileActionsMenu({ trader, signedIn, canBlock, onBlockChange }) {
  const { toast } = useToast();
  const blockedIds = useBlockedIds();
  const isBlocked = blockedIds.has(trader.id);
  const [reportOpen, setReportOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const name = trader.business_name || trader.full_name;

  const requireLogin = (fn) => () => (signedIn ? fn() : base44.auth.redirectToLogin(window.location.href));

  const toggleBlock = async () => {
    await setBlocked(trader.id, !isBlocked);
    toast({ title: isBlocked ? `${name} unblocked` : `${name} blocked` });
    onBlockChange?.();
  };

  return (
    <div className="flex items-center gap-1">
      {signedIn && (
        <button
          type="button"
          onClick={() => setReportOpen(true)}
          className="glass-press inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-muted-foreground hover:text-destructive"
        >
          <Flag className="h-4 w-4" /> Report
        </button>
      )}
      <GlassMenu>
        <GlassMenuTrigger
          aria-label="Profile actions"
          className="glass-press flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground"
        >
          <HugeiconsIcon icon={EllipsisIcon} />
        </GlassMenuTrigger>
        <GlassMenuContent align="end" className="w-52">
          <GlassMenuItem onSelect={requireLogin(() => setReportOpen(true))}>
            <Flag className="h-4 w-4" /> Report account
          </GlassMenuItem>
          {(canBlock || !signedIn) && (
            <>
              <GlassMenuSeparator />
              <GlassMenuItem destructive onSelect={requireLogin(() => (isBlocked ? toggleBlock() : setConfirm(true)))}>
                <Ban className="h-4 w-4" /> {isBlocked ? "Unblock" : "Block"}
              </GlassMenuItem>
            </>
          )}
        </GlassMenuContent>
      </GlassMenu>
      <ReportSheet open={reportOpen} onOpenChange={setReportOpen} targetType="trader" targetId={trader.id} />
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Block {name}?</AlertDialogTitle>
            <AlertDialogDescription>
              You won't be able to message or connect with each other, any existing connection is removed, and their
              listings are hidden from you. They won't be notified.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground" onClick={toggleBlock}>
              Block
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}