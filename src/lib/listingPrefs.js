// Non-sensitive per-user listing preferences used only as *suggestions*
// (recent origins, recent labs). Never stores stone facts — those must be
// re-entered for every listing.
const key = (uid) => `gems24:listing-prefs:${uid || "anon"}`;
const MAX = 5;

function read(uid) {
  try {
    return JSON.parse(localStorage.getItem(key(uid)) || "null") || { origins: [], labs: [] };
  } catch {
    return { origins: [], labs: [] };
  }
}

export function getListingPrefs(uid) {
  return read(uid);
}

function pushUnique(list, value) {
  if (!value) return list;
  return [value, ...list.filter((v) => v !== value)].slice(0, MAX);
}

/**
 * @param {string} uid
 * @param {{ origin?: string, labs?: string[] }} [opts]
 */
export function recordListingPrefs(uid, { origin, labs } = {}) {
  try {
    const prefs = read(uid);
    if (origin) prefs.origins = pushUnique(prefs.origins, origin);
    if (Array.isArray(labs)) {
      prefs.labs = [];
      for (const lab of labs) prefs.labs = pushUnique(prefs.labs, lab);
    }
    localStorage.setItem(key(uid), JSON.stringify(prefs));
  } catch {
    /* storage unavailable */
  }
}
