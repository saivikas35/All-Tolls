/**
 * Pure JavaScript encoding & decoding utilities (Category C — 14 tools / 7 pairs).
 * Also shared by Developer Tools (HTML Entities Encoder/Decoder).
 */

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder("utf-8", { fatal: true });

/* ── 1 & 2. Base64 Encode / Decode (UTF-8 & URL-safe) ───────────────────── */
export function encodeBase64(text = "", { urlSafe = false } = {}) {
  const bytes = textEncoder.encode(String(text));
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  const b64 = btoa(binary);
  if (!urlSafe) return b64;
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeBase64(input = "", { urlSafe = false } = {}) {
  let clean = String(input).trim().replace(/\s+/g, "");
  if (!clean) return "";
  if (urlSafe || /[-_]/.test(clean)) {
    clean = clean.replace(/-/g, "+").replace(/_/g, "/");
  }
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean)) {
    throw new Error("Input contains invalid Base64 characters.");
  }
  while (clean.length % 4 !== 0) clean += "=";

  let binary;
  try {
    binary = atob(clean);
  } catch {
    throw new Error("Invalid Base64 string.");
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  try {
    return textDecoder.decode(bytes);
  } catch {
    throw new Error("Decoded Base64 bytes are not valid UTF-8 text.");
  }
}

/* ── 3 & 4. URL Encode / Decode ──────────────────────────────────────────── */
export function encodeUrl(text = "", { mode = "component", spaceAsPlus = false } = {}) {
  const s = String(text);
  const encoded = mode === "uri" ? encodeURI(s) : encodeURIComponent(s);
  return spaceAsPlus ? encoded.replace(/%20/g, "+") : encoded;
}

export function decodeUrl(input = "", { mode = "component", plusAsSpace = true } = {}) {
  const s = plusAsSpace ? String(input).replace(/\+/g, " ") : String(input);
  try {
    return mode === "uri" ? decodeURI(s) : decodeURIComponent(s);
  } catch {
    throw new Error("Malformed percent-encoding in URL input.");
  }
}

/* ── 5 & 6. HTML Entities Encode / Decode ────────────────────────────────── */
const HTML_ENCODE_MAP = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const NAMED_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00A0",
  copy: "©",
  reg: "®",
  trade: "™",
  euro: "€",
  pound: "£",
  yen: "¥",
  mdash: "—",
  ndash: "–",
  hellip: "…",
  laquo: "«",
  raquo: "»",
};

export function encodeHtmlEntities(text = "", { encodeAllNonAscii = false } = {}) {
  let out = String(text).replace(/[&<>"']/g, (ch) => HTML_ENCODE_MAP[ch]);
  if (encodeAllNonAscii) {
    out = Array.from(out)
      .map((ch) => {
        const cp = ch.codePointAt(0);
        return cp > 127 ? `&#${cp};` : ch;
      })
      .join("");
  }
  return out;
}

export function decodeHtmlEntities(input = "") {
  return String(input).replace(
    /&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);/g,
    (full, entity) => {
      if (entity.startsWith("#x") || entity.startsWith("#X")) {
        const cp = parseInt(entity.slice(2), 16);
        return cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
      }
      if (entity.startsWith("#")) {
        const cp = parseInt(entity.slice(1), 10);
        return cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
      }
      return NAMED_ENTITIES[entity] ?? full;
    }
  );
}

/* ── 7 & 8. Hexadecimal <-> Binary ───────────────────────────────────────── */
export function hexToBinary(input = "", { groupBytes = true } = {}) {
  const tokens = String(input).trim().split(/[\s,;]+/).filter(Boolean);
  if (tokens.length === 0) return "";
  const out = tokens.map((tok) => {
    const clean = tok.replace(/^0x/i, "");
    if (!/^[0-9a-fA-F]+$/.test(clean)) {
      throw new Error(`Invalid hexadecimal value: "${tok}"`);
    }
    const val = BigInt("0x" + clean);
    let bin = val.toString(2);
    const targetBits = clean.length * 4;
    bin = bin.padStart(targetBits, "0");
    if (groupBytes) {
      return bin.match(/.{1,4}/g)?.join(" ") || bin;
    }
    return bin;
  });
  return out.join("\n");
}

export function binaryToHex(input = "", { prefix = false, uppercase = true } = {}) {
  const trimmed = String(input).trim();
  if (!trimmed) return "";
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim() !== "");
  return lines
    .map((line) => {
      const compact = line.replace(/[\s_]+/g, "");
      if (!/^[01]+$/.test(compact)) {
        throw new Error(`Invalid binary digits in: "${line.trim()}"`);
      }
      const val = BigInt("0b" + compact);
      let hex = val.toString(16);
      const minNibbles = Math.ceil(compact.length / 4);
      hex = hex.padStart(minNibbles, "0");
      if (uppercase) hex = hex.toUpperCase();
      return prefix ? `0x${hex}` : hex;
    })
    .join("\n");
}

/* ── 9 & 10. ASCII <-> Hexadecimal ───────────────────────────────────────── */
export function asciiToHex(text = "", { separator = " ", prefix = false, uppercase = true } = {}) {
  const bytes = textEncoder.encode(String(text));
  return Array.from(bytes, (b) => {
    const h = b.toString(16).padStart(2, "0");
    const cased = uppercase ? h.toUpperCase() : h;
    return prefix ? `0x${cased}` : cased;
  }).join(separator);
}

export function hexToAscii(input = "") {
  const trimmed = String(input).trim();
  if (!trimmed) return "";
  let tokens;
  if (/[\s,:;]/.test(trimmed)) {
    tokens = trimmed.split(/[\s,:;]+/).filter(Boolean);
  } else {
    const clean = trimmed.replace(/^0x/i, "");
    if (clean.length % 2 !== 0) {
      throw new Error("Continuous hex string must have an even number of hex digits.");
    }
    tokens = clean.match(/.{2}/g) || [];
  }
  const bytes = new Uint8Array(tokens.length);
  for (let i = 0; i < tokens.length; i++) {
    const clean = tokens[i].replace(/^0x/i, "");
    if (!/^[0-9a-fA-F]{1,2}$/.test(clean)) {
      throw new Error(`Invalid hex byte: "${tokens[i]}"`);
    }
    bytes[i] = parseInt(clean, 16);
  }
  try {
    return textDecoder.decode(bytes);
  } catch {
    return Array.from(bytes, (b) => String.fromCharCode(b)).join("");
  }
}

/* ── 11 & 12. Text <-> Unicode ───────────────────────────────────────────── */
export function textToUnicode(text = "", { format = "js", separator = "" } = {}) {
  const chars = Array.from(String(text));
  return chars
    .map((ch) => {
      const cp = ch.codePointAt(0);
      if (format === "uplus") {
        return `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`;
      }
      if (format === "html") {
        return `&#x${cp.toString(16).toUpperCase()};`;
      }
      if (cp <= 0xffff) {
        return `\\u${cp.toString(16).toUpperCase().padStart(4, "0")}`;
      }
      return `\\u{${cp.toString(16).toUpperCase()}}`;
    })
    .join(format === "uplus" ? separator || " " : separator);
}

export function unicodeToText(input = "") {
  const s = String(input);
  if (!s.trim()) return "";

  const replaced = s
    .replace(/\\u\{([0-9a-fA-F]+)\}/g, (_, hex) => {
      const cp = parseInt(hex, 16);
      if (cp < 0 || cp > 0x10ffff) throw new Error(`Unicode code point out of range: ${hex}`);
      return String.fromCodePoint(cp);
    })
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16))
    )
    .replace(/U\+([0-9a-fA-F]{4,6})/gi, (_, hex) => {
      const cp = parseInt(hex, 16);
      if (cp < 0 || cp > 0x10ffff) throw new Error(`Unicode code point out of range: U+${hex}`);
      return String.fromCodePoint(cp);
    })
    .replace(/&#x([0-9a-fA-F]+);/gi, (_, hex) => {
      const cp = parseInt(hex, 16);
      if (cp < 0 || cp > 0x10ffff) throw new Error(`Unicode code point out of range: &#x${hex};`);
      return String.fromCodePoint(cp);
    });

  // If user pasted space-separated U+ tokens, clean single spaces between decoded standalone tokens if desired? Keep exact text replacement so prose is preserved.
  return replaced;
}

/* ── 13 & 14. Decimal <-> Hexadecimal ────────────────────────────────────── */
export function decimalToHex(input = "", { prefix = false, uppercase = true } = {}) {
  const trimmed = String(input).trim();
  if (!trimmed) return "";
  const tokens = trimmed.split(/[\s,;]+/).filter(Boolean);
  return tokens
    .map((tok) => {
      if (!/^-?\d+$/.test(tok)) {
        throw new Error(`Invalid decimal integer: "${tok}"`);
      }
      const val = BigInt(tok);
      const neg = val < 0n;
      const absHex = (neg ? -val : val).toString(16);
      const cased = uppercase ? absHex.toUpperCase() : absHex;
      return `${neg ? "-" : ""}${prefix ? "0x" : ""}${cased}`;
    })
    .join("\n");
}

export function hexToDecimal(input = "") {
  const trimmed = String(input).trim();
  if (!trimmed) return "";
  const tokens = trimmed.split(/[\s,;]+/).filter(Boolean);
  return tokens
    .map((tok) => {
      const neg = tok.startsWith("-");
      const raw = (neg ? tok.slice(1) : tok).replace(/^0x/i, "");
      if (!/^[0-9a-fA-F]+$/.test(raw)) {
        throw new Error(`Invalid hexadecimal integer: "${tok}"`);
      }
      const val = BigInt("0x" + raw);
      return (neg && val !== 0n ? "-" : "") + val.toString(10);
    })
    .join("\n");
}
