import React from "react";
import BottomSheet from "@/components/ui/bottom-sheet";
import SupportForm from "@/components/settings/SupportForm";

/** Contact-support form in a bottom sheet (used from Settings). */
export default function SupportSheet({ open, onOpenChange, isGuest, contactEmail }) {
  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title="Contact support">
      <SupportForm isGuest={isGuest} contactEmail={contactEmail} onDone={() => onOpenChange(false)} />
    </BottomSheet>
  );
}