/**
 * Pure JavaScript CSV & Data processing utilities (Category I — 19 tools).
 * Full RFC 4180 CSV parser & serializer handling quotes, escaped quotes,
 * embedded newlines, custom delimiters, headers, and malformed input.
 */

/* ── RFC 4180 CSV Parser & Serializer ────────────────────────────────────── */
export function parseCsv(text = "", { delimiter = ",", skipEmptyLines = true } = {}) {
  const s = String(text).replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  if (!s) return [];

  const delim = delimiter === "\\t" ? "\t" : delimiter || ",";
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQuotes) {
      if (ch === '"') {
        if (s[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"' && field === "") {
        inQuotes = true;
      } else if (ch === delim) {
        row.push(field);
        field = "";
      } else if (ch === "\n") {
        row.push(field);
        if (!skipEmptyLines || row.some((c) => c.trim() !== "")) {
          rows.push(row);
        }
        row = [];
        field = "";
      } else {
        field += ch;
      }
    }
  }
  row.push(field);
  if (!skipEmptyLines || row.some((c) => c.trim() !== "")) {
    rows.push(row);
  }
  return rows;
}

export function serializeCsv(rows = [], { delimiter = ",", quoteAll = false } = {}) {
  const delim = delimiter === "\\t" ? "\t" : delimiter || ",";
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const val = cell === null || cell === undefined ? "" : String(cell);
          const mustQuote =
            quoteAll ||
            val.includes('"') ||
            val.includes("\n") ||
            val.includes("\r") ||
            val.includes(delim);
          if (!mustQuote) return val;
          return `"${val.replace(/"/g, '""')}"`;
        })
        .join(delim)
    )
    .join("\n");
}

/* ── 1. CSV to JSON ──────────────────────────────────────────────────────── */
function inferPrimitive(v) {
  const t = v.trim();
  if (t === "true") return true;
  if (t === "false") return false;
  if (t === "null") return null;
  if (t !== "" && /^-?\d+(?:\.\d+)?$/.test(t) && Math.abs(Number(t)) <= Number.MAX_SAFE_INTEGER) {
    return Number(t);
  }
  return v;
}

export function csvToJson(csvText = "", { delimiter = ",", hasHeader = true, inferTypes = false, indent = 2 } = {}) {
  const rows = parseCsv(csvText, { delimiter });
  if (rows.length === 0) return "[]";

  if (!hasHeader) {
    const out = inferTypes ? rows.map((r) => r.map(inferPrimitive)) : rows;
    return JSON.stringify(out, null, indent);
  }

  const headers = rows[0].map((h, i) => h.trim() || `column_${i + 1}`);
  const objs = rows.slice(1).map((r) => {
    const obj = {};
    for (let i = 0; i < headers.length; i++) {
      const raw = r[i] ?? "";
      obj[headers[i]] = inferTypes ? inferPrimitive(raw) : raw;
    }
    return obj;
  });
  return JSON.stringify(objs, null, indent);
}

/* ── 2. JSON to CSV ──────────────────────────────────────────────────────── */
function flattenObj(obj, prefix = "", out = {}) {
  if (obj === null || typeof obj !== "object" || Array.isArray(obj)) {
    out[prefix || "value"] = Array.isArray(obj) ? JSON.stringify(obj) : obj;
    return out;
  }
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      flattenObj(v, key, out);
    } else {
      out[key] = Array.isArray(v) ? JSON.stringify(v) : v;
    }
  }
  return out;
}

export function jsonToCsv(jsonStr = "", { delimiter = ",", quoteAll = false } = {}) {
  if (!String(jsonStr).trim()) return "";
  const data = JSON.parse(jsonStr);
  const arr = Array.isArray(data) ? data : [data];
  if (arr.length === 0) return "";

  if (arr.every((x) => Array.isArray(x))) {
    return serializeCsv(arr, { delimiter, quoteAll });
  }

  const flattened = arr.map((item) =>
    item && typeof item === "object" ? flattenObj(item) : { value: item }
  );
  const headers = [];
  const seen = new Set();
  for (const row of flattened) {
    for (const k of Object.keys(row)) {
      if (!seen.has(k)) {
        seen.add(k);
        headers.push(k);
      }
    }
  }
  const rows = [headers, ...flattened.map((obj) => headers.map((h) => obj[h] ?? ""))];
  return serializeCsv(rows, { delimiter, quoteAll });
}

/* ── 3. CSV Duplicate Remover ────────────────────────────────────────────── */
export function removeCsvDuplicates(csvText = "", { delimiter = ",", hasHeader = true, keyColumn = "", caseSensitive = true } = {}) {
  const rows = parseCsv(csvText, { delimiter });
  if (rows.length === 0) return { output: "", removedCount: 0, remainingCount: 0 };

  const header = hasHeader ? rows[0] : null;
  const body = hasHeader ? rows.slice(1) : rows;
  let colIdx = -1;
  if (keyColumn !== "" && keyColumn !== null && keyColumn !== undefined) {
    if (header && header.includes(keyColumn)) colIdx = header.indexOf(keyColumn);
    else if (/^\d+$/.test(String(keyColumn))) colIdx = Number(keyColumn);
  }

  const seen = new Set();
  const kept = [];
  for (const r of body) {
    const rawKey = colIdx >= 0 ? (r[colIdx] ?? "") : JSON.stringify(r);
    const key = caseSensitive ? rawKey : rawKey.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      kept.push(r);
    }
  }
  const outRows = header ? [header, ...kept] : kept;
  return {
    output: serializeCsv(outRows, { delimiter }),
    removedCount: body.length - kept.length,
    remainingCount: kept.length,
  };
}

/* ── 4. CSV Merger ───────────────────────────────────────────────────────── */
export function mergeCsvInputs(csvTexts = [], { delimiter = ",", unionHeaders = true } = {}) {
  const parsedList = csvTexts.map((t) => parseCsv(t, { delimiter })).filter((r) => r.length > 0);
  if (parsedList.length === 0) return { output: "", rowCount: 0 };

  if (!unionHeaders) {
    const baseHeader = parsedList[0][0];
    const combined = [baseHeader];
    for (const rows of parsedList) {
      for (const r of rows.slice(1)) combined.push(r);
    }
    return { output: serializeCsv(combined, { delimiter }), rowCount: combined.length - 1 };
  }

  const allHeaders = [];
  const headerSet = new Set();
  for (const rows of parsedList) {
    for (const h of rows[0]) {
      if (!headerSet.has(h)) {
        headerSet.add(h);
        allHeaders.push(h);
      }
    }
  }
  const mergedRows = [allHeaders];
  for (const rows of parsedList) {
    const localHeaders = rows[0];
    for (const r of rows.slice(1)) {
      const map = new Map();
      localHeaders.forEach((h, idx) => map.set(h, r[idx] ?? ""));
      mergedRows.push(allHeaders.map((h) => map.get(h) ?? ""));
    }
  }
  return { output: serializeCsv(mergedRows, { delimiter }), rowCount: mergedRows.length - 1 };
}

/* ── 5. CSV Splitter ─────────────────────────────────────────────────────── */
export function splitCsv(csvText = "", { delimiter = ",", mode = "rows", chunkSize = 10, columnName = "", hasHeader = true } = {}) {
  const rows = parseCsv(csvText, { delimiter });
  if (rows.length === 0) return [];
  const header = hasHeader ? rows[0] : null;
  const body = hasHeader ? rows.slice(1) : rows;
  const chunks = [];

  if (mode === "column" && header) {
    const colIdx = header.indexOf(columnName);
    if (colIdx === -1) throw new Error(`Column "${columnName}" not found in CSV headers.`);
    const groups = new Map();
    for (const r of body) {
      const val = r[colIdx] ?? "(empty)";
      if (!groups.has(val)) groups.set(val, []);
      groups.get(val).push(r);
    }
    for (const [val, grpRows] of groups.entries()) {
      const safeName = String(val).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 32) || "group";
      chunks.push({
        name: `${safeName}.csv`,
        rowCount: grpRows.length,
        csv: serializeCsv(header ? [header, ...grpRows] : grpRows, { delimiter }),
      });
    }
    return chunks;
  }

  const size = Math.max(1, Number(chunkSize) || 10);
  for (let i = 0; i < body.length; i += size) {
    const part = body.slice(i, i + size);
    const outRows = header ? [header, ...part] : part;
    chunks.push({
      name: `part_${Math.floor(i / size) + 1}.csv`,
      rowCount: part.length,
      csv: serializeCsv(outRows, { delimiter }),
    });
  }
  return chunks;
}

/* ── 6. CSV Cleaner ──────────────────────────────────────────────────────── */
export function cleanCsv(csvText = "", { delimiter = ",", trimCells = true, dropEmptyRows = true, normalizeCols = true } = {}) {
  const rows = parseCsv(csvText, { delimiter, skipEmptyLines: false });
  let cleaned = rows.map((r) =>
    r.map((cell) => {
      let c = cell.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");
      return trimCells ? c.trim() : c;
    })
  );
  if (dropEmptyRows) {
    cleaned = cleaned.filter((r) => r.some((c) => c !== ""));
  }
  if (normalizeCols && cleaned.length > 0) {
    const targetCols = cleaned[0].length;
    cleaned = cleaned.map((r) => {
      if (r.length === targetCols) return r;
      if (r.length > targetCols) return r.slice(0, targetCols);
      return [...r, ...new Array(targetCols - r.length).fill("")];
    });
  }
  return {
    output: serializeCsv(cleaned, { delimiter }),
    rowCount: cleaned.length,
    colCount: cleaned[0]?.length || 0,
  };
}

/* ── 7. CSV Column Extractor ─────────────────────────────────────────────── */
export function extractCsvColumns(csvText = "", selectedColumns = [], { delimiter = ",", hasHeader = true } = {}) {
  const rows = parseCsv(csvText, { delimiter });
  if (rows.length === 0) return "";
  const indices = selectedColumns
    .map((col) => {
      if (typeof col === "number") return col;
      if (hasHeader) return rows[0].indexOf(col);
      return /^\d+$/.test(String(col)) ? Number(col) : -1;
    })
    .filter((i) => i >= 0);

  if (indices.length === 0) throw new Error("Select at least one valid column.");
  const extracted = rows.map((r) => indices.map((i) => r[i] ?? ""));
  return serializeCsv(extracted, { delimiter });
}

/* ── 9. Random Data Generator (CSPRNG) ───────────────────────────────────── */
const FIRST_NAMES = ["Aarav", "Elena", "Liam", "Maya", "Noah", "Priya", "Sophia", "Lucas", "Aria", "Ethan"];
const LAST_NAMES = ["Patel", "Chen", "Smith", "Garcia", "Kim", "Müller", "Silva", "Johnson", "Nair", "Taylor"];
const CITIES = ["San Francisco", "London", "Bengaluru", "Toronto", "Berlin", "Tokyo", "Sydney", "Singapore"];
const COUNTRIES = ["United States", "United Kingdom", "India", "Canada", "Germany", "Japan", "Australia", "Singapore"];

function randInt(max) {
  if (typeof globalThis !== "undefined" && globalThis.crypto?.getRandomValues) {
    const buf = new Uint32Array(1);
    globalThis.crypto.getRandomValues(buf);
    return buf[0] % max;
  }
  return Math.floor(Math.random() * max);
}

export function generateRandomDataset(schema = [], { count = 10, format = "json", tableName = "records" } = {}) {
  const n = Math.max(1, Math.min(500, Number(count) || 10));
  if (!schema.length) throw new Error("Add at least one field to the schema.");

  const rows = [];
  for (let i = 0; i < n; i++) {
    const rec = {};
    const first = FIRST_NAMES[randInt(FIRST_NAMES.length)];
    const last = LAST_NAMES[randInt(LAST_NAMES.length)];

    for (const f of schema) {
      const name = f.name.trim() || "field";
      switch (f.type) {
        case "uuid":
          rec[name] = globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `${Date.now()}-${i}-${randInt(9999)}`;
          break;
        case "fullName":
          rec[name] = `${first} ${last}`;
          break;
        case "email":
          rec[name] = `${first.toLowerCase()}.${last.toLowerCase()}${randInt(99)}@example.com`;
          break;
        case "integer":
          rec[name] = randInt(10000);
          break;
        case "float":
          rec[name] = Number((randInt(10000) / 100).toFixed(2));
          break;
        case "boolean":
          rec[name] = randInt(2) === 1;
          break;
        case "date": {
          const d = new Date(Date.now() - randInt(365 * 5) * 86400000);
          rec[name] = d.toISOString().slice(0, 10);
          break;
        }
        case "city":
          rec[name] = CITIES[randInt(CITIES.length)];
          break;
        case "country":
          rec[name] = COUNTRIES[randInt(COUNTRIES.length)];
          break;
        case "phone":
          rec[name] = `+1-555-${String(100 + randInt(900))}-${String(1000 + randInt(9000))}`;
          break;
        default:
          rec[name] = `item_${i + 1}`;
      }
    }
    rows.push(rec);
  }

  if (format === "csv") {
    return jsonToCsv(JSON.stringify(rows));
  }
  if (format === "sql") {
    const cols = schema.map((f) => f.name.trim() || "field");
    return rows
      .map((r) => {
        const vals = cols.map((c) => {
          const v = r[c];
          if (typeof v === "number" || typeof v === "boolean") return String(v);
          return `'${String(v).replace(/'/g, "''")}'`;
        });
        return `INSERT INTO ${tableName} (${cols.join(", ")}) VALUES (${vals.join(", ")});`;
      })
      .join("\n");
  }
  return JSON.stringify(rows, null, 2);
}

/* ── 10, 11, 12. Number Sorter, Filter, List Generator ───────────────────── */
export function parseNumbers(input = "") {
  return String(input)
    .trim()
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map((t) => {
      const n = Number(t);
      if (!Number.isFinite(n)) throw new Error(`Invalid number: "${t}"`);
      return n;
    });
}

export function sortNumbers(input = "", { order = "asc", unique = false, separator = "\n" } = {}) {
  let nums = parseNumbers(input);
  if (unique) nums = Array.from(new Set(nums));
  nums.sort((a, b) => (order === "desc" ? b - a : a - b));
  return { numbers: nums, output: nums.join(separator) };
}

function isPrime(n) {
  if (!Number.isInteger(n) || n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

export function filterNumbers(input = "", { condition = "gt", thresholdA = 0, thresholdB = 100, separator = "\n" } = {}) {
  const nums = parseNumbers(input);
  const a = Number(thresholdA);
  const b = Number(thresholdB);
  const filtered = nums.filter((n) => {
    switch (condition) {
      case "gt": return n > a;
      case "gte": return n >= a;
      case "lt": return n < a;
      case "lte": return n <= a;
      case "eq": return n === a;
      case "between": return n >= Math.min(a, b) && n <= Math.max(a, b);
      case "even": return Number.isInteger(n) && n % 2 === 0;
      case "odd": return Number.isInteger(n) && Math.abs(n % 2) === 1;
      case "prime": return isPrime(n);
      case "positive": return n > 0;
      case "negative": return n < 0;
      case "integer": return Number.isInteger(n);
      default: return true;
    }
  });
  return { numbers: filtered, output: filtered.join(separator), removedCount: nums.length - filtered.length };
}

export function generateNumberList({ start = 1, end = 20, step = 1, padZero = 0, prefix = "", suffix = "", separator = "\n" } = {}) {
  const s = Number(start), e = Number(end), st = Number(step);
  if (!Number.isFinite(s) || !Number.isFinite(e) || !Number.isFinite(st) || st === 0) {
    throw new Error("Start, end, and non-zero step must be valid finite numbers.");
  }
  if ((e > s && st < 0) || (e < s && st > 0)) {
    throw new Error("Step direction does not move from start toward end.");
  }
  const estimated = Math.floor(Math.abs((e - s) / st)) + 1;
  if (estimated > 50000) throw new Error("Generated list exceeds 50,000 numbers limit.");

  const pad = Math.max(0, Math.min(20, Number(padZero) || 0));
  const out = [];
  for (let i = 0; i < estimated; i++) {
    const val = Number((s + i * st).toPrecision(12));
    if ((st > 0 && val > e + 1e-12) || (st < 0 && val < e - 1e-12)) break;
    const str = pad > 0 && Number.isInteger(val) && val >= 0 ? String(val).padStart(pad, "0") : String(val);
    out.push(`${prefix}${str}${suffix}`);
  }
  return out.join(separator);
}

/* ── 13. Email Address Extractor ─────────────────────────────────────────── */
export function extractEmails(text = "", { deduplicate = true, sort = true } = {}) {
  const matches = String(text).match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
  let list = matches.map((m) => m.trim());
  if (deduplicate) {
    const seen = new Set();
    list = list.filter((e) => {
      const k = e.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }
  if (sort) list.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
  return { emails: list, output: list.join("\n") };
}

/* ── 14. Empty Row Remover ───────────────────────────────────────────────── */
export function removeEmptyDataRows(text = "", { delimiter = ",", treatDelimiterOnlyAsEmpty = true } = {}) {
  const lines = String(text).split(/\r?\n/);
  const delim = delimiter === "\\t" ? "\t" : delimiter || ",";
  const kept = lines.filter((line) => {
    if (line.trim() === "") return false;
    if (treatDelimiterOnlyAsEmpty) {
      const cells = line.split(delim);
      return cells.some((c) => c.trim() !== "");
    }
    return true;
  });
  return {
    output: kept.join("\n"),
    removedCount: lines.length - kept.length,
    remainingCount: kept.length,
  };
}

/* ── 15. URL List Cleaner ────────────────────────────────────────────────── */
const TRACKING_PARAMS = new Set([
  "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
  "fbclid", "gclid", "mc_cid", "mc_eid", "ref",
]);

export function cleanUrlList(
  text = "",
  { deduplicate = true, stripTracking = true, stripTrailingSlash = false, sort = true, extractFromText = true } = {}
) {
  const rawTokens = extractFromText
    ? String(text).match(/https?:\/\/[^\s"'<>]+/gi) || []
    : String(text).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  const valid = [];
  const invalid = [];
  const seen = new Set();

  for (const raw of rawTokens) {
    try {
      const u = new URL(raw.trim());
      if (u.protocol !== "http:" && u.protocol !== "https:") {
        invalid.push(raw);
        continue;
      }
      if (stripTracking) {
        for (const key of Array.from(u.searchParams.keys())) {
          if (TRACKING_PARAMS.has(key.toLowerCase()) || key.toLowerCase().startsWith("utm_")) {
            u.searchParams.delete(key);
          }
        }
      }
      let out = u.toString();
      if (stripTrailingSlash && u.pathname.length > 1 && out.endsWith("/")) {
        out = out.slice(0, -1);
      }
      if (deduplicate) {
        if (seen.has(out)) continue;
        seen.add(out);
      }
      valid.push(out);
    } catch {
      invalid.push(raw);
    }
  }

  if (sort) valid.sort((a, b) => a.localeCompare(b));
  return { urls: valid, invalid, output: valid.join("\n") };
}

/* ── 16 & 17. JSON <-> XML ───────────────────────────────────────────────── */
function escapeXmlText(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

function sanitizeTagName(name) {
  const clean = String(name).replace(/[^A-Za-z0-9_.-]/g, "_");
  return /^[A-Za-z_]/.test(clean) ? clean : `item_${clean}`;
}

export function jsonToXml(jsonStr = "", { rootName = "root", itemName = "item", indent = 2 } = {}) {
  if (!String(jsonStr).trim()) return "";
  const parsed = JSON.parse(jsonStr);
  const unit = " ".repeat(Math.max(1, Number(indent) || 2));

  const renderNode = (val, tag, depth) => {
    const t = sanitizeTagName(tag);
    const pad = unit.repeat(depth);
    if (val === null || val === undefined) {
      return `${pad}<${t} />`;
    }
    if (Array.isArray(val)) {
      return val.map((el) => renderNode(el, itemName, depth)).join("\n");
    }
    if (typeof val === "object") {
      const entries = Object.entries(val);
      if (entries.length === 0) return `${pad}<${t} />`;
      const children = entries
        .map(([k, v]) => {
          if (Array.isArray(v)) {
            const inner = v.map((el) => renderNode(el, itemName, depth + 2)).join("\n");
            return `${unit.repeat(depth + 1)}<${sanitizeTagName(k)}>\n${inner}\n${unit.repeat(depth + 1)}</${sanitizeTagName(k)}>`;
          }
          return renderNode(v, k, depth + 1);
        })
        .join("\n");
      return `${pad}<${t}>\n${children}\n${pad}</${t}>`;
    }
    return `${pad}<${t}>${escapeXmlText(val)}</${t}>`;
  };

  if (Array.isArray(parsed)) {
    const body = parsed.map((el) => renderNode(el, itemName, 1)).join("\n");
    const r = sanitizeTagName(rootName);
    return `<?xml version="1.0" encoding="UTF-8"?>\n<${r}>\n${body}\n</${r}>`;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n${renderNode(parsed, rootName, 0)}`;
}

export function xmlToJson(xmlStr = "", { indent = 2 } = {}) {
  const s = String(xmlStr).trim();
  if (!s) return "";
  const stripped = s
    .replace(/<\?[\s\S]*?\?>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<!DOCTYPE[^>]*>/gi, "")
    .trim();

  const tokens = stripped.match(/<!\[CDATA\[[\s\S]*?\]\]>|<[^>]+>|[^<]+/g) || [];
  const root = { name: "__root__", children: {}, text: "" };
  const stack = [root];

  const decodeXml = (v) =>
    v
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&amp;/g, "&");

  const attachChild = (parent, name, value) => {
    if (parent.children[name] === undefined) parent.children[name] = value;
    else if (Array.isArray(parent.children[name])) parent.children[name].push(value);
    else parent.children[name] = [parent.children[name], value];
  };

  const finalizeNode = (node) => {
    const keys = Object.keys(node.children);
    const hasAttrs = node.attrs && Object.keys(node.attrs).length > 0;
    const t = node.text.trim();
    if (keys.length === 0 && !hasAttrs) return t;
    const out = {};
    if (hasAttrs) out["@attributes"] = node.attrs;
    for (const k of keys) out[k] = node.children[k];
    if (t) out["#text"] = t;
    return out;
  };

  for (const tok of tokens) {
    if (tok.startsWith("<![CDATA[")) {
      stack[stack.length - 1].text += tok.slice(9, -3);
      continue;
    }
    if (!tok.startsWith("<")) {
      stack[stack.length - 1].text += decodeXml(tok);
      continue;
    }
    if (tok.startsWith("</")) {
      const closeName = tok.slice(2, -1).trim();
      const finished = stack.pop();
      if (!finished || finished.name !== closeName) {
        throw new Error(`Mismatched XML closing tag </${closeName}>.`);
      }
      attachChild(stack[stack.length - 1], finished.name, finalizeNode(finished));
      continue;
    }
    const selfClose = tok.trimEnd().endsWith("/>");
    const inner = tok.slice(1, selfClose ? -2 : -1).trim();
    const spaceIdx = inner.search(/\s/);
    const tagName = spaceIdx === -1 ? inner : inner.slice(0, spaceIdx);
    const attrStr = spaceIdx === -1 ? "" : inner.slice(spaceIdx + 1);
    const attrs = {};
    const attrRe = /([A-Za-z_:][A-Za-z0-9._:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
    let am;
    while ((am = attrRe.exec(attrStr)) !== null) {
      attrs[am[1]] = decodeXml(am[2] ?? am[3] ?? "");
    }
    const node = { name: tagName, attrs, children: {}, text: "" };
    if (selfClose) {
      attachChild(stack[stack.length - 1], tagName, finalizeNode(node));
    } else {
      stack.push(node);
    }
  }

  if (stack.length !== 1) throw new Error(`Unclosed XML tag <${stack[stack.length - 1].name}>.`);
  return JSON.stringify(root.children, null, indent);
}

/* ── 18. CSV Formatter ───────────────────────────────────────────────────── */
export function formatCsv(csvText = "", { inDelimiter = ",", outDelimiter = ",", quoteAll = false, alignColumns = false } = {}) {
  const rows = parseCsv(csvText, { delimiter: inDelimiter });
  if (rows.length === 0) return "";
  if (alignColumns) {
    const colCount = Math.max(...rows.map((r) => r.length));
    const widths = new Array(colCount).fill(0);
    for (const r of rows) {
      for (let c = 0; c < colCount; c++) {
        widths[c] = Math.max(widths[c], (r[c] ?? "").length);
      }
    }
    return rows
      .map((r) =>
        Array.from({ length: colCount }, (_, c) => (r[c] ?? "").padEnd(widths[c], " ")).join(` ${outDelimiter === "\\t" ? "\t" : outDelimiter} `)
      )
      .join("\n");
  }
  return serializeCsv(rows, { delimiter: outDelimiter, quoteAll });
}

/* ── 19. Sample Size Calculator (Cochran + FPC) ──────────────────────────── */
const Z_SCORES = {
  80: 1.2816,
  85: 1.4395,
  90: 1.6449,
  95: 1.96,
  98: 2.3263,
  99: 2.5758,
};

export function calculateSampleSize({
  confidenceLevel = 95,
  marginOfErrorPercent = 5,
  populationProportionPercent = 50,
  populationSize = null,
} = {}) {
  const z = Z_SCORES[Number(confidenceLevel)];
  if (!z) throw new Error("Choose a standard confidence level (80, 85, 90, 95, 98, or 99%).");
  const e = Number(marginOfErrorPercent) / 100;
  const p = Number(populationProportionPercent) / 100;
  if (!Number.isFinite(e) || e <= 0 || e >= 1) throw new Error("Margin of error must be between 0.01% and 99%.");
  if (!Number.isFinite(p) || p <= 0 || p >= 1) throw new Error("Population proportion must be between 1% and 99%.");

  const n0 = (z * z * p * (1 - p)) / (e * e);
  let sampleSize = Math.ceil(n0);
  if (populationSize !== null && populationSize !== "" && Number(populationSize) > 0) {
    const N = Number(populationSize);
    if (!Number.isFinite(N) || N < 1) throw new Error("Population size must be at least 1.");
    sampleSize = Math.ceil(n0 / (1 + (n0 - 1) / N));
  }
  return {
    sampleSize,
    unlimitedSampleSize: Math.ceil(n0),
    zScore: z,
  };
}
