import React, { useEffect, useState } from "react";
import PreferenceSwitch from "@/components/settings/PreferenceSwitch";
import { Fingerprint, Smartphone } from "@/components/icons/IconMap";
import {
  isNative,
  isAppLockEnabled,
  enableAppLock,
  disableAppLock,
  getAppVersion,
} from "@/lib/despia";

export default function NativeSettings() {
  const [lock, setLock] = useState(isAppLockEnabled());
  const [version, setVersion] = useState(null);

  useEffect(() => {
    getAppVersion().then((v) => v && setVersion(`${v.versionNumber} (${v.bundleNumber})`));
  }, []);

  if (!isNative) return null;

  const toggle = async (next) => {
    if (next) await enableAppLock();
    else await disableAppLock();
    setLock(next);
  };

  return (
    <div className="rounded-xl bg-card border border-border divide-y divide-border">
      <div className="p-4 flex items-center gap-3">
        <Fingerprint className="w-[18px] h-[18px] text-primary" />
        <div className="flex-1">
          <p className="text-sm font-medium">Biometric app lock</p>
          <p className="text-xs text-muted-foreground">Require Face ID or fingerprint to open Gems24.</p>
        </div>
        <PreferenceSwitch label="Biometric app lock" checked={lock} onSave={toggle} color="oklch(63% 0.153 153)" />
      </div>
      {version && (
        <div className="p-4 flex items-center gap-3">
          <Smartphone className="w-[18px] h-[18px] text-muted-foreground" />
          <p className="text-sm font-medium flex-1">App version</p>
          <p className="text-sm text-muted-foreground">{version}</p>
        </div>
      )}
    </div>
  );
}