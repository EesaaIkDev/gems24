import React, { useEffect, useRef, useState } from "react";
import { GlassActionButton } from "@/components/liquid-glass";
import { haptic } from "@/lib/despia";
import { playPublishSound, primePublishSound } from "@/lib/publishSound";
import EmeraldPulse from "@/components/listings/EmeraldPulse";

const SUCCESS_HOLD_MS = 1200;

/**
 * Gems24's signature publish action. The liquid choreography is the kit's
 * GlassActionButton (droplet separates, merges while pending, becomes a check on
 * success); this wrapper owns the product layer around it — press haptic,
 * optional signature sound, emerald pulse and delayed success navigation.
 *
 * `onPublish` must resolve only after the backend/outbox confirms the write.
 * It returns any result; `onSuccess` receives that result after the success
 * state has had time to read.
 */
export default function GemstonePublishButton({
  children = "Publish listing",
  onPublish,
  onSuccess = null,
  onError = null,
  disabled = false,
  pendingLabel = "Publishing",
  successLabel = "Published",
  errorLabel = "Couldn't publish — try again",
  className = "",
  ...rest
}) {
  const wrapRef = useRef(null);
  const pulseId = useRef(0);
  const successTimer = useRef(null);
  const mounted = useRef(true);
  const [pulse, setPulse] = useState(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(successTimer.current);
    };
  }, []);

  const handleAction = async () => {
    const result = await onPublish();
    if (!mounted.current) return result;

    const rect = wrapRef.current?.getBoundingClientRect();
    pulseId.current += 1;
    setPulse({
      id: pulseId.current,
      x: rect ? rect.left + rect.width / 2 : window.innerWidth / 2,
      y: rect ? rect.top + rect.height / 2 : window.innerHeight * 0.82,
    });
    haptic("success");
    playPublishSound();

    clearTimeout(successTimer.current);
    successTimer.current = setTimeout(() => {
      if (mounted.current) onSuccess?.(result);
    }, SUCCESS_HOLD_MS);
    return result;
  };

  return (
    <span ref={wrapRef} className={`block w-full ${className}`}>
      <EmeraldPulse pulse={pulse} />
      <GlassActionButton
        material="tinted"
        size="lg"
        className="w-full bg-[#00a86b] text-white hover:bg-[#00935e]"
        pendingLabel={pendingLabel}
        successLabel={successLabel}
        errorLabel={errorLabel}
        onAction={handleAction}
        onActionError={onError}
        onPointerDown={() => {
          if (!disabled) {
            haptic("light");
            primePublishSound();
          }
        }}
        disabled={disabled}
        {...rest}
      >
        {children}
      </GlassActionButton>
    </span>
  );
}
