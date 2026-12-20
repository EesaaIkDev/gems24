import React from "react";
import { Link } from "react-router-dom";
import { Image } from "@/components/ui/image";
import { MapPin, User } from "@/components/icons/IconMap";
import TierBadge from "@/components/common/TierBadge";
import VerifiedBadge from "@/components/common/VerifiedBadge";
import { cap, isBusiness } from "@/lib/gems";
import BusinessTag from "@/components/common/BusinessTag";
import TraderListingStrip from "@/components/traders/TraderListingStrip";
import { isVerified } from "@/lib/verification";

export default function TraderCard({ trader, listings }) {
  const highlight = ["platinum", "gold"].includes(trader.subscription_tier);
  const business = isBusiness(trader);
  return (
    <Link
      to={`/trader/${trader.id}`}
      className={`block rounded-xl border bg-card transition-colors hover:bg-secondary active:bg-secondary dark:border-transparent dark:hover:bg-popover dark:active:bg-popover ${
        highlight ? "border-primary/40" : "border-border"
      }`}
    >
      <div className="flex gap-3.5 p-3.5">
        <div className="w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-secondary flex items-center justify-center">
          {trader.profile_photo ? (
            <Image src={trader.profile_photo} alt={trader.full_name} className="w-full h-full" />
          ) : (
            <User className="w-6 h-6 text-muted-foreground/50" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-semibold text-[15px] truncate">
                  {business ? trader.business_name || trader.legal_business_name || trader.full_name : trader.full_name}
                </h3>
                <VerifiedBadge verified={isVerified(trader)} />
              </div>
              {business ? (
                <BusinessTag className="mt-0.5" />
              ) : (
                trader.business_name && <p className="text-xs text-muted-foreground truncate">{trader.business_name}</p>
              )}
            </div>
            <TierBadge tier={trader.subscription_tier} className="ml-auto shrink-0" />
          </div>
          <div className="mt-1.5 flex items-center gap-3 text-[11px] text-muted-foreground">
            {(trader.country || trader.city) && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {[trader.city, trader.country].filter(Boolean).join(", ")}
              </span>
            )}
            {trader.years_experience ? <span>{trader.years_experience} yrs exp</span> : null}
          </div>
          {trader.specialties?.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {trader.specialties.slice(0, 4).map((s) => (
                <span key={s} className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground">
                  {cap(s)}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      <TraderListingStrip listings={listings} />
    </Link>
  );
}