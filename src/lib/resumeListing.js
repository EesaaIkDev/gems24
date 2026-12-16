// Marks that a trader left a finished listing draft to upgrade, so the
// membership page can send them back to publish it once the plan is live.
const KEY = "gems24.resumeListing";

export const markResumeListing = () => localStorage.setItem(KEY, "1");
export const hasResumeListing = () => localStorage.getItem(KEY) === "1";
export const clearResumeListing = () => localStorage.removeItem(KEY);