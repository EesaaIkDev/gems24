import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { UserPlus } from "@/components/icons/IconMap";
import ShareInviteButton from "@/components/referral/ShareInviteButton";
import useReferralCode from "@/hooks/useReferralCode";
import { TIERS, tierRank } from "@/lib/gems";
import { bonusPerReferral, referralsRemaining } from "@/lib/referral";
import { isNative } from "@/lib/despia";
import { useGoldMembership } from "@/lib/GoldMembership";

/**
 * Shown when a trader has no free listing slot: inviting a trader and the
 * membership options sit side by side, with the invite as the one-tap path.
 */
export default function LimitChoice({ trader, active, limit }) {
  const code = useReferralCode(trader);
  const unlock = referralsRemaining(trader) > 0 ? bonusPerReferral(trader) : 0;
  const label = TIERS[trader?.subscription_tier || "none"].label;
  const { isGoldMember, upgradeToGold } = useGoldMembership();
  const offerGold = isNative && !isGoldMember && trader?.trader_kind !== "business";

  return (
    <div className="mx-auto max-w-sm px-4 py-10 text-center">
      <h1 className="font-heading text-xl font-bold leading-tight">
        {limit > 0 ? `You're using all ${limit} of your listing slots` : "Listings aren't open on this account yet"}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {limit > 0
          ? `${label} has room for ${limit} ${limit === 1 ? "stone" : "stones"} at a time.`
          : "Membership levels include listing slots. You can have a look whenever you like."}
      </p>

      {unlock > 0 && tierRank(trader?.subscription_tier) > 0 && (
        <div className="mt-6 rounded-xl border border-border bg-card p-5 text-left">
          <div className="flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-primary" />
            <h2 className="font-heading font-semibold">Unlock {unlock} more listings</h2>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Invite a trader with your code {code || "…"} — it works the moment they join.
          </p>
          <div className="mt-4">
            <ShareInviteButton code={code} label={`Invite a trader — get ${unlock} slots`} />
          </div>
        </div>
      )}

      <div className="mt-6 space-y-2">
        {offerGold && limit > 0 && (
          <Button onClick={upgradeToGold} className="h-12 w-full font-semibold">
            Move to Gold — {TIERS.gold.limit} listings
          </Button>
        )}
        <Button asChild variant="outline" className="h-12 w-full font-semibold">
          <Link to="/subscription">View membership levels</Link>
        </Button>
        <Button asChild variant="ghost" className="w-full text-muted-foreground">
          <Link to="/profile">Not now</Link>
        </Button>
      </div>
    </div>
  );
}