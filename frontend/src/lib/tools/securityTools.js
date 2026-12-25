/**
 * Pure JavaScript cryptography & security utilities (Category D).
 * Uses Web Crypto API (crypto.getRandomValues & crypto.subtle).
 * Never stores generated secrets; never presents MD5/SHA-1 as secure password hashing.
 */

function getRandomBytes(length) {
  const arr = new Uint8Array(length);
  if (typeof globalThis !== "undefined" && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(arr);
    return arr;
  }
  throw new Error("Cryptographically secure random number generator (Web Crypto API) is unavailable.");
}

/**
 * Unbiased rejection sampling in [0, max).
 */
function secureRandInt(max) {
  if (!Number.isInteger(max) || max <= 0) throw new Error("Invalid random bound.");
  const range = 0x100000000;
  const limit = range - (range % max);
  const buf = new Uint32Array(1);
  while (true) {
    globalThis.crypto.getRandomValues(buf);
    if (buf[0] < limit) return buf[0] % max;
  }
}

/* ── 1. Strong Password Generator ────────────────────────────────────────── */
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const DIGITS = "0123456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{}|;:,.<>?";
const AMBIGUOUS = new Set(["0", "O", "o", "1", "l", "I"]);

export function generateStrongPasswords({
  length = 16,
  upper = true,
  lower = true,
  digits = true,
  symbols = true,
  excludeAmbiguous = false,
  count = 1,
} = {}) {
  const len = Math.max(4, Math.min(128, Number(length) || 16));
  const num = Math.max(1, Math.min(100, Number(count) || 1));

  const filterAmbig = (s) =>
    excludeAmbiguous ? s.split("").filter((c) => !AMBIGUOUS.has(c)).join("") : s;

  const sets = [];
  if (upper) sets.push(filterAmbig(UPPER));
  if (lower) sets.push(filterAmbig(LOWER));
  if (digits) sets.push(filterAmbig(DIGITS));
  if (symbols) sets.push(filterAmbig(SYMBOLS));

  if (sets.length === 0) {
    throw new Error("Select at least one character set (uppercase, lowercase, digits, or symbols).");
  }

  const fullPool = sets.join("");
  const passwords = [];

  for (let n = 0; n < num; n++) {
    const chars = [];
    // Ensure at least 1 from each enabled set when length permits
    if (len >= sets.length) {
      for (const s of sets) chars.push(s[secureRandInt(s.length)]);
    }
    while (chars.length < len) {
      chars.push(fullPool[secureRandInt(fullPool.length)]);
    }
    // Fisher-Yates shuffle using CSPRNG
    for (let i = chars.length - 1; i > 0; i--) {
      const j = secureRandInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    passwords.push(chars.join(""));
  }

  const entropyBits = Math.round(len * Math.log2(fullPool.length));
  return { passwords, entropyBits, poolSize: fullPool.length };
}

/* ── 2. Password Strength Checker ────────────────────────────────────────── */
const COMMON_WEAK = new Set([
  "password", "123456", "12345678", "qwerty", "abc123", "monkey", "letmein",
  "admin", "welcome", "iloveyou", "passw0rd", "111111", "dragon", "sunshine",
]);

export function checkPasswordStrength(password = "") {
  const pw = String(password);
  if (!pw) {
    return {
      score: 0,
      label: "Empty",
      entropyBits: 0,
      crackTimeEstimate: "Instant",
      checks: {
        length12: false,
        upper: false,
        lower: false,
        digits: false,
        symbols: false,
        noCommonPattern: false,
      },
      suggestions: ["Enter a password to evaluate its strength locally."],
    };
  }

  const hasUpper = /[A-Z]/.test(pw);
  const hasLower = /[a-z]/.test(pw);
  const hasDigits = /\d/.test(pw);
  const hasSymbols = /[^A-Za-z0-9]/.test(pw);

  let pool = 0;
  if (hasUpper) pool += 26;
  if (hasLower) pool += 26;
  if (hasDigits) pool += 10;
  if (hasSymbols) pool += 33;
  if (pool === 0) pool = 10;

  let entropy = pw.length * Math.log2(pool);
  const lowerPw = pw.toLowerCase();
  const hasRepeat = /(.)\1{2,}/.test(pw);
  const hasSequence = /(0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwerty|asdf|zxcv)/i.test(pw);
  const isCommon = COMMON_WEAK.has(lowerPw);

  if (isCommon) entropy = Math.min(entropy, 12);
  if (hasRepeat) entropy *= 0.8;
  if (hasSequence) entropy *= 0.75;

  const entropyBits = Math.max(0, Math.round(entropy));
  const score = Math.min(100, Math.round((entropyBits / 90) * 100));

  let label = "Very Weak";
  if (score >= 80) label = "Very Strong";
  else if (score >= 60) label = "Strong";
  else if (score >= 40) label = "Moderate";
  else if (score >= 20) label = "Weak";

  // Estimate at 10^10 guesses/sec (offline GPU array)
  const guesses = 2 ** Math.min(entropyBits, 100);
  const seconds = guesses / 1e10;
  let crackTimeEstimate = "< 1 second";
  if (seconds >= 3.15e9) crackTimeEstimate = "Centuries+";
  else if (seconds >= 3.15e7) crackTimeEstimate = `${Math.round(seconds / 3.15e7)} years`;
  else if (seconds >= 86400) crackTimeEstimate = `${Math.round(seconds / 86400)} days`;
  else if (seconds >= 3600) crackTimeEstimate = `${Math.round(seconds / 3600)} hours`;
  else if (seconds >= 60) crackTimeEstimate = `${Math.round(seconds / 60)} minutes`;
  else if (seconds >= 1) crackTimeEstimate = `${Math.round(seconds)} seconds`;

  const suggestions = [];
  if (pw.length < 12) suggestions.push("Use at least 12–16 characters.");
  if (!hasUpper) suggestions.push("Add uppercase letters.");
  if (!hasLower) suggestions.push("Add lowercase letters.");
  if (!hasDigits) suggestions.push("Add numbers.");
  if (!hasSymbols) suggestions.push("Add special symbols.");
  if (hasRepeat) suggestions.push("Avoid repeating the same character consecutively.");
  if (hasSequence) suggestions.push("Avoid common keyboard or numeric sequences.");
  if (isCommon) suggestions.push("Do not use commonly leaked passwords.");

  return {
    score,
    label,
    entropyBits,
    crackTimeEstimate,
    checks: {
      length12: pw.length >= 12,
      upper: hasUpper,
      lower: hasLower,
      digits: hasDigits,
      symbols: hasSymbols,
      noCommonPattern: !isCommon && !hasSequence && !hasRepeat,
    },
    suggestions,
  };
}

/* ── 3 & 4 & 10. Cryptographic Hash Functions (SHA-256 / SHA-512 / File) ─── */
function bufferToHex(buf, uppercase = false) {
  const bytes = new Uint8Array(buf);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return uppercase ? hex.toUpperCase() : hex;
}

function bufferToBase64(buf) {
  const bytes = new Uint8Array(buf);
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

export async function shaDigest(algorithm = "SHA-256", text = "", { uppercase = false } = {}) {
  const supported = ["SHA-256", "SHA-384", "SHA-512", "SHA-1"];
  if (!supported.includes(algorithm)) {
    throw new Error(`Unsupported hash algorithm: ${algorithm}`);
  }
  if (!globalThis.crypto?.subtle) {
    throw new Error("Web Crypto subtle digest is unavailable in this environment.");
  }
  const bytes = new TextEncoder().encode(String(text));
  const digest = await globalThis.crypto.subtle.digest(algorithm, bytes);
  return {
    hex: bufferToHex(digest, uppercase),
    base64: bufferToBase64(digest),
    bits: digest.byteLength * 8,
  };
}

export async function hashFileBytes(arrayBuffer, algorithms = ["SHA-256", "SHA-512"], uppercase = false) {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Web Crypto subtle digest is unavailable in this environment.");
  }
  const results = {};
  for (const alg of algorithms) {
    const digest = await globalThis.crypto.subtle.digest(alg, arrayBuffer);
    results[alg] = {
      hex: bufferToHex(digest, uppercase),
      base64: bufferToBase64(digest),
    };
  }
  return results;
}

/* ── 5. Random Token Generator ───────────────────────────────────────────── */
export function generateRandomTokens({ byteLength = 32, format = "hex", count = 5 } = {}) {
  const bLen = Math.max(8, Math.min(256, Number(byteLength) || 32));
  const num = Math.max(1, Math.min(100, Number(count) || 5));
  const out = [];

  for (let i = 0; i < num; i++) {
    const bytes = getRandomBytes(bLen);
    if (format === "hex") {
      out.push(Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(""));
    } else if (format === "base64") {
      out.push(bufferToBase64(bytes));
    } else if (format === "base64url") {
      out.push(bufferToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""));
    } else {
      const alpha = UPPER + LOWER + DIGITS;
      let tok = "";
      for (let k = 0; k < bLen; k++) tok += alpha[secureRandInt(alpha.length)];
      out.push(tok);
    }
  }
  return out;
}

/* ── 7. Random String Generator ──────────────────────────────────────────── */
export function generateRandomStrings({
  length = 16,
  charset = "alphanumeric",
  customCharset = "",
  prefix = "",
  suffix = "",
  count = 10,
} = {}) {
  const len = Math.max(1, Math.min(256, Number(length) || 16));
  const num = Math.max(1, Math.min(200, Number(count) || 10));

  let pool = UPPER + LOWER + DIGITS;
  if (charset === "alpha") pool = UPPER + LOWER;
  else if (charset === "lower") pool = LOWER;
  else if (charset === "upper") pool = UPPER;
  else if (charset === "numeric") pool = DIGITS;
  else if (charset === "hex") pool = "0123456789abcdef";
  else if (charset === "custom") {
    pool = Array.from(new Set(Array.from(customCharset))).join("");
  }

  if (!pool) throw new Error("Character pool cannot be empty.");

  const out = [];
  for (let i = 0; i < num; i++) {
    let s = "";
    for (let k = 0; k < len; k++) s += pool[secureRandInt(pool.length)];
    out.push(`${prefix}${s}${suffix}`);
  }
  return out;
}

/* ── 8. Secure Random Number Generator ───────────────────────────────────── */
export function generateSecureNumbers({
  min = 1,
  max = 100,
  count = 10,
  unique = false,
  isFloat = false,
  decimals = 2,
} = {}) {
  const lo = Number(min);
  const hi = Number(max);
  const num = Math.max(1, Math.min(500, Number(count) || 10));

  if (!Number.isFinite(lo) || !Number.isFinite(hi)) {
    throw new Error("Min and Max must be valid finite numbers.");
  }
  if (lo > hi) {
    throw new Error("Minimum cannot be greater than Maximum.");
  }

  if (isFloat) {
    const dec = Math.max(1, Math.min(10, Number(decimals) || 2));
    const buf = new Uint32Array(2);
    const out = [];
    for (let i = 0; i < num; i++) {
      globalThis.crypto.getRandomValues(buf);
      // 53-bit uniform fraction in [0, 1)
      const high = buf[0] >>> 5;
      const low = buf[1] >>> 6;
      const unit = (high * 67108864 + low) / 9007199254740992;
      out.push((lo + unit * (hi - lo)).toFixed(dec));
    }
    return out;
  }

  const iLo = Math.ceil(lo);
  const iHi = Math.floor(hi);
  if (iLo > iHi) throw new Error("No integer exists between Min and Max.");
  const span = iHi - iLo + 1;
  if (span > 0xffffffff) throw new Error("Integer span exceeds 32-bit range.");
  if (unique && num > span) {
    throw new Error(`Cannot generate ${num} unique integers in a range of ${span} values.`);
  }

  if (unique) {
    const picked = new Set();
    while (picked.size < num) {
      picked.add(iLo + secureRandInt(span));
    }
    return Array.from(picked).map(String);
  }

  const out = [];
  for (let i = 0; i < num; i++) out.push(String(iLo + secureRandInt(span)));
  return out;
}

/* ── 9. Hash Comparison Tool ─────────────────────────────────────────────── */
export function compareHashes(hashA = "", hashB = "") {
  const a = String(hashA).trim().replace(/\s+/g, "").toLowerCase();
  const b = String(hashB).trim().replace(/\s+/g, "").toLowerCase();

  if (!a || !b) {
    return { ready: false, match: false, error: "Enter both hash values to compare.", lengthA: a.length, lengthB: b.length };
  }

  const detect = (h) => {
    if (!/^[0-9a-f]+$/.test(h)) return "Non-hex / Base64";
    if (h.length === 64) return "SHA-256 (256-bit)";
    if (h.length === 128) return "SHA-512 (512-bit)";
    if (h.length === 96) return "SHA-384 (384-bit)";
    if (h.length === 40) return "SHA-1 (160-bit legacy checksum)";
    if (h.length === 32) return "MD5 (128-bit legacy checksum)";
    return `${h.length * 4}-bit hex`;
  };

  let diff = a.length ^ b.length;
  const maxLen = Math.max(a.length, b.length);
  let firstDiffIndex = -1;
  for (let i = 0; i < maxLen; i++) {
    const ca = a.charCodeAt(i) || 0;
    const cb = b.charCodeAt(i) || 0;
    if (ca !== cb && firstDiffIndex === -1) firstDiffIndex = i;
    diff |= ca ^ cb;
  }

  return {
    ready: true,
    match: diff === 0,
    error: "",
    lengthA: a.length,
    lengthB: b.length,
    detectedA: detect(a),
    detectedB: detect(b),
    firstDiffIndex,
  };
}
