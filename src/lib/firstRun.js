/* First-install intro gate. Fails open: if storage is unavailable the intro
   is treated as seen so a user is never trapped on it. */

const INTRO_KEY = "gems24_intro_seen";
const ADULT_KEY = "gems24_adult_attested";

export const hasSeenIntro = () => {
  try {
    return localStorage.getItem(INTRO_KEY) === "1";
  } catch {
    return true;
  }
};

export const markIntroSeen = (adult = false) => {
  try {
    localStorage.setItem(INTRO_KEY, "1");
    if (adult) localStorage.setItem(ADULT_KEY, new Date().toISOString());
  } catch {
    /* storage unavailable — nothing to persist */
  }
};

export const hasAdultAttestation = () => {
  try {
    return !!localStorage.getItem(ADULT_KEY);
  } catch {
    return false;
  }
};
