// Contextual sign-in for guests: any screen can ask the app shell to show the
// sign-in sheet, remembering where the guest was heading.
export const AUTH_GATE_EVENT = "auth:gate";

export function openAuthGate({ intent = "network", returnTo } = {}) {
  window.dispatchEvent(
    new CustomEvent(AUTH_GATE_EVENT, {
      detail: { intent, returnTo: returnTo || window.location.pathname + window.location.search },
    })
  );
}

const withParams = (base, params) => {
  const qs = Object.entries(params)
    .filter(([, v]) => v && v !== "/")
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join("&");
  return qs ? `${base}?${qs}` : base;
};

export function authLinks(returnTo = "/") {
  // Buyers can't list, so a buyer heading to Add Listing lands on Home instead.
  const buyerDest = returnTo.startsWith("/add") ? "/" : returnTo;
  return {
    signIn: withParams("/login", { returnTo }),
    trader: withParams("/onboarding", { type: "trader", returnTo }),
    buyer: withParams("/onboarding", { type: "buyer", returnTo: buyerDest }),
  };
}