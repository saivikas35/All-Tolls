/**
 * Pure JavaScript binary image inspection, EXIF parsing, format detection,
 * and aspect ratio helpers (Category H).
 * Zero external dependencies — browser-safe and Node-testable.
 */

export function gcdInt(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

export function formatAspectRatio(width, height) {
  if (!width || !height) return "—";
  const g = gcdInt(width, height);
  return `${width / g}:${height / g}`;
}

/* ── Magic-Byte Image Format Detector ────────────────────────────────────── */
export function detectImageFormat(uint8) {
  if (!(uint8 instanceof Uint8Array) || uint8.length < 4) {
    return { format: "Unknown", mime: "application/octet-stream", extension: "" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (uint8.length >= 8 && uint8[0] === 0x89 && uint8[1] === 0x50 && uint8[2] === 0x4e && uint8[3] === 0x47) {
    return { format: "PNG", mime: "image/png", extension: ".png", signature: "89 50 4E 47 0D 0A 1A 0A" };
  }
  // JPEG: FF D8 FF
  if (uint8[0] === 0xff && uint8[1] === 0xd8 && uint8[2] === 0xff) {
    return { format: "JPEG", mime: "image/jpeg", extension: ".jpg", signature: "FF D8 FF" };
  }
  // GIF: GIF87a / GIF89a
  if (uint8.length >= 6 && uint8[0] === 0x47 && uint8[1] === 0x49 && uint8[2] === 0x46 && uint8[3] === 0x38) {
    const ver = String.fromCharCode(...uint8.slice(0, 6));
    return { format: `GIF (${ver})`, mime: "image/gif", extension: ".gif", signature: ver };
  }
  // WEBP: RIFF....WEBP
  if (
    uint8.length >= 12 &&
    uint8[0] === 0x52 && uint8[1] === 0x49 && uint8[2] === 0x46 && uint8[3] === 0x46 &&
    uint8[8] === 0x57 && uint8[9] === 0x45 && uint8[10] === 0x42 && uint8[11] === 0x50
  ) {
    return { format: "WEBP", mime: "image/webp", extension: ".webp", signature: "RIFF...WEBP" };
  }
  // BMP: BM
  if (uint8[0] === 0x42 && uint8[1] === 0x4d) {
    return { format: "BMP", mime: "image/bmp", extension: ".bmp", signature: "42 4D (BM)" };
  }
  // ICO: 00 00 01 00
  if (uint8[0] === 0x00 && uint8[1] === 0x00 && uint8[2] === 0x01 && uint8[3] === 0x00) {
    return { format: "ICO", mime: "image/x-icon", extension: ".ico", signature: "00 00 01 00" };
  }
  // TIFF: II*0 or MM0*
  if (
    (uint8[0] === 0x49 && uint8[1] === 0x49 && uint8[2] === 0x2a && uint8[3] === 0x00) ||
    (uint8[0] === 0x4d && uint8[1] === 0x4d && uint8[2] === 0x00 && uint8[3] === 0x2a)
  ) {
    return { format: "TIFF", mime: "image/tiff", extension: ".tiff", signature: "II*/MM*" };
  }
  // AVIF / HEIC (ISO BMFF ftyp)
  if (uint8.length >= 12 && uint8[4] === 0x66 && uint8[5] === 0x74 && uint8[6] === 0x79 && uint8[7] === 0x70) {
    const brand = String.fromCharCode(...uint8.slice(8, 12));
    if (brand === "avif" || brand === "avis") return { format: "AVIF", mime: "image/avif", extension: ".avif", signature: `ftyp${brand}` };
    if (brand === "heic" || brand === "heix" || brand === "mif1") return { format: "HEIC", mime: "image/heic", extension: ".heic", signature: `ftyp${brand}` };
  }
  // SVG text check
  const headText = new TextDecoder("utf-8", { fatal: false }).decode(uint8.slice(0, 256)).trimStart();
  if (/^(<\?xml[^>]*>\s*)?<svg[\s>]/i.test(headText)) {
    return { format: "SVG", mime: "image/svg+xml", extension: ".svg", signature: "<svg" };
  }

  return { format: "Unknown", mime: "application/octet-stream", extension: "" };
}

/* ── Pure-JS Image Header & Metadata Parser ──────────────────────────────── */
export function parseImageMetadata(uint8) {
  const detected = detectImageFormat(uint8);
  const dv = new DataView(uint8.buffer, uint8.byteOffset, uint8.byteLength);
  const meta = {
    ...detected,
    sizeBytes: uint8.byteLength,
    width: null,
    height: null,
    bitDepth: null,
    colorType: null,
    chunks: [],
    textComments: {},
  };

  if (detected.format === "PNG" && uint8.length >= 26) {
    let offset = 8;
    while (offset + 8 <= uint8.length) {
      const len = dv.getUint32(offset, false);
      const type = String.fromCharCode(...uint8.slice(offset + 4, offset + 8));
      meta.chunks.push(type);
      const dataStart = offset + 8;
      if (type === "IHDR" && dataStart + 13 <= uint8.length) {
        meta.width = dv.getUint32(dataStart, false);
        meta.height = dv.getUint32(dataStart + 4, false);
        meta.bitDepth = uint8[dataStart + 8];
        const ctMap = { 0: "Grayscale", 2: "RGB", 3: "Indexed Palette", 4: "Grayscale + Alpha", 6: "RGBA" };
        meta.colorType = ctMap[uint8[dataStart + 9]] || `Type ${uint8[dataStart + 9]}`;
      } else if (type === "tEXt" && dataStart + len <= uint8.length) {
        const chunkBytes = uint8.slice(dataStart, dataStart + len);
        const nul = chunkBytes.indexOf(0);
        if (nul > 0) {
          const key = new TextDecoder().decode(chunkBytes.slice(0, nul));
          const val = new TextDecoder().decode(chunkBytes.slice(nul + 1));
          meta.textComments[key] = val;
        }
      } else if (type === "IEND") {
        break;
      }
      offset += 12 + len;
    }
  } else if (detected.format === "JPEG") {
    let offset = 2;
    while (offset + 4 <= uint8.length) {
      if (uint8[offset] !== 0xff) break;
      const marker = uint8[offset + 1];
      if (marker === 0xd9 || marker === 0xda) break; // EOI / SOS
      if (marker === 0x00 || (marker >= 0xd0 && marker <= 0xd7)) {
        offset += 2;
        continue;
      }
      const segLen = dv.getUint16(offset + 2, false);
      if (segLen < 2 || offset + 2 + segLen > uint8.length) break;
      if ([0xc0, 0xc1, 0xc2, 0xc3].includes(marker) && segLen >= 7) {
        meta.bitDepth = uint8[offset + 4];
        meta.height = dv.getUint16(offset + 5, false);
        meta.width = dv.getUint16(offset + 7, false);
        const comp = uint8[offset + 9];
        meta.colorType = comp === 3 ? "YCbCr (3 channels)" : comp === 1 ? "Grayscale (1 channel)" : `${comp} channels`;
        meta.chunks.push(marker === 0xc2 ? "Progressive SOF2" : "Baseline SOF0");
      } else if (marker === 0xe1) {
        meta.chunks.push("APP1 (EXIF/XMP)");
      } else if (marker === 0xe0) {
        meta.chunks.push("APP0 (JFIF)");
      }
      offset += 2 + segLen;
    }
  } else if (detected.format.startsWith("GIF") && uint8.length >= 10) {
    meta.width = dv.getUint16(6, true);
    meta.height = dv.getUint16(8, true);
    meta.bitDepth = (uint8[10] & 0x07) + 1;
    meta.colorType = "Indexed Palette";
  } else if (detected.format === "BMP" && uint8.length >= 26) {
    meta.width = dv.getInt32(18, true);
    meta.height = Math.abs(dv.getInt32(22, true));
    meta.bitDepth = dv.getUint16(28, true);
  } else if (detected.format === "WEBP" && uint8.length >= 30) {
    const chunk = String.fromCharCode(...uint8.slice(12, 16));
    meta.chunks.push(chunk);
    if (chunk === "VP8X" && uint8.length >= 30) {
      meta.width = 1 + (uint8[24] | (uint8[25] << 8) | (uint8[26] << 16));
      meta.height = 1 + (uint8[27] | (uint8[28] << 8) | (uint8[29] << 16));
    } else if (chunk === "VP8 " && uint8.length >= 30) {
      meta.width = dv.getUint16(26, true) & 0x3fff;
      meta.height = dv.getUint16(28, true) & 0x3fff;
    } else if (chunk === "VP8L" && uint8.length >= 25) {
      const b0 = uint8[21], b1 = uint8[22], b2 = uint8[23], b3 = uint8[24];
      meta.width = 1 + (b0 | ((b1 & 0x3f) << 8));
      meta.height = 1 + (((b1 & 0xc0) >> 6) | (b2 << 2) | ((b3 & 0x0f) << 10));
    }
  }

  return meta;
}

/* ── Pure-JS EXIF / TIFF Parser (JPEG APP1 & TIFF) ───────────────────────── */
const EXIF_TAG_NAMES = {
  0x010f: "Make",
  0x0110: "Model",
  0x0112: "Orientation",
  0x011a: "XResolution",
  0x011b: "YResolution",
  0x0131: "Software",
  0x0132: "DateTime",
  0x013b: "Artist",
  0x8298: "Copyright",
  0x8769: "ExifIFDPointer",
  0x8825: "GPSInfoIFDPointer",
  0x829a: "ExposureTime",
  0x829d: "FNumber",
  0x8827: "ISO",
  0x9003: "DateTimeOriginal",
  0x9004: "DateTimeDigitized",
  0x920a: "FocalLength",
  0xa002: "PixelXDimension",
  0xa003: "PixelYDimension",
  0xa434: "LensModel",
};

function readExifValue(dv, tiffStart, entryOffset, le, tiffLen) {
  const type = dv.getUint16(entryOffset + 2, le);
  const count = dv.getUint32(entryOffset + 4, le);
  const typeSizes = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
  const unitSize = typeSizes[type] || 1;
  const totalBytes = count * unitSize;
  const valOffset = totalBytes <= 4 ? entryOffset + 8 : tiffStart + dv.getUint32(entryOffset + 8, le);

  if (valOffset < tiffStart || valOffset + totalBytes > tiffStart + tiffLen) return null;

  if (type === 2) {
    const slice = new Uint8Array(dv.buffer, dv.byteOffset + valOffset, totalBytes);
    return new TextDecoder().decode(slice).replace(/\0+$/, "").trim();
  }
  if (type === 3) {
    if (count === 1) return dv.getUint16(valOffset, le);
    return Array.from({ length: Math.min(count, 8) }, (_, i) => dv.getUint16(valOffset + i * 2, le));
  }
  if (type === 4) {
    if (count === 1) return dv.getUint32(valOffset, le);
    return Array.from({ length: Math.min(count, 8) }, (_, i) => dv.getUint32(valOffset + i * 4, le));
  }
  if (type === 5 || type === 10) {
    const readRat = (off) => {
      const num = type === 10 ? dv.getInt32(off, le) : dv.getUint32(off, le);
      const den = type === 10 ? dv.getInt32(off + 4, le) : dv.getUint32(off + 4, le);
      if (den === 0) return 0;
      return Number((num / den).toFixed(4));
    };
    if (count === 1) return readRat(valOffset);
    return Array.from({ length: Math.min(count, 4) }, (_, i) => readRat(valOffset + i * 8));
  }
  return null;
}

export function parseExifData(uint8) {
  const dv = new DataView(uint8.buffer, uint8.byteOffset, uint8.byteLength);
  let tiffStart = -1;

  if (uint8.length >= 12 && uint8[0] === 0xff && uint8[1] === 0xd8) {
    let offset = 2;
    while (offset + 4 <= uint8.length) {
      if (uint8[offset] !== 0xff) break;
      const marker = uint8[offset + 1];
      if (marker === 0xd9 || marker === 0xda) break;
      const segLen = dv.getUint16(offset + 2, false);
      if (marker === 0xe1 && offset + 10 <= uint8.length) {
        const header = String.fromCharCode(...uint8.slice(offset + 4, offset + 10));
        if (header === "Exif\0\0") {
          tiffStart = offset + 10;
          break;
        }
      }
      offset += 2 + segLen;
    }
  } else if (
    uint8.length >= 8 &&
    ((uint8[0] === 0x49 && uint8[1] === 0x49) || (uint8[0] === 0x4d && uint8[1] === 0x4d))
  ) {
    tiffStart = 0;
  }

  if (tiffStart === -1 || tiffStart + 8 > uint8.length) {
    return { hasExif: false, tags: {} };
  }

  const endianMarker = String.fromCharCode(uint8[tiffStart], uint8[tiffStart + 1]);
  const le = endianMarker === "II";
  const tiffLen = uint8.length - tiffStart;
  const ifd0Offset = dv.getUint32(tiffStart + 4, le);
  const tags = {};

  const parseIfd = (relOffset) => {
    const abs = tiffStart + relOffset;
    if (abs + 2 > uint8.length) return;
    const count = dv.getUint16(abs, le);
    for (let i = 0; i < count; i++) {
      const entry = abs + 2 + i * 12;
      if (entry + 12 > uint8.length) break;
      const tagId = dv.getUint16(entry, le);
      const name = EXIF_TAG_NAMES[tagId];
      const val = readExifValue(dv, tiffStart, entry, le, tiffLen);
      if (tagId === 0x8769 && typeof val === "number") {
        parseIfd(val);
      } else if (tagId === 0x8825 && typeof val === "number") {
        tags.GPSPresent = true;
      } else if (name && val !== null && val !== "") {
        tags[name] = Array.isArray(val) ? val.join(", ") : String(val);
      }
    }
  };

  parseIfd(ifd0Offset);
  return { hasExif: Object.keys(tags).length > 0, tags };
}

/* ── Base64 Data URI Helper ──────────────────────────────────────────────── */
export function normalizeBase64ImageInput(raw = "") {
  const trimmed = String(raw).trim();
  if (!trimmed) throw new Error("Paste a Base64 string or data:image/... URI.");
  const dataUriMatch = trimmed.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/s);
  let mime = null;
  let b64 = trimmed;
  if (dataUriMatch) {
    mime = dataUriMatch[1];
    b64 = dataUriMatch[2];
  }
  b64 = b64.replace(/\s+/g, "");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(b64)) {
    throw new Error("Invalid Base64 image payload.");
  }
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const detected = detectImageFormat(bytes);
  if (!mime) mime = detected.mime !== "application/octet-stream" ? detected.mime : "image/png";
  return {
    dataUri: `data:${mime};base64,${b64}`,
    mime,
    detectedFormat: detected.format,
    sizeBytes: bytes.length,
    extension: detected.extension || ".png",
  };
}
