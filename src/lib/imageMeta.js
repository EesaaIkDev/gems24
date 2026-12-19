// Heuristic scan of an uploaded photo's original metadata for signs the image
// was AI-generated or produced by a generative tool. Runs on the File before
// any stripping/compression and never throws: unreadable or absent metadata
// simply returns { flagged: false }.
//
// Signals checked:
//  - C2PA/JUMBF markers ("c2pa", "jumb", "caBX") carrying trainedAlgorithmicMedia
//    or compositeWithTrainedAlgorithmicMedia assertions (byte-scanned, so it
//    works inside JPEG APP segments, PNG chunks and XMP packets alike)
//  - EXIF ASCII tags: Software, Artist, ImageDescription, UserComment, Copyright
//  - XMP / IPTC / PNG text chunks / WebP EXIF+XMP payloads, regex-matched for
//    known generator names
//
// A bare C2PA manifest is NOT flagged on its own — provenance credentials are
// also written by regular cameras; only the algorithmic-media assertions and
// generator-name matches count.

const AI_TOOL_RE =
  /(midjourney|(adobe[\s-]+)?dall[-·\s]?e|(adobe[\s-]+)?firefly|stable[-\s]?diffusion|stability\s*ai|\bflux\b|\bimagen\b|leonardo|runway|ideogram|\bgemini\b|comfyui|automatic1111|\ba1111\b|fooocus|invokeai|recraft|nightcafe|wombo|starryai|craiyon|krea\b|playground\s*v?\d|bing\s*image|sora\b|\bveo\b)/i;

const ascii = (bytes, start, end) => {
  let s = "";
  const stop = Math.min(end, bytes.length);
  for (let i = start; i < stop; i++) s += String.fromCharCode(bytes[i]);
  return s;
};

// latin1 maps bytes 1:1 to chars, so native string search finds ASCII markers
// (C2PA/JUMBF boxes, XMP packets, PNG text) without a manual byte loop.
const latin1 = new TextDecoder("latin1");

/* --------------------------------- TIFF/EXIF -------------------------------- */

const TIFF_TYPES = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8 };
const EXIF_TAGS = {
  0x010e: "ImageDescription",
  0x0131: "Software",
  0x013b: "Artist",
  0x8298: "Copyright",
  0x9286: "UserComment",
  0x9003: "DateTimeOriginal",
};

function readTiffValue(bytes, tiffBase, entry, entryOff, le) {
  const type = entry.getUint16(2, le);
  const count = entry.getUint32(4, le);
  const size = (TIFF_TYPES[type] || 1) * count;
  // Values ≤4 bytes live inside the 12-byte directory entry itself.
  const off = size <= 4 ? entryOff + 8 : tiffBase + entry.getUint32(8, le);
  if (off < 0 || off >= bytes.length) return "";
  if (type === 2 || type === 7) {
    let raw = ascii(bytes, off, off + Math.min(count, 512));
    // UserComment carries an 8-byte charset prefix (ASCII/UNICODE/JIS).
    if (entry.getUint16(0, le) === 0x9286 && count > 8) {
      const prefix = ascii(bytes, off, off + 8);
      if (prefix.startsWith("UNICODE")) {
        let u = "";
        for (let i = off + 8; i + 1 < off + count && i + 1 < bytes.length; i += 2)
          u += String.fromCharCode(bytes[i] | (bytes[i + 1] << 8));
        return u;
      }
      raw = ascii(bytes, off + 8, off + count);
    }
    return raw.replace(/\0+$/g, "").trim();
  }
  return "";
}

function parseTiff(bytes, tiffBase, depth = 0) {
  const out = [];
  if (depth > 2 || tiffBase + 8 > bytes.length) return out;
  const le = bytes[tiffBase] === 0x49 && bytes[tiffBase + 1] === 0x49;
  const be = bytes[tiffBase] === 0x4d && bytes[tiffBase + 1] === 0x4d;
  if (!le && !be) return out;
  const dv = new DataView(bytes.buffer, bytes.byteOffset + tiffBase, bytes.length - tiffBase);
  if (dv.getUint16(2, le) !== 42) return out;
  let ifd = dv.getUint32(4, le);
  let guard = 0;
  while (ifd && guard++ < 6 && tiffBase + ifd + 2 <= bytes.length) {
    const base = tiffBase + ifd;
    const count = dv.getUint16(ifd, le);
    if (count > 200) break;
    for (let i = 0; i < count; i++) {
      const eoff = base + 2 + i * 12;
      if (eoff + 12 > bytes.length) break;
      const entry = new DataView(bytes.buffer, bytes.byteOffset + eoff, 12);
      const tag = entry.getUint16(0, le);
      const label = EXIF_TAGS[tag];
      if (label) {
        const v = readTiffValue(bytes, tiffBase, entry, eoff, le);
        if (v) out.push({ where: `EXIF ${label}`, text: v });
      }
      // Descend once into the EXIF sub-IFD (UserComment lives there).
      if (tag === 0x8769 && depth === 0) {
        const sub = entry.getUint32(8, le);
        if (sub) out.push(...parseTiffAt(bytes, tiffBase, sub, depth + 1));
      }
    }
    ifd = dv.getUint32(ifd + 2 + count * 12, le);
  }
  return out;
}

function parseTiffAt(bytes, tiffBase, ifdOff, depth) {
  // Same walk as parseTiff but starting at an explicit IFD offset.
  const out = [];
  const le = bytes[tiffBase] === 0x49 && bytes[tiffBase + 1] === 0x49;
  const dv = new DataView(bytes.buffer, bytes.byteOffset + tiffBase, bytes.length - tiffBase);
  let ifd = ifdOff;
  let guard = 0;
  while (ifd && guard++ < 4 && tiffBase + ifd + 2 <= bytes.length) {
    const base = tiffBase + ifd;
    const count = dv.getUint16(ifd, le);
    if (count > 200) break;
    for (let i = 0; i < count; i++) {
      const eoff = base + 2 + i * 12;
      if (eoff + 12 > bytes.length) break;
      const entry = new DataView(bytes.buffer, bytes.byteOffset + eoff, 12);
      const tag = entry.getUint16(0, le);
      const label = EXIF_TAGS[tag];
      if (label) {
        const v = readTiffValue(bytes, tiffBase, entry, eoff, le);
        if (v) out.push({ where: `EXIF ${label}`, text: v });
      }
    }
    ifd = dv.getUint32(ifd + 2 + count * 12, le);
  }
  return out;
}

/* --------------------------------- containers -------------------------------- */

function jpegTexts(bytes) {
  const out = [];
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return out;
  let i = 2;
  while (i + 4 <= bytes.length) {
    if (bytes[i] !== 0xff) {
      i++;
      continue;
    }
    while (i < bytes.length && bytes[i] === 0xff) i++;
    const marker = bytes[i++];
    if (marker === 0xda || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (i + 2 > bytes.length) break;
    const len = (bytes[i] << 8) | bytes[i + 1];
    if (len < 2) break;
    const start = i + 2;
    const end = Math.min(start + len - 2, bytes.length);
    const payload = bytes.subarray(start, end);
    if (marker === 0xe1) {
      // APP1: EXIF, XMP, or extended-XMP packets.
      if (payload.length > 6 && ascii(payload, 0, 6) === "Exif\0\0") {
        out.push(...parseTiff(payload, 6));
      } else if (payload.length > 29 && ascii(payload, 0, 29).startsWith("http://ns.adobe.com/xap/1.0/")) {
        out.push({ where: "XMP", text: new TextDecoder().decode(payload.subarray(29)) });
      }
    } else if (marker === 0xed && payload.length > 12 && ascii(payload, 0, 4) === "8BIM") {
      // APP13 Photoshop IRB — IPTC data (captions, keywords, credit) lives here.
      out.push({ where: "IPTC", text: new TextDecoder().decode(payload) });
    } else if (marker === 0xfe && payload.length) {
      out.push({ where: "JPEG comment", text: new TextDecoder().decode(payload) });
    }
    i = start + len - 2;
    if (marker === 0xda) break;
  }
  return out;
}

async function inflate(bytes) {
  try {
    const ds = new DecompressionStream("deflate");
    const stream = new Blob([bytes]).stream().pipeThrough(ds);
    return new TextDecoder().decode(await new Response(stream).arrayBuffer());
  } catch {
    return "";
  }
}

async function pngTexts(bytes) {
  const out = [];
  const SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length < 8 || !SIG.every((b, i) => bytes[i] === b)) return out;
  let p = 8;
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  while (p + 8 <= bytes.length) {
    const len = dv.getUint32(p);
    const type = ascii(bytes, p + 4, p + 8);
    const start = p + 8;
    const end = Math.min(start + len, bytes.length);
    if (["tEXt", "zTXt", "iTXt"].includes(type)) {
      const data = bytes.subarray(start, end);
      const nul = data.indexOf(0);
      const keyword = nul > 0 ? ascii(data, 0, nul) : "";
      const isXmp = /xmp/i.test(keyword);
      if (type === "tEXt") {
        const text = nul > 0 ? ascii(data, nul + 1, data.length) : "";
        out.push({ where: isXmp ? "XMP" : `PNG ${keyword}`, text });
      } else if (type === "zTXt" && nul > 0 && data[nul + 1] === 0) {
        const text = await inflate(data.subarray(nul + 2));
        if (text) out.push({ where: isXmp ? "XMP" : `PNG ${keyword}`, text });
      } else if (type === "iTXt" && nul > 0) {
        // keyword\0 compFlag compMethod lang\0 translated\0 text
        let q = nul + 1;
        const compFlag = data[q++];
        q += 1; // compression method
        while (q < data.length && data[q] !== 0) q++; // language
        q++;
        while (q < data.length && data[q] !== 0) q++; // translated keyword
        q++;
        const body = data.subarray(q);
        const text = compFlag === 1 ? await inflate(body) : ascii(body, 0, body.length);
        if (text) out.push({ where: isXmp ? "XMP" : `PNG ${keyword}`, text });
      }
    } else if (type === "eXIf") {
      out.push(...parseTiff(bytes.subarray(start, end), 0));
    }
    p = start + len + 4; // + CRC
    if (type === "IEND") break;
  }
  return out;
}

function webpTexts(bytes) {
  const out = [];
  if (bytes.length < 20 || ascii(bytes, 0, 4) !== "RIFF" || ascii(bytes, 8, 12) !== "WEBP") return out;
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  let p = 12;
  while (p + 8 <= bytes.length) {
    const fourcc = ascii(bytes, p, p + 4);
    const size = dv.getUint32(p + 4, true);
    const start = p + 8;
    const end = Math.min(start + size, bytes.length);
    const data = bytes.subarray(start, end);
    if (fourcc === "EXIF") out.push(...parseTiff(data, 0));
    else if (fourcc === "XMP ") out.push({ where: "XMP", text: new TextDecoder().decode(data) });
    p = start + size + (size % 2);
  }
  return out;
}

/* ----------------------------------- entry ----------------------------------- */

/**
 * Inspect an image File's original metadata. Resolves to
 * { flagged: boolean, reason: string | null } and never rejects.
 */
export async function inspectImageMetadata(file) {
  try {
    if (!file || typeof file.arrayBuffer !== "function") return { flagged: false, reason: null };
    if (file.type && !file.type.startsWith("image/")) return { flagged: false, reason: null };
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (bytes.length < 16) return { flagged: false, reason: null };

    // trainedAlgorithmicMedia / compositeWithTrainedAlgorithmicMedia appear as
    // plain ASCII inside C2PA JUMBF boxes, XMP packets and PNG text chunks.
    const hay = latin1.decode(bytes);
    if (hay.includes("trainedAlgorithmicMedia") || hay.includes("compositeWithTrainedAlgorithmicMedia")) {
      return { flagged: true, reason: "C2PA/XMP indicates trainedAlgorithmicMedia" };
    }

    let texts = jpegTexts(bytes);
    if (!texts.length) texts = await pngTexts(bytes);
    if (!texts.length) texts = webpTexts(bytes);

    for (const { where, text } of texts) {
      if (!text) continue;
      const m = text.match(AI_TOOL_RE);
      if (m) {
        const name = m[0];
        return {
          flagged: true,
          reason: where.startsWith("EXIF Software")
            ? `Software tag matched: ${name}`
            : `Metadata matched AI generator: ${name}`,
        };
      }
    }
    return { flagged: false, reason: null };
  } catch {
    return { flagged: false, reason: null };
  }
}
