/**
 * Listings the signed-in user has reported. Reports are admin-only
 * server-side, so the reporter's own hides live in localStorage: once a
 * report is filed, that stone stops appearing in this user's feeds, search
 * and saved lists on this device.
 */

const KEY = "gems24_hidden_listings";

const read = () => {
  try {
    const rows = JSON.parse(localStorage.getItem(KEY) || "[]");
    return new Set(Array.isArray(rows) ? rows.map(String) : []);
  } catch {
    return new Set();
  }
};

export const hiddenListingIds = () => read();

export const isListingHidden = (id) => read().has(String(id));

export const hideListing = (id) => {
  if (!id) return;
  const set = read();
  set.add(String(id));
  try {
    localStorage.setItem(KEY, JSON.stringify([...set]));
  } catch {
    /* storage unavailable — the report itself still stands */
  }
};
