import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { hasResumeListing, clearResumeListing } from "@/lib/resumeListing";
import BottomSheet from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Building2, CalendarClock, Crown, Settings2, Ticket, TriangleAlert } from "@/components/icons/IconMap";
import DowngradeSheet from "@/components/subscription/DowngradeSheet";
import { base44 } from "@/api/base44Client";
import { effectiveLimit } from "@/lib/referral";
import { renewalLabel } from "@/lib/plan";
import TierRow from "@/components/subscription/TierRow";
import RedeemCode from "@/components/subscription/RedeemCode";
import PaywallFooter from "@/components/subscription/PaywallFooter";
import useStorePrices from "@/hooks/useStorePrices";
import SuccessSplash from "@/components/subscription/SuccessSplash";
import Spinner from "@/components/common/Spinner";
import EmptyState from "@/components/common/EmptyState";
import TierBadge from "@/components/common/TierBadge";
import useCurrentTrader from "@/hooks/useCurrentTrader";
import useEntitlements from "@/hooks/useEntitlements";
import useOnline from "@/hooks/useOnline";
import { isNative, isNativeIOS, haptic } from "@/lib/despia";
import { purchaseTier, openCustomerCenter, presentCodeRedemption, restartOnPlan, syncPurchase } from "@/lib/revenuecat";
import { CYCLE_MONTHS, LOGO_URL, TIERS, TIER_ORDER, isBusiness, nextSlotsAt, plansFor, tierRank, traderCycleMonth } from "@/lib/gems";

const slotsCopy = (t) =>
  `${TIERS[t].monthly} → ${TIERS[t].monthly * 2} → ${TIERS[t].limit} stones on the market, unlocking month by month`;
const CAPACITY = {
  bronze: slotsCopy("bronze"),
  silver: slotsCopy("silver"),
  gold: slotsCopy("gold"),
  platinum: `${slotsCopy("platinum")} — the largest allocation, for your company's inventory`,
};

const PLACEMENT = {
  bronze: "A public trader profile with your parcels, open to enquiries from the whole network.",
  silver: "Your Silver badge travels with every stone and lifts you above unranked traders in search.",
  gold: "Gold badge on profile and stones, with priority placement in search and the trader directory.",
  platinum:
    "A company profile with your business details, the Platinum badge on every stone, top placement in search and the trader directory, and a featured spot on the home feed.",
};

// Each grade states who it is for, so a trader recognises their own standing.
const AUDIENCE = {
  platinum: "For registered businesses only — gem houses, exporters and wholesalers.",
  gold: "The highest plan for individual traders.",
  silver: "For intermediate traders.",
  bronze: "For traders just starting out.",
};

export default function Subscription() {
  const { trader, loading, reload } = useCurrentTrader();
  useEntitlements(trader, reload);
  const online = useOnline();
  const { prices: storePrices, loading: pricesLoading } = useStorePrices();
  const [selected, setSelected] = useState(null);
  const [splash, setSplash] = useState(null);
  const [downgrade, setDowngrade] = useState(null);
  const [trimOnly, setTrimOnly] = useState(false);
  const [listings, setListings] = useState([]);
  const lastRank = useRef(null);
  const purchasing = useRef(false);
  const [resumeListing, setResumeListing] = useState(hasResumeListing);

  // Once the upgrade lands, the "draft saved" note has done its job.
  const finishSplash = useCallback(() => {
    setSplash(null);
    clearResumeListing();
    setResumeListing(false);
  }, []);

  const loadListings = useCallback(async () => {
    if (!trader?.id) return;
    const rows = await base44.entities.Listing.filter(
      { trader_id: trader.id, status: { $ne: "sold" } },
      "created_date",
      500
    ).catch(() => []);
    setListings(rows);
  }, [trader?.id]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  // Back from a purchase restart: play the success animation once for the new grade.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const purchased = params.get("purchased");
    if (!trader || !purchased) return;
    window.history.replaceState(null, "", "/subscription");
    if (trader.subscription_tier === purchased && TIERS[purchased]) {
      haptic("success");
      setSplash({
        title: "You're on " + TIERS[purchased].label,
        subtitle: `${CAPACITY[purchased]} — your grade is live across the network.`,
      });
    }
  }, [trader]);

  // Catches a purchase whose callback was missed (e.g. the app was closed mid-checkout).
  useEffect(() => {
    if (!isNative || !trader?.id) return;
    syncPurchase().then((t) => t && restartOnPlan(t));
  }, [trader?.id]);

  // A completed purchase surfaces as a higher grade coming back from the store.
  // Only after a purchase started here — a cached profile catching up on open isn't one.
  useEffect(() => {
    const rank = tierRank(trader?.subscription_tier);
    if (!trader) return;
    if (purchasing.current && lastRank.current !== null && rank > lastRank.current) {
      purchasing.current = false;
      haptic("success");
      setSplash({
        title: "You're on " + TIERS[trader.subscription_tier].label,
        subtitle: `${CAPACITY[trader.subscription_tier]} — your grade is live across the network.`,
      });
    }
    lastRank.current = rank;
  }, [trader?.subscription_tier, trader]);

  // Lower grades wait for the end of the 3-month cycle (and need the listings to
  // fit); higher grades go straight to billing and apply once paid.
  const openTier = (t) => {
    if (tierRank(trader?.subscription_tier) > 0 && tierRank(t) < tierRank(trader.subscription_tier)) {
      setTrimOnly(false);
      return setDowngrade(t);
    }
    setSelected(t);
  };

  const onListingsChanged = async () => {
    await loadListings();
    await reload();
  };

  const closeSheet = () => setSelected(null);

  const subscribe = () => {
    haptic("heavy");
    purchasing.current = true;
    purchaseTier(trader.id, selected);
    closeSheet();
  };

  if (loading) return <Spinner />;

  if (trader?.account_type === "buyer")
    return (
      <EmptyState
        icon={Crown}
        title="Subscriptions are for trader accounts"
        description="Buyer accounts can browse and message traders for free — there's no plan to buy. Switch to a trader account from your profile to start listing."
        action={
          <Button asChild className="h-11 px-6 font-semibold">
            <Link to="/profile">Switch to trader</Link>
          </Button>
        }
      />
    );

  const tier = trader?.subscription_tier || "none";
  const business = isBusiness(trader);
  // Business accounts only see Platinum; individuals see every grade, with Platinum locked as business-only.
  const plans = business ? ["platinum"] : TIER_ORDER;
  const allowed = plansFor(trader);
  const pending = trader?.pending_tier || "";
  const overBy = pending ? Math.max(0, listings.length - effectiveLimit(trader)) : 0;
  const isUpgrade = selected && tierRank(tier) > 0 && tierRank(selected) > tierRank(tier);

  return (
    <div className="px-4 pb-14 pt-8">
      <div className="mx-auto max-w-lg text-center">
        <img src={LOGO_URL} alt="Gems24" className="mx-auto h-16 w-16" />
        <h1 className="mt-5 font-heading text-[1.75rem] font-bold leading-tight">
          {business ? "Your business plan" : "Your trading grade"}
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {business
            ? "Platinum is the Gems24 plan for registered businesses: a company profile, room for your full inventory and the highest placement across the network."
            : "Gems24 grades traders the way the trade grades stones. The higher your grade, the more parcels you can list and the earlier buyers see them. Gold is the highest plan for individual traders."}
        </p>
        <div className="mt-5 inline-flex items-center gap-2 py-1.5">
          <span className="text-xs text-muted-foreground">Current grade</span>
          <TierBadge tier={tier} />
        </div>
        {tier !== "none" && !pending && trader?.plan_renews_at && (
          <p className="mt-2 text-xs text-muted-foreground">Billed every 3 months · next renewal {renewalLabel(trader)}</p>
        )}
        {resumeListing && (
          <p className="mx-auto mt-4 max-w-sm rounded-xl border border-primary/40 bg-accent px-3 py-2 text-[13px] text-accent-foreground">
            Your listing is saved as a draft. Choose a plan, then open Add listing to publish it.
          </p>
        )}
      </div>

      {pending && (
        <div className="mx-auto mt-6 max-w-lg space-y-3">
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-primary" />
              <p className="text-sm font-semibold">
                Switching to {TIERS[pending].label} on {renewalLabel(trader)}
              </p>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              You keep {TIERS[tier].label} until then. Changed your mind? Cancel the switch from Manage
              subscription before that date.
            </p>
            {isNative && (
              <Button variant="outline" className="mt-3 w-full" onClick={() => openCustomerCenter(trader.id)}>
                Keep {TIERS[tier].label}
              </Button>
            )}
          </div>
          {overBy > 0 && (
            <div className="rounded-xl border border-destructive/40 bg-card p-4">
              <div className="flex items-center gap-2">
                <TriangleAlert className="h-4 w-4 text-destructive" />
                <p className="text-sm font-semibold">
                  Delete {overBy} {overBy === 1 ? "listing" : "listings"} before {renewalLabel(trader)}
                </p>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {TIERS[pending].label} allows fewer active listings than you have. You can't add new ones until
                you're within the limit.
              </p>
              <Button
                variant="destructive"
                className="mt-3 w-full"
                onClick={() => {
                  setTrimOnly(true);
                  setDowngrade(pending);
                }}
              >
                Choose listings to delete
              </Button>
            </div>
          )}
        </div>
      )}

      {business && tier !== "none" && tier !== "platinum" && (
        <p className="mx-auto mt-6 max-w-lg rounded-xl border border-border bg-card p-4 text-xs leading-relaxed text-muted-foreground">
          Your {TIERS[tier].label} plan stays active until it ends. Business accounts renew on Platinum — choose it below
          whenever you're ready.
        </p>
      )}

      <div className={`mx-auto mt-9 grid max-w-lg grid-cols-1 gap-4 ${plans.length > 1 ? "sm:max-w-3xl sm:grid-cols-2" : ""}`}>
        {plans.map((t) => (
          <TierRow
            key={t}
            tier={t}
            capacity={CAPACITY[t]}
            placement={PLACEMENT[t]}
            anchor={AUDIENCE[t]}
            current={tier === t}
            locked={!allowed.includes(t)}
            recommended={!business && t === "gold"}
            tag={t === "platinum" ? "Business plan" : t === "gold" ? "Top trader plan" : ""}
            price={storePrices[t]}
            priceLoading={pricesLoading}
            onSelect={openTier}
          />
        ))}
      </div>

      {!business && (
        <div className="mx-auto mt-4 max-w-lg rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-primary" />
            <p className="text-sm font-semibold">Platinum is for registered businesses</p>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            Trading as a gem house, exporter or wholesaler? Switch to a business account from your profile to unlock
            the Platinum business plan.
          </p>
          <Button asChild variant="outline" className="mt-3 w-full">
            <Link to="/profile">Switch to a business account</Link>
          </Button>
        </div>
      )}

      {isNative && tier !== "none" && (
        <Button
          variant="outline"
          className="mx-auto mt-8 flex w-full max-w-sm"
          onClick={() => openCustomerCenter(trader.id)}
        >
          <Settings2 className="h-4 w-4" /> Manage subscription
        </Button>
      )}

      {tierRank(trader?.subscription_tier) > 0 && (
        <p className="mx-auto mt-8 max-w-sm text-center text-sm leading-relaxed text-muted-foreground">
          Month {traderCycleMonth(trader)} of {CYCLE_MONTHS}:{" "}
          <span className="font-semibold text-foreground">{effectiveLimit(trader)} listing slots</span> now.
          {nextSlotsAt(trader) &&
            ` ${TIERS[trader.subscription_tier].monthly} more unlock on ${nextSlotsAt(trader).toLocaleDateString(undefined, { day: "numeric", month: "long" })}.`}
        </p>
      )}

      <p className="mx-auto mt-8 max-w-sm text-center text-xs leading-relaxed text-muted-foreground">
        All grades are billed every 3 months through your{" "}
        {isNative ? "app store" : "App Store or Google Play"} account. Cancel anytime.
      </p>

      {isNativeIOS && (
        <Button
          variant="outline"
          className="mx-auto mt-6 flex w-full max-w-sm"
          onClick={() => {
            haptic("light");
            presentCodeRedemption();
          }}
        >
          <Ticket className="h-4 w-4" /> Redeem Offer Code
        </Button>
      )}

      <PaywallFooter />

      <BottomSheet
        open={!!selected}
        onOpenChange={(o) => !o && closeSheet()}
        title={selected ? `${TIERS[selected].label} grade` : ""}
      >
        <div className="mx-auto max-w-md space-y-5 pb-2">
          {selected && (
            <>
              <div className="flex items-baseline justify-between">
                <TierBadge tier={selected} />
                {/* Billed every 3 months; the amount is revealed on the billing screen. */}
                <p className="font-heading text-sm font-bold">
                  3-month plan
                </p>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {CAPACITY[selected]}. {PLACEMENT[selected]}
              </p>
              {!isNative && (
                <RedeemCode
                  tier={selected}
                  onGranted={() => {
                    closeSheet();
                    reload();
                  }}
                />
              )}
              <Button className="w-full" onClick={subscribe} disabled={!online}>
                {online ? "Continue to billing" : "Unavailable offline"}
              </Button>
              {online && (
                <p className="text-center text-xs text-muted-foreground">
                  {isUpgrade
                    ? `Upgrades apply as soon as your app store confirms payment, and your month-by-month slots carry on from where you are. Your unused ${TIERS[tier].label} time is credited by the store.`
                    : "Your 3-month total is shown on the next screen before you confirm."}
                </p>
              )}
              {!online && (
                <p className="text-center text-xs text-muted-foreground">
                  Payments need a connection — reconnect to upgrade your grade.
                </p>
              )}
            </>
          )}
        </div>
      </BottomSheet>

      {trader && (
        <DowngradeSheet
          trader={trader}
          tier={downgrade}
          listings={listings}
          scheduled={trimOnly}
          onClose={() => setDowngrade(null)}
          onChanged={onListingsChanged}
        />
      )}

      {splash && (
        <SuccessSplash title={splash.title} subtitle={splash.subtitle} onDone={finishSplash} />
      )}
    </div>
  );
}