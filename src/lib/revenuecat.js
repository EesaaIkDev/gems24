import despia from "despia-native";
import { isNative } from "@/lib/despia";
import { openExternal } from "@/lib/openExternal";
import { base44 } from "@/api/base44Client";
import { TIER_ORDER, tierRank } from "@/lib/gems";

/**
 * RevenueCat via the Despia native bridge — App Store / Google Play billing.
 * Entitlement ids in RevenueCat must match the tier keys: bronze, silver, gold, platinum.
 * Every plan lives in the single "default" offering.
 */
const OFFERING = "default";

/* A checkout is remembered on the phone until its plan shows up, so a payment
   made just before the signal drops is picked up later. */
const CHECKOUT_KEY = "gems24_open_checkout";
const CHECKOUT_TTL = 3 * 24 * 60 * 60 * 1000;

const rememberCheckout = (traderId) =>
  localStorage.setItem(CHECKOUT_KEY, JSON.stringify({ traderId, at: Date.now() }));

export const clearCheckout = () => localStorage.removeItem(CHECKOUT_KEY);

export function hasOpenCheckout(traderId) {
  const open = JSON.parse(localStorage.getItem(CHECKOUT_KEY) || "null");
  return open?.traderId === traderId && Date.now() - open.at < CHECKOUT_TTL;
}

/** Opens the native RevenueCat paywall (the "default" offering holds every plan). */
export function launchPaywall(externalId) {
  if (!isNative) return false;
  rememberCheckout(externalId);
  despia(`revenuecat://launchPaywall?external_id=${encodeURIComponent(externalId)}&offering=${OFFERING}`);
  return true;
}

/** One store product per tier — each button buys exactly its own product. */
export const PRODUCT_IDS = {
  bronze: "gems24_bronze_yearly",
  silver: "gems24_silver_yearly",
  gold: "gems24_gold_yearly",
  platinum: "gems24_platinum_yearly",
};

/** Starts the native purchase of one tier's product. */
export function purchaseTier(externalId, tier) {
  const product = PRODUCT_IDS[tier];
  if (!isNative || !product) return false;
  rememberCheckout(externalId);
  despia(`revenuecat://purchase?external_id=${encodeURIComponent(externalId)}&product=${product}`);
  return true;
}

const APPLE_APP_ID = "6809571842";

/**
 * Opens Apple's offer code redemption page for Gems24 (iOS only). Despia has no
 * bridge command for the in-app sheet, so this hands off to the App Store; the
 * redeemed plan reaches us through the store webhook like any purchase.
 * Call straight from a tap — iOS drops window.open after an await.
 */
export function presentCodeRedemption() {
  if (!isNative) return false;
  openExternal(`https://apps.apple.com/redeem?ctx=offercodes&id=${APPLE_APP_ID}`, { native: true });
  return true;
}

/**
 * Asks the server to confirm the caller's plan with RevenueCat and apply it.
 * Retries briefly because the store can take a few seconds to record a new
 * purchase. Resolves to the new tier when the grade changed, otherwise null.
 */
export async function syncPurchase(attempts = 1) {
  for (let i = 0; i < attempts; i++) {
    if (i) await new Promise((r) => setTimeout(r, 2500));
    const { data } = await base44.functions.invoke("syncStorePurchase", {}).catch(() => ({ data: null }));
    if (data?.changed) return data.tier;
  }
  return null;
}

/** Full app restart onto the plan page, which then plays the success animation. */
export function restartOnPlan(tier) {
  clearCheckout();
  window.location.replace(`/subscription?purchased=${encodeURIComponent(tier)}`);
}

/** Opens the native Customer Center (manage plan, restore, refunds). */
export function openCustomerCenter(externalId) {
  if (!isNative) return false;
  despia(`revenuecat://center?external_id=${encodeURIComponent(externalId)}`);
  return true;
}

/** Active entitlement ids straight from the device's store records. */
export async function getActiveEntitlements() {
  if (!isNative) return [];
  const data = await despia("getpurchasehistory://", ["restoredData"]);
  return (data?.restoredData ?? []).filter((p) => p.isActive).map((p) => p.entitlementId);
}

/** Highest tier the device is entitled to, or "none". */
export async function getEntitledTier() {
  const active = await getActiveEntitlements();
  return TIER_ORDER.filter((t) => active.includes(t)).sort((a, b) => tierRank(b) - tierRank(a))[0] || "none";
}