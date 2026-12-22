/**
 * Listings the signed-in user has reported. Reports are admin-only
 * server-side, so hides are kept in localStorage and merged with the
 * account-wide list returned by the `myHiddenListings` function — reported
 * stones then stay hidden on every device, and only those exact listings
 * (never other stones by the same trader).
 */
import { base44 } from "@/api/base44Client";

const KEY = "gems24_hidden_listings";

const read = () => {
  try {
    const rows = JSON.parse(localStorage.getItem(KEY) || "[]");
    return new Set(Array.isArray(rows) ? rows.map(String) : []);
  } catch {
    return new Set();
  }
};

const write = (set) => {
  try {
    localStorage.setItem(KEY, JSON.stringify([...set]));
  } catch {
    /* storage unavailable — the report itself still stands */
  }
};

export const hiddenListingIds = () => read();

export const isListingHidden = (id) => read().has(String(id));

export const hideListing = (id) => {
  if (!id) return;
  const set = read();
  set.add(String(id));
  write(set);
};

let synced = false;
/** Merge the account's reported listings into the local hidden set (once per session). */
export const syncHiddenListings = async () => {
  if (synced) return;
  synced = true;
  try {
    const res = await base44.functions.invoke("myHiddenListings", {});
    const ids = res.data?.listing_ids || [];
    if (!ids.length) return;
    const set = read();
    let changed = false;
    ids.forEach((id) => {
      const key = String(id);
      if (!set.has(key)) {
        set.add(key);
        changed = true;
      }
    });
    if (changed) write(set);
  } catch {
    synced = false; // allow a retry on the next refresh
  }
};
