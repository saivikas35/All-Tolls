/**
 * Pure JavaScript implementations of IT-Tools & CyberChef utilities.
 * Uses permissive MIT libraries (js-yaml, smol-toml) + standard Web Crypto API.
 */
import * as yaml from "js-yaml";
import { parse as parseToml, stringify as stringifyToml } from "smol-toml";

/* ── 1. JWT Decoder ──────────────────────────────────────────────────────── */
function base64UrlDecode(str) {
  const pad = str.length % 4 === 0 ? "" : "=".repeat(4 - (str.length % 4));
  const b64 = (str + pad).replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder("utf-8").decode(bytes);
}

export function decodeJwt(token) {
  const clean = String(token || "").trim();
  if (!clean) throw new Error("Paste a JWT token to decode.");
  const parts = clean.split(".");
  if (parts.length < 2 || parts.length > 3) {
    throw new Error("Invalid JWT format. Expected 2 or 3 dot-separated segments.");
  }
  const header = JSON.parse(base64UrlDecode(parts[0]));
  const payload = JSON.parse(base64UrlDecode(parts[1]));
  const signature = parts[2] || "";
  const nowSec = Math.floor(Date.now() / 1000);

  const claims = {};
  for (const k of ["iat", "nbf", "exp"]) {
    if (typeof payload[k] === "number") {
      claims[k] = new Date(payload[k] * 1000).toISOString();
    }
  }
  const expired = typeof payload.exp === "number" ? payload.exp < nowSec : null;
  return { header, payload, signature, claims, expired };
}

/* ── 2. YAML <-> JSON ────────────────────────────────────────────────────── */
export function yamlToJson(yamlText, spaces = 2) {
  if (!String(yamlText || "").trim()) return "";
  const obj = yaml.load(yamlText);
  return JSON.stringify(obj, null, spaces);
}

export function jsonToYaml(jsonText) {
  if (!String(jsonText || "").trim()) return "";
  const obj = JSON.parse(jsonText);
  return yaml.dump(obj, { indent: 2, lineWidth: 120, noRefs: true });
}

/* ── 3. TOML <-> JSON ────────────────────────────────────────────────────── */
export function tomlToJson(tomlText, spaces = 2) {
  if (!String(tomlText || "").trim()) return "";
  const obj = parseToml(tomlText);
  return JSON.stringify(obj, null, spaces);
}

export function jsonToToml(jsonText) {
  if (!String(jsonText || "").trim()) return "";
  const obj = JSON.parse(jsonText);
  if (typeof obj !== "object" || obj === null || Array.isArray(obj)) {
    throw new Error("TOML root must be a JSON object/table.");
  }
  return stringifyToml(obj);
}

/* ── 4. Chmod Calculator ─────────────────────────────────────────────────── */
export function chmodFlagsToOutputs(flags) {
  const roles = ["owner", "group", "public"];
  let octal = "";
  let sym = "-";
  for (const r of roles) {
    const f = flags[r] || {};
    const val = (f.r ? 4 : 0) + (f.w ? 2 : 0) + (f.x ? 1 : 0);
    octal += String(val);
    sym += (f.r ? "r" : "-") + (f.w ? "w" : "-") + (f.x ? "x" : "-");
  }
  return { octal, symbolic: sym, command: `chmod ${octal} <file>` };
}

export function octalToChmodFlags(octalStr) {
  const clean = String(octalStr || "").trim().replace(/^0(?=\d{3}$)/, "");
  if (!/^[0-7]{3}$/.test(clean)) {
    throw new Error("Enter a 3-digit octal mode like 755 or 644.");
  }
  const parseDigit = (ch) => {
    const n = parseInt(ch, 10);
    return { r: Boolean(n & 4), w: Boolean(n & 2), x: Boolean(n & 1) };
  };
  return {
    owner: parseDigit(clean[0]),
    group: parseDigit(clean[1]),
    public: parseDigit(clean[2]),
  };
}

/* ── 5. ULID & NanoID ────────────────────────────────────────────────────── */
const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const NANO_ALPHA = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-";

export function generateUlid(nowMs = Date.now()) {
  let timeStr = "";
  let t = Math.floor(nowMs);
  for (let i = 0; i < 10; i++) {
    timeStr = CROCKFORD[t % 32] + timeStr;
    t = Math.floor(t / 32);
  }
  const randBytes = new Uint8Array(16);
  crypto.getRandomValues(randBytes);
  let randStr = "";
  for (let i = 0; i < 16; i++) {
    randStr += CROCKFORD[randBytes[i] % 32];
  }
  return timeStr + randStr;
}

export function decodeUlidTimestamp(ulid) {
  const clean = String(ulid || "").trim().toUpperCase();
  if (!/^[0-9A-HJKMNP-TV-Z]{26}$/.test(clean)) {
    throw new Error("Invalid ULID (expected 26 Crockford Base32 characters).");
  }
  let ts = 0;
  for (let i = 0; i < 10; i++) {
    const idx = CROCKFORD.indexOf(clean[i]);
    if (idx < 0) throw new Error("Invalid ULID timestamp character.");
    ts = ts * 32 + idx;
  }
  return { timestampMs: ts, iso: new Date(ts).toISOString() };
}

export function generateNanoId(length = 21) {
  const n = Math.max(4, Math.min(128, Number(length) || 21));
  const bytes = new Uint8Array(n);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < n; i++) {
    out += NANO_ALPHA[bytes[i] % NANO_ALPHA.length];
  }
  return out;
}

/* ── 6. IPv4 / CIDR Subnet Calculator ────────────────────────────────────── */
function intToIpv4(num) {
  return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join(".");
}

function intToBinIpv4(num) {
  return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255]
    .map((o) => o.toString(2).padStart(8, "0"))
    .join(".");
}

export function calculateIpv4Subnet(cidrInput) {
  const raw = String(cidrInput || "").trim();
  const [ipPart, maskPart = "24"] = raw.split("/");
  const octets = ipPart.split(".");
  if (octets.length !== 4 || octets.some((o) => !/^\d+$/.test(o) || Number(o) < 0 || Number(o) > 255)) {
    throw new Error("Enter a valid IPv4 address & prefix like 192.168.1.10/24.");
  }
  const prefix = Number(maskPart);
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    throw new Error("CIDR prefix must be between /0 and /32.");
  }

  const ipInt =
    ((Number(octets[0]) << 24) |
      (Number(octets[1]) << 16) |
      (Number(octets[2]) << 8) |
      Number(octets[3])) >>>
    0;
  const maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const wildcardInt = (~maskInt) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;
  const totalHosts = Math.pow(2, 32 - prefix);
  const usableHosts = prefix >= 31 ? (prefix === 32 ? 1 : 2) : Math.max(0, totalHosts - 2);
  const firstUsable = prefix >= 31 ? networkInt : (networkInt + 1) >>> 0;
  const lastUsable = prefix >= 31 ? broadcastInt : (broadcastInt - 1) >>> 0;

  const firstOct = Number(octets[0]);
  const ipClass =
    firstOct < 128 ? "Class A" : firstOct < 192 ? "Class B" : firstOct < 224 ? "Class C" : firstOct < 240 ? "Class D" : "Class E";

  return {
    cidr: `${intToIpv4(networkInt)}/${prefix}`,
    ipAddress: ipPart,
    networkAddress: intToIpv4(networkInt),
    broadcastAddress: intToIpv4(broadcastInt),
    subnetMask: intToIpv4(maskInt),
    wildcardMask: intToIpv4(wildcardInt),
    firstUsableHost: intToIpv4(firstUsable),
    lastUsableHost: intToIpv4(lastUsable),
    totalAddresses: totalHosts,
    usableHosts,
    binaryIp: intToBinIpv4(ipInt),
    binaryMask: intToBinIpv4(maskInt),
    ipClass,
  };
}

/* ── 7. Web Crypto HMAC & TOTP ───────────────────────────────────────────── */
export async function computeHmacHexAndBase64(message, secret, algo = "SHA-256") {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret || ""),
    { name: "HMAC", hash: { name: algo } },
    false,
    ["sign"]
  );
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(message || "")));
  const hex = Array.from(sig).map((b) => b.toString(16).padStart(2, "0")).join("");
  const base64 = btoa(String.fromCharCode(...sig));
  return { hex, base64 };
}

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function generateBase32Secret(length = 16) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => BASE32_ALPHABET[b % 32]).join("");
}

function base32ToBytes(base32) {
  const clean = String(base32 || "").toUpperCase().replace(/=+$/, "").replace(/\s+/g, "");
  let bits = 0;
  let value = 0;
  const out = [];
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx < 0) throw new Error(`Invalid Base32 character: '${ch}'`);
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}

export async function generateTotpCode(secretBase32, periodSec = 30, digits = 6, nowMs = Date.now()) {
  const keyBytes = base32ToBytes(secretBase32);
  if (keyBytes.length === 0) throw new Error("Secret cannot be empty.");
  const counter = Math.floor(nowMs / 1000 / periodSec);
  const counterBuf = new ArrayBuffer(8);
  const dv = new DataView(counterBuf);
  dv.setUint32(0, Math.floor(counter / 0x100000000), false);
  dv.setUint32(4, counter >>> 0, false);

  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const hmac = new Uint8Array(await crypto.subtle.sign("HMAC", key, counterBuf));
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binCode =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  const otp = String(binCode % Math.pow(10, digits)).padStart(digits, "0");
  const remainingSec = periodSec - (Math.floor(nowMs / 1000) % periodSec);
  return { code: otp, remainingSec, periodSec };
}

/* ── 8. CyberChef-style Multi-Step Recipe Runner ─────────────────────────── */
export function runDataRecipe(input, steps) {
  let current = String(input ?? "");
  for (const step of steps || []) {
    switch (step.op) {
      case "base64_encode": {
        const bytes = new TextEncoder().encode(current);
        current = btoa(String.fromCharCode(...bytes));
        break;
      }
      case "base64_decode": {
        const bin = atob(current.trim());
        const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
        current = new TextDecoder().decode(bytes);
        break;
      }
      case "url_encode":
        current = encodeURIComponent(current);
        break;
      case "url_decode":
        current = decodeURIComponent(current);
        break;
      case "hex_encode": {
        const bytes = new TextEncoder().encode(current);
        current = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(" ");
        break;
      }
      case "hex_decode": {
        const clean = current.replace(/[^0-9a-fA-F]/g, "");
        if (clean.length % 2 !== 0) throw new Error("Hex decode expects even number of hex chars.");
        const arr = new Uint8Array(clean.length / 2);
        for (let i = 0; i < clean.length; i += 2) arr[i / 2] = parseInt(clean.slice(i, i + 2), 16);
        current = new TextDecoder().decode(arr);
        break;
      }
      case "rot13":
        current = caesarShift(current, 13);
        break;
      case "upper":
        current = current.toUpperCase();
        break;
      case "lower":
        current = current.toLowerCase();
        break;
      case "reverse":
        current = [...current].reverse().join("");
        break;
      case "sort_lines":
        current = current.split(/\r?\n/).sort((a, b) => a.localeCompare(b)).join("\n");
        break;
      case "unique_lines":
        current = Array.from(new Set(current.split(/\r?\n/))).join("\n");
        break;
      case "trim":
        current = current.trim();
        break;
      case "json_pretty":
        current = JSON.stringify(JSON.parse(current), null, 2);
        break;
      case "json_minify":
        current = JSON.stringify(JSON.parse(current));
        break;
      case "regex_replace": {
        const rx = new RegExp(step.arg1 || "", "g");
        current = current.replace(rx, step.arg2 ?? "");
        break;
      }
      default:
        break;
    }
  }
  return current;
}

/* ── 9. Ciphers & Morse Code ─────────────────────────────────────────────── */
export function caesarShift(text, shift = 13) {
  const s = ((Number(shift) || 0) % 26 + 26) % 26;
  return String(text || "").replace(/[a-zA-Z]/g, (ch) => {
    const base = ch <= "Z" ? 65 : 97;
    return String.fromCharCode(((ch.charCodeAt(0) - base + s) % 26) + base);
  });
}

export function atbashCipher(text) {
  return String(text || "").replace(/[a-zA-Z]/g, (ch) => {
    const base = ch <= "Z" ? 65 : 97;
    return String.fromCharCode(base + (25 - (ch.charCodeAt(0) - base)));
  });
}

const MORSE_MAP = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....",
  I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.",
  Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-",
  Y: "-.--", Z: "--..",
  "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-",
  "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "/": "-..-.", "-": "-....-",
};
const MORSE_REV = Object.fromEntries(Object.entries(MORSE_MAP).map(([k, v]) => [v, k]));

export function textToMorse(text) {
  return String(text || "")
    .toUpperCase()
    .trim()
    .split(/\s+/)
    .map((word) => [...word].map((ch) => MORSE_MAP[ch] || "").filter(Boolean).join(" "))
    .filter(Boolean)
    .join(" / ");
}

export function morseToText(morse) {
  return String(morse || "")
    .trim()
    .split(/\s*\/\s*/)
    .map((word) =>
      word
        .trim()
        .split(/\s+/)
        .map((code) => MORSE_REV[code] || "")
        .join("")
    )
    .join(" ");
}

/* ── 10. Hex Dump & Magic Bytes ──────────────────────────────────────────── */
export function identifyMagicSignature(uint8) {
  if (!(uint8 instanceof Uint8Array) || uint8.length < 2) return "Unknown / Plain Data";
  const hex4 = Array.from(uint8.slice(0, 4), (b) => b.toString(16).padStart(2, "0").toUpperCase()).join(" ");
  if (hex4.startsWith("25 50 44 46")) return "PDF Document (%PDF)";
  if (hex4.startsWith("89 50 4E 47")) return "PNG Image";
  if (hex4.startsWith("FF D8 FF")) return "JPEG Image";
  if (hex4.startsWith("50 4B 03 04")) return "ZIP Archive (or DOCX/XLSX/APK/JAR)";
  if (hex4.startsWith("37 7A BC AF")) return "7Z Archive";
  if (hex4.startsWith("52 61 72 21")) return "RAR Archive";
  if (hex4.startsWith("1F 8B")) return "GZIP Compressed Stream";
  if (hex4.startsWith("7F 45 4C 46")) return "Linux ELF Binary";
  if (hex4.startsWith("4D 5A")) return "Windows PE Executable (MZ)";
  return `Binary / Text (first bytes: ${hex4})`;
}

export function buildHexDump(uint8, maxBytes = 4096) {
  const slice = uint8.slice(0, maxBytes);
  const lines = [];
  for (let offset = 0; offset < slice.length; offset += 16) {
    const chunk = slice.slice(offset, offset + 16);
    const hexParts = [];
    let ascii = "";
    for (let i = 0; i < 16; i++) {
      if (i < chunk.length) {
        hexParts.push(chunk[i].toString(16).padStart(2, "0"));
        ascii += chunk[i] >= 32 && chunk[i] <= 126 ? String.fromCharCode(chunk[i]) : ".";
      } else {
        hexParts.push("  ");
      }
    }
    const left = hexParts.slice(0, 8).join(" ");
    const right = hexParts.slice(8).join(" ");
    lines.push(`${offset.toString(16).padStart(8, "0")}  ${left}  ${right}  |${ascii}|`);
  }
  return lines.join("\n");
}

/* ── 11. HTTP Status Codes Reference ─────────────────────────────────────── */
export const HTTP_STATUS_CODES = [
  { code: 100, text: "Continue", group: "1xx Informational", desc: "Client should continue sending request body." },
  { code: 101, text: "Switching Protocols", group: "1xx Informational", desc: "Server agrees to switch protocols (e.g. WebSocket)." },
  { code: 200, text: "OK", group: "2xx Success", desc: "Standard response for successful HTTP requests." },
  { code: 201, text: "Created", group: "2xx Success", desc: "Request fulfilled and a new resource was created." },
  { code: 204, text: "No Content", group: "2xx Success", desc: "Request succeeded with no response body." },
  { code: 206, text: "Partial Content", group: "2xx Success", desc: "Delivering byte range requested via Range header." },
  { code: 301, text: "Moved Permanently", group: "3xx Redirection", desc: "Resource permanently moved to new URI." },
  { code: 302, text: "Found", group: "3xx Redirection", desc: "Temporary redirect to another URI." },
  { code: 304, text: "Not Modified", group: "3xx Redirection", desc: "Cached copy is still valid; no body sent." },
  { code: 307, text: "Temporary Redirect", group: "3xx Redirection", desc: "Temporary redirect preserving HTTP method." },
  { code: 308, text: "Permanent Redirect", group: "3xx Redirection", desc: "Permanent redirect preserving HTTP method." },
  { code: 400, text: "Bad Request", group: "4xx Client Error", desc: "Malformed syntax or invalid parameters." },
  { code: 401, text: "Unauthorized", group: "4xx Client Error", desc: "Authentication credentials missing or invalid." },
  { code: 403, text: "Forbidden", group: "4xx Client Error", desc: "Authenticated but lacks permission for resource." },
  { code: 404, text: "Not Found", group: "4xx Client Error", desc: "Requested resource could not be found." },
  { code: 405, text: "Method Not Allowed", group: "4xx Client Error", desc: "HTTP verb is not supported by endpoint." },
  { code: 409, text: "Conflict", group: "4xx Client Error", desc: "Request conflicts with current resource state." },
  { code: 413, text: "Payload Too Large", group: "4xx Client Error", desc: "Upload exceeds server size limit." },
  { code: 415, text: "Unsupported Media Type", group: "4xx Client Error", desc: "Content-Type header is unsupported." },
  { code: 422, text: "Unprocessable Entity", group: "4xx Client Error", desc: "Syntactically valid JSON/form failed semantic validation." },
  { code: 429, text: "Too Many Requests", group: "4xx Client Error", desc: "Rate limit exceeded." },
  { code: 500, text: "Internal Server Error", group: "5xx Server Error", desc: "Unexpected server condition prevented response." },
  { code: 502, text: "Bad Gateway", group: "5xx Server Error", desc: "Upstream proxy/gateway received invalid response." },
  { code: 503, text: "Service Unavailable", group: "5xx Server Error", desc: "Server overloaded or under maintenance." },
  { code: 504, text: "Gateway Timeout", group: "5xx Server Error", desc: "Upstream service failed to respond in time." },
];
