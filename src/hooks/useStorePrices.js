import { useEffect, useState } from "react";
import despia from "despia-native";
import { isNative } from "@/lib/despia";
import { PRODUCT_IDS } from "@/lib/revenuecat";

// Android ids can carry a base plan suffix ("product:base").
const matches = (product, id) =>
  product?.id === id || product?.sku === id || String(product?.id || "").startsWith(`${id}:`);

/**
 * Live, localized prices from the App Store / Google Play via RevenueCat.
 * Returns { prices: { tier: "priceString" }, loading }.
 */
export default function useStorePrices() {
  const [prices, setPrices] = useState({});
  const [loading, setLoading] = useState(isNative);

  useEffect(() => {
    if (!isNative) return;
    const prev = window.onRevenueCatProducts;
    window.onRevenueCatProducts = (catalog) => {
      if (catalog?.ok) {
        const next = {};
        for (const [tier, id] of Object.entries(PRODUCT_IDS)) {
          const p = (catalog.products || []).find((x) => matches(x, id));
          if (p?.priceString) next[tier] = p.priceString;
        }
        setPrices(next);
      }
      setLoading(false);
    };
    despia("revenuecat://products");
    return () => {
      window.onRevenueCatProducts = prev;
    };
  }, []);

  return { prices, loading };
}