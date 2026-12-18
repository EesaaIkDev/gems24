import React, { useState } from "react";
import { Link } from "react-router-dom";
import despia from "despia-native";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { isNative, isNativeAndroid, haptic } from "@/lib/despia";
import { restartOnPlan, syncPurchase } from "@/lib/revenuecat";

const RENEWAL = isNativeAndroid
  ? "Subscriptions automatically renew every 3 months unless canceled at least 24 hours before the end of the current period. Payment is charged to your Google Play account. Manage or cancel anytime in your Google Play subscriptions."
  : "Subscriptions automatically renew every 3 months unless canceled at least 24 hours before the end of the current period. Payment is charged to your Apple ID account. Manage or cancel anytime in your App Store Account Settings.";

export default function PaywallFooter() {
  const [restoring, setRestoring] = useState(false);

  const restore = async () => {
    if (!isNative) {
      toast({ title: "Open the Gems24 app", description: "Purchases can be restored from the iOS or Android app." });
      return;
    }
    haptic("light");
    setRestoring(true);
    try {
      await despia("getpurchasehistory://", ["restoredData"]);
      const tier = await syncPurchase(2);
      if (tier) {
        haptic("success");
        toast({ title: "Purchases restored", description: "Your plan is active again." });
        restartOnPlan(tier);
      } else {
        toast({ title: "Nothing new to restore", description: "Your current plan is already up to date." });
      }
    } catch {
      haptic("error");
      toast({ title: "Couldn't restore purchases", description: "Check your connection and try again." });
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="mx-auto mt-8 max-w-lg text-center">
      <p className="text-[0.6875rem] leading-relaxed text-muted-foreground">{RENEWAL}</p>
      <Button variant="outline" className="mt-4 w-full" onClick={restore} disabled={restoring}>
        {restoring ? "Restoring…" : "Restore Purchases"}
      </Button>
      <div className="mt-4 flex items-center justify-center gap-4 text-xs font-medium">
        <Link to="/terms" className="text-primary underline-offset-2 hover:underline">Terms of Use (EULA)</Link>
        <span className="text-muted-foreground">·</span>
        <Link to="/privacy" className="text-primary underline-offset-2 hover:underline">Privacy Policy</Link>
      </div>
    </div>
  );
}