import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useCurrentTrader from "@/hooks/useCurrentTrader";
import { haptic, isNative } from "@/lib/despia";
import { clearCheckout, getActiveEntitlements, hasOpenCheckout, launchPaywall, restartOnPlan, syncPurchase } from "@/lib/revenuecat";
import { toast } from "@/components/ui/use-toast";
import { tierRank } from "@/lib/gems";

/**
 * Gold membership, app-wide.
 *
 * `isGoldMember` comes from the server-confirmed plan (set by storeWebhook), so
 * a device can't unlock features for itself. The phone's own purchase history
 * is read on launch only to notice a purchase the server hasn't confirmed yet
 * and refresh until it lands.
 */
const GoldContext = createContext({ isGoldMember: false, deviceHasGold: false, upgradeToGold: () => {}, refresh: () => {} });

export const PURCHASE_EVENT = "gems24:purchase";
const REFRESH_DELAYS = [0, 3000, 8000, 15000, 30000];

const refreshAll = () => window.dispatchEvent(new Event("app:refresh"));

export function GoldMembershipProvider({ children }) {
  const { trader } = useCurrentTrader();
  const navigate = useNavigate();
  const [deviceHasGold, setDeviceHasGold] = useState(false);
  const timers = useRef([]);
  // Platinum (business) includes everything Gold unlocks.
  const isGoldMember = trader?.account_type === "trader" && tierRank(trader.subscription_tier) >= tierRank("gold");

  // The store webhook usually lands within seconds; re-read the plan a few times.
  const refresh = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = REFRESH_DELAYS.map((ms) => setTimeout(refreshAll, ms));
  }, []);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // On launch: does this phone hold an active Gold entitlement?
  useEffect(() => {
    if (!isNative || !trader?.id) return;
    let alive = true;
    getActiveEntitlements()
      .then((active) => alive && setDeviceHasGold(active.includes("gold")))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [trader?.id]);

  // Purchased on this device but not confirmed yet: keep checking the server.
  useEffect(() => {
    if (deviceHasGold && trader && !isGoldMember) refresh();
  }, [deviceHasGold, trader, isGoldMember, refresh]);

  // Completed purchases, from anywhere in the app.
  useEffect(() => {
    window.onRevenueCatPurchase = (event) => {
      haptic("success");
      setDeviceHasGold((had) => had || event?.entitlementId === "gold" || event?.productId === "gold");
      window.dispatchEvent(new CustomEvent(PURCHASE_EVENT, { detail: event }));
      refresh();
      // Confirm with the store straight away, then restart the app on the new grade.
      syncPurchase(6).then((tier) => {
        if (tier) return restartOnPlan(tier);
        toast({
          title: "Your payment is safe",
          description: "If your new plan isn't showing yet, it will switch on by itself once we can confirm it.",
        });
      });
    };
    return () => {
      window.onRevenueCatPurchase = undefined;
    };
  }, [refresh]);

  // Signal lost around checkout: confirm the payment on the next launch,
  // return to the app or reconnect.
  useEffect(() => {
    if (!isNative || !trader?.id) return;
    const confirm = () => {
      if (document.visibilityState !== "visible" || !hasOpenCheckout(trader.id)) return;
      syncPurchase().then((tier) => tier && restartOnPlan(tier));
    };
    confirm();
    window.addEventListener("online", confirm);
    document.addEventListener("visibilitychange", confirm);
    return () => {
      window.removeEventListener("online", confirm);
      document.removeEventListener("visibilitychange", confirm);
    };
  }, [trader?.id]);

  // The store's own notice got there first: the plan is up, nothing left to confirm.
  const lastTier = useRef(null);
  useEffect(() => {
    if (!trader) return;
    if (lastTier.current !== null && tierRank(trader.subscription_tier) > tierRank(lastTier.current)) clearCheckout();
    lastTier.current = trader.subscription_tier || "none";
  }, [trader]);

  const upgradeToGold = useCallback(() => {
    haptic("heavy");
    // Gold is for individual traders; buyers switch first, businesses use Platinum.
    if (!trader || trader.account_type !== "trader" || trader.trader_kind === "business" || !isNative) {
      return navigate(trader?.account_type === "buyer" ? "/profile" : "/subscription");
    }
    launchPaywall(trader.id);
  }, [trader, navigate]);

  return (
    <GoldContext.Provider value={{ isGoldMember, deviceHasGold, upgradeToGold, refresh }}>
      {children}
    </GoldContext.Provider>
  );
}

export const useGoldMembership = () => useContext(GoldContext);