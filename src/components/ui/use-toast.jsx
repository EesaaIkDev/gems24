// In-app notifications use the Liquid Glass toaster (<GlassToaster /> in App.jsx).
// Keeps the old `toast({ title, description, variant, duration })` call shape.
import { toast as glassToast } from "@/components/liquid-glass/glass-toast";

function toast({ title, description, variant, duration } = {}) {
  const show = variant === "destructive" ? glassToast.error : glassToast;
  const id = show(title, {
    description,
    ...(typeof duration === "number" ? { duration } : {}),
  });
  return { id, dismiss: () => glassToast.dismiss(id) };
}

function useToast() {
  return { toasts: [], toast, dismiss: (id) => glassToast.dismiss(id) };
}

export { useToast, toast };