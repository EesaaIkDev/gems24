import { getMeta, setMeta } from "./localdb";

// Per-user listing drafts. Stored in IndexedDB (not localStorage) so in-flight
// photo/certificate File blobs can be persisted without hitting the ~5 MB
// localStorage quota. One draft per user; overwritten on each save.
const key = (uid) => `listingDraft:${uid || "anon"}`;

export const DRAFT_VERSION = 1;

const empty = () => ({
  v: DRAFT_VERSION,
  stage: 0,
  form: {},
  photoItems: [],
  certItems: [],
  savedAt: null,
});

function serializeItem(item) {
  const out = {
    id: item.id,
    name: item.name,
    type: item.type,
    size: item.size,
    status: item.status,
    url: item.url || null,
  };
  // Keep the File only while we still need it (upload pending/failed). Once a
  // file_url exists the server copy is authoritative and the blob can go.
  if (!out.url && item.file instanceof Blob) out.file = item.file;
  if (item.meta) out.meta = { ...item.meta };
  return out;
}

/** Persist the draft. Resolves true only after the write actually succeeds. */
export async function saveListingDraft(uid, draft) {
  try {
    const value = {
      ...empty(),
      ...draft,
      photoItems: (draft.photoItems || []).map(serializeItem),
      certItems: (draft.certItems || []).map(serializeItem),
      savedAt: new Date().toISOString(),
    };
    await setMeta(key(uid), value);
    return true;
  } catch {
    return false;
  }
}

export async function readListingDraft(uid) {
  try {
    const raw = await getMeta(key(uid));
    if (!raw || raw.v !== DRAFT_VERSION) return null;
    return { ...empty(), ...raw };
  } catch {
    return null;
  }
}

export async function clearListingDraft(uid) {
  try {
    await setMeta(key(uid), null);
  } catch {
    /* ignore */
  }
}
