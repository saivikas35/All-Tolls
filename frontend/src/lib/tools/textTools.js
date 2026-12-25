/**
 * Pure JavaScript text processing utilities (Category A — 25 tools).
 * Browser-safe and Node-testable with zero external dependencies.
 */

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder("utf-8", { fatal: true });

/* ── 1. Word Counter ─────────────────────────────────────────────────────── */
export function analyzeWords(text = "") {
  const normalized = String(text);
  const trimmed = normalized.trim();
  const wordMatches = trimmed ? trimmed.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || [] : [];
  const words = wordMatches.length;
  const freqMap = new Map();
  for (const w of wordMatches) {
    const key = w.toLowerCase();
    freqMap.set(key, (freqMap.get(key) || 0) + 1);
  }
  const topWords = Array.from(freqMap.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 10)
    .map(([word, count]) => ({ word, count }));

  const sentences = trimmed
    ? trimmed
        .split(/[.!?]+(?:\s|$)/)
        .map((s) => s.trim())
        .filter(Boolean).length
    : 0;
  const paragraphs = trimmed
    ? normalized
        .split(/\r?\n\s*\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean).length
    : 0;
  const lines = normalized === "" ? 0 : normalized.split(/\r?\n/).length;

  return {
    words,
    uniqueWords: freqMap.size,
    characters: Array.from(normalized).length,
    charactersNoSpaces: Array.from(normalized.replace(/\s/g, "")).length,
    sentences,
    paragraphs,
    lines,
    readingTimeSeconds: words > 0 ? Math.max(1, Math.ceil((words / 200) * 60)) : 0,
    speakingTimeSeconds: words > 0 ? Math.max(1, Math.ceil((words / 130) * 60)) : 0,
    topWords,
  };
}

/* ── 2. Character Counter ────────────────────────────────────────────────── */
export function analyzeCharacters(text = "") {
  const s = String(text);
  const chars = Array.from(s);
  let letters = 0;
  let digits = 0;
  let whitespace = 0;
  let punctuation = 0;
  for (const ch of chars) {
    if (/\s/.test(ch)) whitespace++;
    else if (/\p{L}/u.test(ch)) letters++;
    else if (/\p{N}/u.test(ch)) digits++;
    else punctuation++;
  }
  return {
    total: chars.length,
    withoutSpaces: chars.length - whitespace,
    letters,
    digits,
    punctuation,
    whitespace,
    lines: s === "" ? 0 : s.split(/\r?\n/).length,
    utf8Bytes: textEncoder.encode(s).length,
  };
}

/* ── 3. Case Converter ───────────────────────────────────────────────────── */
function splitIdentifierWords(text) {
  return String(text)
    .replace(/([a-z\d])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
}

export function convertCase(text = "", mode = "upper") {
  const s = String(text);
  switch (mode) {
    case "upper":
      return s.toUpperCase();
    case "lower":
      return s.toLowerCase();
    case "title": {
      const smallWords = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "in", "nor", "of", "on", "or", "per", "the", "to", "via"]);
      return s.toLowerCase().replace(/\b([a-z0-9']+)\b/gi, (word, _, offset) => {
        if (offset > 0 && smallWords.has(word.toLowerCase())) {
          return word.toLowerCase();
        }
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      });
    }
    case "sentence":
      return s
        .toLowerCase()
        .replace(/(^\s*|[.!?]\s+|\n\s*)([a-z])/g, (_, pre, ch) => pre + ch.toUpperCase());
    case "camel":
      return s
        .split(/\r?\n/)
        .map((line) => {
          const words = splitIdentifierWords(line);
          return words
            .map((w, idx) =>
              idx === 0
                ? w.toLowerCase()
                : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
            )
            .join("");
        })
        .join("\n");
    case "pascal":
      return s
        .split(/\r?\n/)
        .map((line) =>
          splitIdentifierWords(line)
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
            .join("")
        )
        .join("\n");
    case "snake":
      return s
        .split(/\r?\n/)
        .map((line) => splitIdentifierWords(line).map((w) => w.toLowerCase()).join("_"))
        .join("\n");
    case "kebab":
      return s
        .split(/\r?\n/)
        .map((line) => splitIdentifierWords(line).map((w) => w.toLowerCase()).join("-"))
        .join("\n");
    case "constant":
      return s
        .split(/\r?\n/)
        .map((line) => splitIdentifierWords(line).map((w) => w.toUpperCase()).join("_"))
        .join("\n");
    case "alternating":
      return Array.from(s)
        .map((ch, idx) => (idx % 2 === 0 ? ch.toLowerCase() : ch.toUpperCase()))
        .join("");
    case "inverse":
      return Array.from(s)
        .map((ch) =>
          ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()
        )
        .join("");
    default:
      return s;
  }
}

/* ── 4. Remove Empty Lines ───────────────────────────────────────────────── */
export function removeEmptyLines(text = "", { trimWhitespaceOnly = true } = {}) {
  const lines = String(text).split(/\r?\n/);
  const kept = lines.filter((l) => (trimWhitespaceOnly ? l.trim() !== "" : l !== ""));
  return {
    output: kept.join("\n"),
    removedCount: lines.length - kept.length,
    remainingCount: kept.length,
  };
}

/* ── 5. Remove Duplicate Lines ───────────────────────────────────────────── */
export function removeDuplicateLines(
  text = "",
  { caseSensitive = true, trimLines = false, ignoreEmpty = false } = {}
) {
  const lines = String(text).split(/\r?\n/);
  const seen = new Set();
  const kept = [];
  for (const raw of lines) {
    const line = trimLines ? raw.trim() : raw;
    if (ignoreEmpty && line.trim() === "") {
      kept.push(line);
      continue;
    }
    const key = caseSensitive ? line : line.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      kept.push(line);
    }
  }
  return {
    output: kept.join("\n"),
    removedCount: lines.length - kept.length,
    uniqueCount: kept.length,
  };
}

/* ── 6. Reverse Text ─────────────────────────────────────────────────────── */
export function reverseText(text = "", mode = "chars") {
  const s = String(text);
  if (mode === "lines") {
    return s
      .split(/\r?\n/)
      .map((line) => Array.from(line).reverse().join(""))
      .join("\n");
  }
  if (mode === "line-order") {
    return s.split(/\r?\n/).reverse().join("\n");
  }
  return Array.from(s).reverse().join("");
}

/* ── 7. Text Diff Checker ────────────────────────────────────────────────── */
export function diffText(
  leftText = "",
  rightText = "",
  { ignoreCase = false, ignoreWhitespace = false } = {}
) {
  const left = String(leftText).split(/\r?\n/);
  const right = String(rightText).split(/\r?\n/);
  const normalize = (line) => {
    let v = ignoreWhitespace ? line.trim().replace(/\s+/g, " ") : line;
    if (ignoreCase) v = v.toLowerCase();
    return v;
  };

  if (left.length * right.length > 4_000_000) {
    return {
      error: "Inputs are too large for line-by-line LCS diff (product of line counts exceeds 4M). Trim inputs first.",
      rows: [],
      stats: { added: 0, removed: 0, unchanged: 0 },
    };
  }

  const m = left.length;
  const n = right.length;
  const lNorm = left.map(normalize);
  const rNorm = right.map(normalize);

  const dp = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (lNorm[i] === rNorm[j]) dp[i][j] = 1 + dp[i + 1][j + 1];
      else dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
    }
  }

  const rows = [];
  let i = 0;
  let j = 0;
  let lLine = 1;
  let rLine = 1;
  let added = 0;
  let removed = 0;
  let unchanged = 0;

  while (i < m && j < n) {
    if (lNorm[i] === rNorm[j]) {
      rows.push({ type: "equal", leftLine: lLine++, rightLine: rLine++, text: right[j] });
      unchanged++;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rows.push({ type: "removed", leftLine: lLine++, rightLine: null, text: left[i] });
      removed++;
      i++;
    } else {
      rows.push({ type: "added", leftLine: null, rightLine: rLine++, text: right[j] });
      added++;
      j++;
    }
  }
  while (i < m) {
    rows.push({ type: "removed", leftLine: lLine++, rightLine: null, text: left[i++] });
    removed++;
  }
  while (j < n) {
    rows.push({ type: "added", leftLine: null, rightLine: rLine++, text: right[j++] });
    added++;
  }

  return { error: "", rows, stats: { added, removed, unchanged } };
}

/* ── 8. Text Repeater ────────────────────────────────────────────────────── */
export function repeatText(text = "", count = 3, separator = "\n", numbered = false) {
  const n = Number(count);
  if (!Number.isInteger(n) || n < 1 || n > 10000) {
    throw new Error("Repeat count must be an integer between 1 and 10,000.");
  }
  const s = String(text);
  if (s.length * n > 5_000_000) {
    throw new Error("Output exceeds 5,000,000 characters limit.");
  }
  const parts = [];
  for (let i = 1; i <= n; i++) {
    parts.push(numbered ? `${i}. ${s}` : s);
  }
  return parts.join(separator);
}

/* ── 9. Text Sorter ──────────────────────────────────────────────────────── */
export function sortTextLines(
  text = "",
  mode = "asc",
  { caseSensitive = false, deduplicate = false, skipEmpty = false } = {}
) {
  let lines = String(text).split(/\r?\n/);
  if (skipEmpty) lines = lines.filter((l) => l.trim() !== "");
  if (deduplicate) {
    const seen = new Set();
    lines = lines.filter((l) => {
      const k = caseSensitive ? l : l.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }

  const copy = [...lines];
  const cmpStr = (a, b) =>
    caseSensitive ? (a < b ? -1 : a > b ? 1 : 0) : a.localeCompare(b, undefined, { sensitivity: "base" });

  switch (mode) {
    case "asc":
      copy.sort(cmpStr);
      break;
    case "desc":
      copy.sort((a, b) => cmpStr(b, a));
      break;
    case "numeric-asc":
      copy.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: caseSensitive ? "variant" : "base" }));
      break;
    case "numeric-desc":
      copy.sort((a, b) => b.localeCompare(a, undefined, { numeric: true, sensitivity: caseSensitive ? "variant" : "base" }));
      break;
    case "length-asc":
      copy.sort((a, b) => a.length - b.length || cmpStr(a, b));
      break;
    case "length-desc":
      copy.sort((a, b) => b.length - a.length || cmpStr(a, b));
      break;
    case "reverse":
      copy.reverse();
      break;
    case "shuffle":
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      break;
    default:
      copy.sort(cmpStr);
  }
  return copy.join("\n");
}

/* ── 10 & 11. Text <-> ASCII ─────────────────────────────────────────────── */
export function textToAscii(text = "", { format = "dec", separator = " " } = {}) {
  const bytes = textEncoder.encode(String(text));
  const out = [];
  for (const b of bytes) {
    if (format === "hex") out.push(b.toString(16).toUpperCase().padStart(2, "0"));
    else if (format === "oct") out.push(b.toString(8).padStart(3, "0"));
    else out.push(String(b));
  }
  return out.join(separator);
}

export function asciiToText(input = "", { base = "auto" } = {}) {
  const trimmed = String(input).trim();
  if (!trimmed) return "";
  const tokens = trimmed.split(/[\s,;]+/).filter(Boolean);
  const bytes = [];
  for (const tok of tokens) {
    let val;
    if (base === "hex" || (base === "auto" && /^0x[0-9a-f]+$/i.test(tok))) {
      const clean = tok.replace(/^0x/i, "");
      if (!/^[0-9a-f]+$/i.test(clean)) throw new Error(`Invalid hex ASCII code: "${tok}"`);
      val = parseInt(clean, 16);
    } else if (base === "oct") {
      if (!/^[0-7]+$/.test(tok)) throw new Error(`Invalid octal ASCII code: "${tok}"`);
      val = parseInt(tok, 8);
    } else {
      if (!/^\d+$/.test(tok)) throw new Error(`Invalid decimal ASCII code: "${tok}"`);
      val = parseInt(tok, 10);
    }
    if (Number.isNaN(val) || val < 0 || val > 255) {
      throw new Error(`Code out of byte range (0-255): "${tok}"`);
    }
    bytes.push(val);
  }
  try {
    return textDecoder.decode(new Uint8Array(bytes));
  } catch {
    return Array.from(bytes, (b) => String.fromCharCode(b)).join("");
  }
}

/* ── 12 & 13. Text <-> Binary ────────────────────────────────────────────── */
export function textToBinary(text = "", { separator = " " } = {}) {
  const bytes = textEncoder.encode(String(text));
  return Array.from(bytes, (b) => b.toString(2).padStart(8, "0")).join(separator);
}

export function binaryToText(input = "") {
  const trimmed = String(input).trim();
  if (!trimmed) return "";
  const hasSpaces = /\s/.test(trimmed);
  let byteTokens;
  if (hasSpaces) {
    byteTokens = trimmed.split(/\s+/).filter(Boolean);
  } else {
    if (trimmed.length % 8 !== 0) {
      throw new Error("Continuous binary string length must be a multiple of 8 bits.");
    }
    byteTokens = trimmed.match(/.{8}/g) || [];
  }
  const bytes = new Uint8Array(byteTokens.length);
  for (let i = 0; i < byteTokens.length; i++) {
    const t = byteTokens[i];
    if (!/^[01]{1,8}$/.test(t)) {
      throw new Error(`Invalid 8-bit binary byte: "${t}"`);
    }
    bytes[i] = parseInt(t, 2);
  }
  try {
    return textDecoder.decode(bytes);
  } catch {
    throw new Error("Decoded bytes do not form valid UTF-8 text.");
  }
}

/* ── 14. Text Splitter ───────────────────────────────────────────────────── */
export function splitText(
  text = "",
  {
    mode = "delimiter",
    delimiter = ",",
    regexPattern = "",
    chunkSize = 10,
    trimItems = true,
    skipEmpty = true,
    outputFormat = "lines",
  } = {}
) {
  const s = String(text);
  let items = [];
  if (mode === "chunks") {
    const size = Math.max(1, Number(chunkSize) || 1);
    const chars = Array.from(s);
    for (let i = 0; i < chars.length; i += size) {
      items.push(chars.slice(i, i + size).join(""));
    }
  } else if (mode === "regex") {
    if (!regexPattern) items = [s];
    else items = s.split(new RegExp(regexPattern));
  } else if (mode === "lines") {
    items = s.split(/\r?\n/);
  } else if (mode === "words") {
    items = s.trim() ? s.trim().split(/\s+/) : [];
  } else {
    items = delimiter === "" ? Array.from(s) : s.split(delimiter);
  }

  if (trimItems && mode !== "chunks") items = items.map((x) => x.trim());
  if (skipEmpty) items = items.filter((x) => x !== "");

  let output = "";
  if (outputFormat === "numbered") {
    output = items.map((item, idx) => `${idx + 1}. ${item}`).join("\n");
  } else if (outputFormat === "json") {
    output = JSON.stringify(items, null, 2);
  } else if (outputFormat === "csv") {
    output = items
      .map((item) =>
        /[",\n\r]/.test(item) ? `"${item.replace(/"/g, '""')}"` : item
      )
      .join(",");
  } else {
    output = items.join("\n");
  }
  return { items, output };
}

/* ── 15. Character Remover ───────────────────────────────────────────────── */
export function removeCharacters(
  text = "",
  { mode = "custom", chars = "", caseSensitive = true } = {}
) {
  const s = String(text);
  switch (mode) {
    case "digits":
      return s.replace(/[0-9]/g, "");
    case "letters":
      return s.replace(/\p{L}/gu, "");
    case "punctuation":
      return s.replace(/[\p{P}]/gu, "");
    case "symbols":
      return s.replace(/[\p{S}\p{P}]/gu, "");
    case "whitespace":
      return s.replace(/\s+/g, "");
    case "non-ascii":
      return s.replace(/[^\x00-\x7F]/g, "");
    case "vowels":
      return s.replace(/[aeiouAEIOU]/g, "");
    case "custom":
    default: {
      if (!chars) return s;
      const set = new Set(
        Array.from(caseSensitive ? chars : chars.toLowerCase())
      );
      return Array.from(s)
        .filter((ch) => !set.has(caseSensitive ? ch : ch.toLowerCase()))
        .join("");
    }
  }
}

/* ── 16. Character Replacer ──────────────────────────────────────────────── */
export function replaceCharacters(
  text = "",
  { find = "", replaceWith = "", caseSensitive = true, wholeWord = false } = {}
) {
  const s = String(text);
  if (!find) return { output: s, count: 0 };
  const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = wholeWord ? `\\b${escaped}\\b` : escaped;
  const re = new RegExp(pattern, caseSensitive ? "g" : "gi");
  let count = 0;
  const output = s.replace(re, () => {
    count++;
    return replaceWith;
  });
  return { output, count };
}

/* ── 17. Space Remover ───────────────────────────────────────────────────── */
export function removeSpaces(text = "", mode = "collapse") {
  const s = String(text);
  switch (mode) {
    case "collapse":
      return s
        .split(/\r?\n/)
        .map((l) => l.replace(/[ \t]+/g, " ").trim())
        .join("\n");
    case "trim-lines":
      return s
        .split(/\r?\n/)
        .map((l) => l.trim())
        .join("\n");
    case "leading":
      return s
        .split(/\r?\n/)
        .map((l) => l.replace(/^[ \t]+/, ""))
        .join("\n");
    case "trailing":
      return s
        .split(/\r?\n/)
        .map((l) => l.replace(/[ \t]+$/, ""))
        .join("\n");
    case "all-spaces":
      return s.replace(/ /g, "");
    case "all-whitespace":
      return s.replace(/\s+/g, "");
    default:
      return s;
  }
}

/* ── 18. Tabs to Spaces ──────────────────────────────────────────────────── */
export function tabsToSpaces(text = "", { spaces = 4, reverse = false } = {}) {
  const count = Math.max(1, Math.min(16, Number(spaces) || 4));
  const unit = " ".repeat(count);
  const s = String(text);
  if (reverse) {
    return s.replace(new RegExp(unit, "g"), "\t");
  }
  return s.replace(/\t/g, unit);
}

/* ── 19. Duplicate Word Remover ──────────────────────────────────────────── */
export function removeDuplicateWords(
  text = "",
  { mode = "consecutive", caseSensitive = false, preserveLines = true } = {}
) {
  const s = String(text);
  let removedCount = 0;

  if (mode === "consecutive") {
    const lines = preserveLines ? s.split(/\r?\n/) : [s];
    const processed = lines.map((line) => {
      const tokens = line.split(/(\s+)/);
      let prevKey = null;
      const out = [];
      for (const tok of tokens) {
        if (/^\s+$/.test(tok) || tok === "") {
          out.push(tok);
          continue;
        }
        const key = caseSensitive ? tok : tok.toLowerCase();
        if (key === prevKey) {
          removedCount++;
          if (out.length > 0 && /^\s+$/.test(out[out.length - 1])) out.pop();
        } else {
          out.push(tok);
          prevKey = key;
        }
      }
      return out.join("").replace(/[ \t]{2,}/g, " ").trim();
    });
    return { output: processed.join("\n"), removedCount };
  }

  // Global unique words (first occurrence kept)
  const seen = new Set();
  const lines = preserveLines ? s.split(/\r?\n/) : [s];
  const processed = lines.map((line) => {
    const words = line.trim().split(/\s+/).filter(Boolean);
    const out = [];
    for (const w of words) {
      const key = caseSensitive ? w : w.toLowerCase();
      if (seen.has(key)) {
        removedCount++;
      } else {
        seen.add(key);
        out.push(w);
      }
    }
    return out.join(" ");
  });
  return { output: processed.join("\n"), removedCount };
}

/* ── 20. Text Trimmer ────────────────────────────────────────────────────── */
export function trimText(
  text = "",
  { mode = "both-lines", stripChars = "", maxLength = 0 } = {}
) {
  const s = String(text);
  if (mode === "both-global") return s.trim();
  if (mode === "both-lines") {
    return s
      .split(/\r?\n/)
      .map((l) => l.trim())
      .join("\n");
  }
  if (mode === "custom-chars" && stripChars) {
    const escaped = stripChars.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`^[${escaped}]+|[${escaped}]+$`, "g");
    return s
      .split(/\r?\n/)
      .map((l) => l.replace(re, ""))
      .join("\n");
  }
  if (mode === "truncate") {
    const limit = Math.max(0, Number(maxLength) || 0);
    const chars = Array.from(s);
    return chars.length > limit ? chars.slice(0, limit).join("") : s;
  }
  return s.trim();
}

/* ── 21. Reverse Words ───────────────────────────────────────────────────── */
export function reverseWords(text = "", mode = "order") {
  const lines = String(text).split(/\r?\n/);
  if (mode === "each-word") {
    return lines
      .map((line) =>
        line.replace(/\S+/g, (w) => Array.from(w).reverse().join(""))
      )
      .join("\n");
  }
  return lines
    .map((line) =>
      line
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .reverse()
        .join(" ")
    )
    .join("\n");
}

/* ── 22. Comma Inserter ──────────────────────────────────────────────────── */
export function insertCommas(
  text = "",
  { separator = ", ", splitBy = "lines", quote = "none", skipEmpty = true } = {}
) {
  const s = String(text);
  let items = splitBy === "spaces" ? s.trim().split(/\s+/) : s.split(/\r?\n/);
  items = items.map((x) => x.trim());
  if (skipEmpty) items = items.filter(Boolean);

  const wrap = (val) => {
    if (quote === "single") return `'${val.replace(/'/g, "\\'")}'`;
    if (quote === "double") return `"${val.replace(/"/g, '\\"')}"`;
    return val;
  };
  return items.map(wrap).join(separator);
}

/* ── 23. Text Pattern Finder ─────────────────────────────────────────────── */
export function findTextPatterns(
  text = "",
  { pattern = "", isRegex = true, caseSensitive = false, multiline = true } = {}
) {
  const s = String(text);
  if (!pattern) return { matches: [], error: "" };

  try {
    const flags = `g${caseSensitive ? "" : "i"}${multiline ? "m" : ""}`;
    const source = isRegex
      ? pattern
      : pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(source, flags);

    const matches = [];
    let m;
    while ((m = re.exec(s)) !== null) {
      const before = s.slice(0, m.index);
      const lineBreakMatches = before.match(/\n/g);
      const line = lineBreakMatches ? lineBreakMatches.length + 1 : 1;
      const lastNl = before.lastIndexOf("\n");
      const column = m.index - lastNl;

      matches.push({
        match: m[0],
        index: m.index,
        length: m[0].length,
        line,
        column,
        groups: m.slice(1),
      });

      if (m[0].length === 0) {
        re.lastIndex++;
      }
      if (matches.length >= 2000) break;
    }
    return { matches, error: "", truncated: matches.length >= 2000 };
  } catch (err) {
    return { matches: [], error: err.message || "Invalid regular expression." };
  }
}

/* ── 24. Random Sentence Generator (Deterministic Non-AI Corpus) ─────────── */
const CORPORA = {
  general: {
    subjects: ["The curious engineer", "A bright morning breeze", "Our local library", "An experienced traveler", "Every thoughtful student", "The coastal lighthouse", "A quiet garden path", "The community workshop"],
    verbs: ["reveals", "organizes", "accelerates", "protects", "simplifies", "connects", "transforms", "measures"],
    objects: ["hidden patterns in daily routines", "fresh ideas across disciplines", "essential records for future teams", "clear pathways through complex problems", "reliable tools for everyday work", "shared knowledge across borders"],
    endings: ["before sunset.", "with remarkable clarity.", "for everyone involved.", "during the autumn season.", "without extra overhead.", "step by step."],
  },
  tech: {
    subjects: ["The distributed parser", "A lightweight worker thread", "The static site compiler", "Our cryptographic module", "Each validated endpoint", "The local cache layer"],
    verbs: ["processes", "verifies", "compresses", "serializes", "benchmarks", "isolates", "streams", "synchronizes"],
    objects: ["structured JSON payloads", "UTF-8 byte streams", "immutable configuration snapshots", "browser-side hash digests", "validated query parameters", "clean modular components"],
    endings: ["in under five milliseconds.", "without external API calls.", "using deterministic logic.", "with zero memory leaks.", "across all viewport sizes."],
  },
  business: {
    subjects: ["The quarterly operations review", "A dedicated product squad", "Our regional logistics plan", "The customer onboarding flow", "An updated financial forecast", "The cross-functional team"],
    verbs: ["improves", "streamlines", "standardizes", "strengthens", "evaluates", "supports"],
    objects: ["cross-team communication", "delivery predictability", "measurable service quality", "long-term operational resilience", "transparent milestone tracking"],
    endings: ["throughout the fiscal year.", "while reducing manual effort.", "with clear accountability.", "ahead of schedule."],
  },
  academic: {
    subjects: ["Empirical observations", "Longitudinal field studies", "Comparative statistical models", "Recent archival analyses", "Experimental control groups", "Foundational mathematical proofs"],
    verbs: ["demonstrate", "corroborate", "illuminate", "quantify", "contextualize", "refine"],
    objects: ["recurring structural relationships", "variance across sampled cohorts", "historical shifts in methodology", "boundary conditions in discrete systems", "reproducible analytical outcomes"],
    endings: ["under controlled conditions.", "within peer-reviewed literature.", "at high confidence intervals.", "across independent trials."],
  },
};

function secureRandomIndex(max) {
  if (typeof globalThis !== "undefined" && globalThis.crypto?.getRandomValues) {
    const buf = new Uint32Array(1);
    globalThis.crypto.getRandomValues(buf);
    return buf[0] % max;
  }
  return Math.floor(Math.random() * max);
}

export function generateRandomSentences({ count = 5, topic = "general" } = {}) {
  const n = Math.max(1, Math.min(50, Number(count) || 5));
  const bank = CORPORA[topic] || CORPORA.general;
  const sentences = [];
  for (let i = 0; i < n; i++) {
    const s = bank.subjects[secureRandomIndex(bank.subjects.length)];
    const v = bank.verbs[secureRandomIndex(bank.verbs.length)];
    const o = bank.objects[secureRandomIndex(bank.objects.length)];
    const e = bank.endings[secureRandomIndex(bank.endings.length)];
    sentences.push(`${s} ${v} ${o} ${e}`);
  }
  return sentences.join(" ");
}

/* ── 25. ASCII Art Generator (5x7 Bitmap Font) ───────────────────────────── */
const GLYPHS_5X7 = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01111", "10000", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10011", "10101", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
  " ": ["000", "000", "000", "000", "000", "000", "000"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  "_": ["00000", "00000", "00000", "00000", "00000", "00000", "11111"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00010", "00100", "00100", "00000", "00100"],
  ".": ["000", "000", "000", "000", "000", "000", "010"],
  ":": ["000", "010", "010", "000", "010", "010", "000"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
};

export function generateAsciiArt(text = "", { style = "hash", fillChar = "#" } = {}) {
  const clean = String(text).trim().slice(0, 40).toUpperCase();
  if (!clean) return "";
  const ch = (fillChar || "#").slice(0, 1);
  const onChar = style === "block" ? "█" : style === "stars" ? "*" : style === "at" ? "@" : ch;
  const offChar = " ";

  const lines = clean.split(/\r?\n/).slice(0, 5);
  const renderedBlocks = lines.map((line) => {
    const rows = Array.from({ length: 7 }, () => []);
    for (const c of line) {
      const glyph = GLYPHS_5X7[c] || GLYPHS_5X7["?"];
      for (let r = 0; r < 7; r++) {
        rows[r].push(
          glyph[r]
            .split("")
            .map((bit) => (bit === "1" ? onChar : offChar))
            .join("")
        );
      }
    }
    const joined = rows.map((r) => r.join("  "));
    if (style === "boxed") {
      const width = Math.max(...joined.map((l) => l.length));
      const border = "+" + "-".repeat(width + 2) + "+";
      return [border, ...joined.map((l) => `| ${l.padEnd(width, " ")} |`), border].join("\n");
    }
    return joined.join("\n");
  });

  return renderedBlocks.join("\n\n");
}
