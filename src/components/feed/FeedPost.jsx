import React from "react";
import { Link } from "react-router-dom";
import { Image } from "@/components/ui/image";
import { Gem, MapPin, User } from "@/components/icons/IconMap";
import TierBadge from "@/components/common/TierBadge";
import VerifiedBadge from "@/components/common/VerifiedBadge";
import NetworkButton from "@/components/chat/NetworkButton";
import ListingMenu from "@/components/listings/ListingMenu";
import { cap } from "@/lib/gems";
import { listingAlt, listingPath } from "@/lib/seo";
import { useBlockedIds } from "@/lib/blocks";

/** A photo-forward feed post for a single gemstone listing. */
export default function FeedPost({ listing, trader, viewerId, connection }) {
  const blocked = useBlockedIds();
  const photo = listing.photos?.[0];
  if (blocked.has(listing.trader_id)) return null;

  return (
    <article className="mx-4 mb-4 overflow-hidden rounded-xl [contain:paint] border border-border bg-card pb-4 dark:border-transparent">
      <div className="flex items-center gap-3 px-4 py-3">
        <Link to={`/trader/${listing.trader_id}`} className="shrink-0">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-secondary flex items-center justify-center">
            {trader?.profile_photo ? (
              <Image src={trader.profile_photo} alt={trader.full_name} className="w-full h-full" />
            ) : (
              <User className="w-4 h-4 text-muted-foreground/50" />
            )}
          </div>
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <Link to={`/trader/${listing.trader_id}`} className="font-semibold text-sm truncate hover:text-primary">
              {trader?.full_name || listing.trader_name}
            </Link>
            <VerifiedBadge verified={listing.trader_verified} />
          </div>
          {(trader?.business_name || listing.trader_country) && (
            <p className="flex items-center gap-1 text-xs text-muted-foreground truncate">
              {listing.trader_country && <MapPin className="w-3 h-3" />}
              {[trader?.business_name, listing.trader_country].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
        <TierBadge tier={listing.trader_tier} />
      </div>

      <Link to={listingPath(listing)} className="block bg-secondary">
        <div className="aspect-[4/3] w-full flex items-center justify-center">
          {photo ? (
            <Image src={photo} alt={listingAlt(listing)} className="w-full h-full mix-blend-multiply dark:mix-blend-normal" />
          ) : (
            <Gem className="w-10 h-10 text-muted-foreground/40" />
          )}
        </div>
      </Link>

      <div className="px-4 pt-3">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <Link to={listingPath(listing)} className="font-heading text-base font-bold hover:text-primary">
              {listing.weight_carats} ct {cap(listing.gemstone_type)}
            </Link>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {[cap(listing.treatment), listing.color, listing.origin].filter(Boolean).join(" · ")}
            </p>
          </div>
          <ListingMenu listing={listing} isOwner={!!viewerId && viewerId === listing.trader_id} />
        </div>
        {trader && (
          <NetworkButton
            viewerId={viewerId}
            other={trader}
            connection={connection}
            context={{ label: `${listing.weight_carats} ct ${cap(listing.gemstone_type)}`, path: listingPath(listing) }}
            className="mt-3 w-full"
            flat
          />
        )}
      </div>
    </article>
  );
}