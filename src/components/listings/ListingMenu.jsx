import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { HugeiconsIcon } from "@hugeicons/react";
import { Bookmark01Icon, Delete02Icon, EllipsisIcon, HeartIcon, Edit01Icon, Share08Icon } from "@hugeicons/core-free-icons";
import { CircleDot, Flag } from "@/components/icons/IconMap";
import { base44 } from "@/api/base44Client";
import ReportSheet from "@/components/moderation/ReportSheet";
import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuItem,
  GlassMenuLabel,
  GlassMenuSeparator,
  GlassMenuTrigger,
} from "@/components/liquid-glass/glass-menu";
import { useToast } from "@/components/ui/use-toast";
import useSavedListings from "@/hooks/useSavedListings";
import { shareListing } from "@/lib/shareListing";
import { updateRecord } from "@/lib/offlineSync";
import { cap } from "@/lib/gems";
import DeleteListingDialog from "./DeleteListingDialog";

const STATUSES = ["available", "reserved", "sold"];

/** Three-dot actions for a listing. Owner-only actions appear only for the listing's trader. */
export default function ListingMenu({ listing, isOwner }) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isSaved, toggle } = useSavedListings();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const saved = isSaved(listing.id);

  const share = async () => {
    const result = await shareListing(listing);
    if (result === "copied") toast({ title: "Link copied" });
  };

  const handleSave = () => {
    toggle(listing);
  };

  const setStatus = async (status) => {
    await updateRecord("Listing", listing.id, { status });
    window.dispatchEvent(new Event("app:refresh"));
    toast({ title: `Marked as ${status}` });
  };

  return (
    <>
      <GlassMenu>
        <GlassMenuTrigger
          aria-label="Listing actions"
          className="glass-press flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground"
        >
          <HugeiconsIcon icon={EllipsisIcon} />
        </GlassMenuTrigger>
        <GlassMenuContent align="end" className="w-56">
          <GlassMenuItem onSelect={handleSave}>
            <HugeiconsIcon icon={saved ? HeartIcon : Bookmark01Icon} /> {saved ? "Saved" : "Save gemstone"}
          </GlassMenuItem>
          <GlassMenuItem onSelect={share}>
            <HugeiconsIcon icon={Share08Icon} /> Share listing
          </GlassMenuItem>
          {!isOwner && (
            <>
              <GlassMenuSeparator />
              <GlassMenuItem
                destructive
                onSelect={async () =>
                  (await base44.auth.isAuthenticated())
                    ? setReportOpen(true)
                    : base44.auth.redirectToLogin(window.location.href)
                }
              >
                <Flag className="h-4 w-4" /> Report listing
              </GlassMenuItem>
            </>
          )}
          {isOwner && (
            <>
              <GlassMenuSeparator />
              <GlassMenuItem onSelect={() => navigate(`/my-listings/${listing.id}/edit`)}>
                <HugeiconsIcon icon={Edit01Icon} /> Edit listing
              </GlassMenuItem>
              <GlassMenuLabel>Availability</GlassMenuLabel>
              {STATUSES.filter((s) => s !== listing.status).map((s) => (
                <GlassMenuItem key={s} onSelect={() => setStatus(s)}>
                  <CircleDot className="h-4 w-4" /> Mark as {cap(s).toLowerCase()}
                </GlassMenuItem>
              ))}
              <GlassMenuSeparator />
              <GlassMenuItem destructive onSelect={() => setConfirmDelete(true)}>
                <HugeiconsIcon icon={Delete02Icon} /> Delete listing
              </GlassMenuItem>
            </>
          )}
        </GlassMenuContent>
      </GlassMenu>
      {!isOwner && (
        <ReportSheet open={reportOpen} onOpenChange={setReportOpen} targetType="listing" targetId={listing.id} />
      )}
      {isOwner && <DeleteListingDialog listing={listing} open={confirmDelete} onOpenChange={setConfirmDelete} />}
    </>
  );
}