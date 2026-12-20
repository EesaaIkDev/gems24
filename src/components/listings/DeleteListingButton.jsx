import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2 } from "@/components/icons/IconMap";
import DeleteListingDialog from "./DeleteListingDialog";

/** Owner-only delete action for the listing editor; returns to the profile once removed. */
export default function DeleteListingButton({ listing }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-center gap-2 rounded-full py-3 text-[14px] font-medium text-destructive transition-colors hover:bg-destructive/10"
      >
        <Trash2 className="h-4 w-4" /> Delete listing
      </button>
      <DeleteListingDialog
        listing={listing}
        open={open}
        onOpenChange={setOpen}
        onDeleted={() => navigate("/profile", { replace: true })}
      />
    </>
  );
}