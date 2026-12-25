/**
 * Pure JavaScript developer utilities (Category B).
 * No eval(), no XSS, browser-safe and Node-testable.
 */

/* ── 1 & 2. XML Validator & Formatter ────────────────────────────────────── */
const XML_NAME_RE = /^[A-Za-z_:][A-Za-z0-9._:-]*$/;

export function validateXml(xml = "") {
  const s = String(xml);
  if (!s.trim()) return { valid: false, error: "XML input is empty.", line: 1, column: 1 };

  // Use browser DOMParser if available for strict XML check
  if (typeof globalThis !== "undefined" && typeof globalThis.DOMParser === "function") {
    try {
      const doc = new globalThis.DOMParser().parseFromString(s, "application/xml");
      const errNode = doc.querySelector("parsererror");
      if (errNode) {
        return { valid: false, error: errNode.textContent.trim().split("\n")[0] || "Invalid XML.", line: null, column: null };
      }
    } catch {
      // fall through to structural validator
    }
  }

  let i = 0;
  let line = 1;
  let col = 1;
  const advance = (count = 1) => {
    for (let k = 0; k < count && i < s.length; k++) {
      if (s[i] === "\n") {
        line++;
        col = 1;
      } else {
        col++;
      }
      i++;
    }
  };

  const stack = [];
  let rootCount = 0;

  while (i < s.length) {
    if (s[i] === "<") {
      if (s.startsWith("<!--", i)) {
        const end = s.indexOf("-->", i + 4);
        if (end === -1) return { valid: false, error: "Unclosed XML comment <!--", line, column: col };
        advance(end + 3 - i);
      } else if (s.startsWith("<![CDATA[", i)) {
        const end = s.indexOf("]]>", i + 9);
        if (end === -1) return { valid: false, error: "Unclosed CDATA section", line, column: col };
        advance(end + 3 - i);
      } else if (s.startsWith("<?", i)) {
        const end = s.indexOf("?>", i + 2);
        if (end === -1) return { valid: false, error: "Unclosed processing instruction <?", line, column: col };
        advance(end + 2 - i);
      } else if (s.startsWith("<!DOCTYPE", i) || s.startsWith("<!doctype", i)) {
        const end = s.indexOf(">", i + 9);
        if (end === -1) return { valid: false, error: "Unclosed DOCTYPE declaration", line, column: col };
        advance(end + 1 - i);
      } else if (s.startsWith("</", i)) {
        const tagLine = line;
        const tagCol = col;
        advance(2);
        const end = s.indexOf(">", i);
        if (end === -1) return { valid: false, error: "Unclosed closing tag", line: tagLine, column: tagCol };
        const name = s.slice(i, end).trim();
        if (!XML_NAME_RE.test(name)) {
          return { valid: false, error: `Invalid closing tag name "${name}"`, line: tagLine, column: tagCol };
        }
        const open = stack.pop();
        if (!open) {
          return { valid: false, error: `Unexpected closing tag </${name}>`, line: tagLine, column: tagCol };
        }
        if (open.name !== name) {
          return {
            valid: false,
            error: `Mismatched closing tag </${name}>; expected </${open.name}> (opened at line ${open.line})`,
            line: tagLine,
            column: tagCol,
          };
        }
        advance(end + 1 - i);
      } else {
        const tagLine = line;
        const tagCol = col;
        advance(1);
        // Parse tag until unquoted >
        let quote = null;
        let content = "";
        let closed = false;
        while (i < s.length) {
          const ch = s[i];
          if (quote) {
            if (ch === quote) quote = null;
            content += ch;
            advance(1);
          } else if (ch === '"' || ch === "'") {
            quote = ch;
            content += ch;
            advance(1);
          } else if (ch === "<") {
            return { valid: false, error: "Unexpected '<' inside tag", line, column: col };
          } else if (ch === ">") {
            advance(1);
            closed = true;
            break;
          } else {
            content += ch;
            advance(1);
          }
        }
        if (!closed || quote) {
          return { valid: false, error: "Unclosed start tag or attribute quote", line: tagLine, column: tagCol };
        }
        const selfClosing = content.trimEnd().endsWith("/");
        const body = selfClosing ? content.trimEnd().slice(0, -1).trim() : content.trim();
        const spaceIdx = body.search(/\s/);
        const name = spaceIdx === -1 ? body : body.slice(0, spaceIdx);
        if (!XML_NAME_RE.test(name)) {
          return { valid: false, error: `Invalid tag name "${name}"`, line: tagLine, column: tagCol };
        }
        if (stack.length === 0) rootCount++;
        if (rootCount > 1) {
          return { valid: false, error: "Multiple root XML elements found", line: tagLine, column: tagCol };
        }
        if (!selfClosing) stack.push({ name, line: tagLine });
      }
    } else {
      if (stack.length === 0 && !/\s/.test(s[i])) {
        return { valid: false, error: "Text content outside root element", line, column: col };
      }
      advance(1);
    }
  }

  if (stack.length > 0) {
    const unclosed = stack[stack.length - 1];
    return { valid: false, error: `Unclosed tag <${unclosed.name}>`, line: unclosed.line, column: 1 };
  }
  if (rootCount === 0) {
    return { valid: false, error: "No root XML element found.", line: 1, column: 1 };
  }
  return { valid: true, error: "", line: null, column: null };
}

export function formatXml(xml = "", { indent = 2 } = {}) {
  const check = validateXml(xml);
  if (!check.valid) {
    const loc = check.line ? ` (line ${check.line})` : "";
    throw new Error(`${check.error}${loc}`);
  }

  const unit = indent === "tab" ? "\t" : " ".repeat(Math.max(1, Number(indent) || 2));
  const tokens = xml.trim().match(/<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\?[\s\S]*?\?>|<[^>]+>|[^<]+/g) || [];
  const out = [];
  let depth = 0;

  for (let idx = 0; idx < tokens.length; idx++) {
    const tok = tokens[idx];
    if (!tok.startsWith("<")) {
      const trimmed = tok.trim();
      if (trimmed) out.push(unit.repeat(depth) + trimmed);
      continue;
    }

    if (tok.startsWith("</")) {
      depth = Math.max(0, depth - 1);
      out.push(unit.repeat(depth) + tok.trim());
    } else if (tok.startsWith("<?") || tok.startsWith("<!") || tok.trimEnd().endsWith("/>")) {
      out.push(unit.repeat(depth) + tok.trim());
    } else {
      // Compact <tag>text</tag> on a single line if short text node follows
      const next = tokens[idx + 1];
      const after = tokens[idx + 2];
      if (
        next &&
        !next.startsWith("<") &&
        !next.includes("\n") &&
        next.trim().length > 0 &&
        next.trim().length < 80 &&
        after &&
        after.startsWith("</")
      ) {
        out.push(unit.repeat(depth) + tok.trim() + next.trim() + after.trim());
        idx += 2;
      } else {
        out.push(unit.repeat(depth) + tok.trim());
        depth++;
      }
    }
  }
  return out.join("\n");
}

/* ── 3. HTML Formatter ───────────────────────────────────────────────────── */
const VOID_TAGS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input",
  "link", "meta", "param", "source", "track", "wbr",
]);

export function formatHtml(html = "", { indent = 2 } = {}) {
  const s = String(html).trim();
  if (!s) return "";
  const unit = indent === "tab" ? "\t" : " ".repeat(Math.max(1, Number(indent) || 2));
  const tokens = s.match(/<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<pre[\s\S]*?<\/pre>|<[^>]+>|[^<]+/gi) || [];
  const lines = [];
  let depth = 0;

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (!tok.startsWith("<")) {
      const txt = tok.replace(/\s+/g, " ").trim();
      if (txt) lines.push(unit.repeat(depth) + txt);
      continue;
    }
    if (/^<!--|^<!doctype/i.test(tok)) {
      lines.push(unit.repeat(depth) + tok.trim());
      continue;
    }
    if (/^<(script|style|pre)\b/i.test(tok)) {
      lines.push(unit.repeat(depth) + tok.trim());
      continue;
    }
    if (tok.startsWith("</")) {
      depth = Math.max(0, depth - 1);
      lines.push(unit.repeat(depth) + tok.trim());
      continue;
    }
    const tagMatch = tok.match(/^<\s*([a-zA-Z0-9-]+)/);
    const tagName = tagMatch ? tagMatch[1].toLowerCase() : "";
    const isSelf = tok.trimEnd().endsWith("/>") || VOID_TAGS.has(tagName);
    const next = tokens[i + 1];
    const after = tokens[i + 2];
    if (
      !isSelf &&
      next &&
      !next.startsWith("<") &&
      !next.includes("\n") &&
      next.trim().length > 0 &&
      next.trim().length < 70 &&
      after &&
      after.toLowerCase().startsWith(`</${tagName}`)
    ) {
      lines.push(unit.repeat(depth) + tok.trim() + next.trim() + after.trim());
      i += 2;
    } else {
      lines.push(unit.repeat(depth) + tok.trim());
      if (!isSelf) depth++;
    }
  }
  return lines.join("\n");
}

/* ── 4 & 13. CSS Minifier & Beautifier ───────────────────────────────────── */
export function minifyCss(css = "") {
  const s = String(css);
  if (!s.trim()) return "";
  let out = "";
  let i = 0;
  while (i < s.length) {
    if (s[i] === '"' || s[i] === "'") {
      const q = s[i];
      let str = q;
      i++;
      while (i < s.length) {
        str += s[i];
        if (s[i] === "\\" && i + 1 < s.length) {
          i++;
          str += s[i];
        } else if (s[i] === q) {
          i++;
          break;
        }
        i++;
      }
      out += str;
    } else if (s[i] === "/" && s[i + 1] === "*") {
      const end = s.indexOf("*/", i + 2);
      i = end === -1 ? s.length : end + 2;
    } else {
      out += s[i];
      i++;
    }
  }
  return out
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>~])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}

export function beautifyCss(css = "", { indent = 2 } = {}) {
  const min = minifyCss(css);
  if (!min) return "";
  const unit = indent === "tab" ? "\t" : " ".repeat(Math.max(1, Number(indent) || 2));
  let out = "";
  let depth = 0;
  let quote = null;

  for (let i = 0; i < min.length; i++) {
    const ch = min[i];
    if (quote) {
      out += ch;
      if (ch === "\\" && i + 1 < min.length) {
        out += min[++i];
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
    } else if (ch === "{") {
      out = out.trimEnd() + " {\n";
      depth++;
      out += unit.repeat(depth);
    } else if (ch === "}") {
      depth = Math.max(0, depth - 1);
      out = out.trimEnd() + "\n" + unit.repeat(depth) + "}\n" + (depth === 0 ? "\n" : unit.repeat(depth));
    } else if (ch === ";") {
      out += ";\n" + unit.repeat(depth);
    } else if (ch === ":" && depth > 0) {
      out += ": ";
    } else if (ch === ",") {
      out += depth === 0 ? ",\n" + unit.repeat(depth) : ", ";
    } else {
      out += ch;
    }
  }
  return out.replace(/\n{3,}/g, "\n\n").trim();
}

/* ── 5 & 16. JavaScript Minifier & Beautifier ────────────────────────────── */
function tokenizeJs(code) {
  const tokens = [];
  let i = 0;
  const s = String(code);
  const regexAllowedAfter = new Set([
    "(", "[", "{", ",", ";", ":", "=", "!", "?", "&", "|", "+", "-", "*", "%", "<", ">", "~", "^",
    "return", "typeof", "throw", "case", "delete", "void", "in", "of", "instanceof", "else", "yield", "await",
  ]);

  const lastSigToken = () => {
    for (let k = tokens.length - 1; k >= 0; k--) {
      if (tokens[k].type !== "ws" && tokens[k].type !== "comment") return tokens[k];
    }
    return null;
  };

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      let ws = ch;
      i++;
      while (i < s.length && /\s/.test(s[i])) ws += s[i++];
      tokens.push({ type: "ws", value: ws });
      continue;
    }
    if (ch === "/" && s[i + 1] === "/") {
      let c = "//";
      i += 2;
      while (i < s.length && s[i] !== "\n") c += s[i++];
      tokens.push({ type: "comment", value: c, line: true });
      continue;
    }
    if (ch === "/" && s[i + 1] === "*") {
      const end = s.indexOf("*/", i + 2);
      const val = end === -1 ? s.slice(i) : s.slice(i, end + 2);
      i = end === -1 ? s.length : end + 2;
      tokens.push({ type: "comment", value: val, line: false });
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      const q = ch;
      let val = q;
      i++;
      while (i < s.length) {
        val += s[i];
        if (s[i] === "\\" && i + 1 < s.length) {
          i++;
          val += s[i];
        } else if (s[i] === q) {
          i++;
          break;
        }
        i++;
      }
      tokens.push({ type: "string", value: val });
      continue;
    }
    if (ch === "/") {
      const prev = lastSigToken();
      const allowRegex = !prev || regexAllowedAfter.has(prev.value);
      if (allowRegex) {
        let val = "/";
        i++;
        let inClass = false;
        while (i < s.length) {
          const c = s[i];
          val += c;
          if (c === "\\" && i + 1 < s.length) {
            i++;
            val += s[i];
          } else if (c === "[") {
            inClass = true;
          } else if (c === "]") {
            inClass = false;
          } else if (c === "/" && !inClass) {
            i++;
            while (i < s.length && /[a-z]/i.test(s[i])) val += s[i++];
            break;
          } else if (c === "\n") {
            break;
          }
          i++;
        }
        tokens.push({ type: "regex", value: val });
        continue;
      }
    }
    if (/[A-Za-z_$]/.test(ch)) {
      let id = ch;
      i++;
      while (i < s.length && /[A-Za-z0-9_$]/.test(s[i])) id += s[i++];
      tokens.push({ type: "ident", value: id });
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let num = ch;
      i++;
      while (i < s.length && /[0-9a-fA-FxXoObBn._]/.test(s[i])) num += s[i++];
      tokens.push({ type: "number", value: num });
      continue;
    }
    // Multi-char operators
    const three = s.slice(i, i + 3);
    const two = s.slice(i, i + 2);
    if (["===", "!==", ">>>", "**=", "&&=", "||=", "??=", "..."].includes(three)) {
      tokens.push({ type: "punct", value: three });
      i += 3;
      continue;
    }
    if (["==", "!=", "<=", ">=", "=>", "&&", "||", "??", "++", "--", "+=", "-=", "*=", "/=", "%=", "**", "<<", ">>", "?."].includes(two)) {
      tokens.push({ type: "punct", value: two });
      i += 2;
      continue;
    }
    tokens.push({ type: "punct", value: ch });
    i++;
  }
  return tokens;
}

const isWordTok = (t) => t && (t.type === "ident" || t.type === "number" || t.type === "regex");

export function minifyJs(code = "") {
  const tokens = tokenizeJs(code).filter((t) => t.type !== "comment");
  let out = "";
  let prev = null;
  let hadNewline = false;

  for (const tok of tokens) {
    if (tok.type === "ws") {
      if (tok.value.includes("\n")) hadNewline = true;
      continue;
    }
    if (prev) {
      const bothWords = isWordTok(prev) && isWordTok(tok);
      const plusConflict = (prev.value === "+" && tok.value.startsWith("+")) || (prev.value === "-" && tok.value.startsWith("-"));
      const asiNeeded =
        hadNewline &&
        (isWordTok(prev) || prev.value === ")" || prev.value === "]" || prev.value === "++" || prev.value === "--" || prev.type === "string") &&
        (isWordTok(tok) || tok.value === "(" || tok.value === "[" || tok.type === "string");
      if (asiNeeded && prev.value !== "return" && prev.value !== "throw") {
        // Keep a single newline to avoid breaking ASI when semicolons are omitted
        out += "\n";
      } else if (bothWords || plusConflict) {
        out += " ";
      }
    }
    out += tok.value;
    prev = tok;
    hadNewline = false;
  }
  return out.trim();
}

export function beautifyJs(code = "", { indent = 2 } = {}) {
  const tokens = tokenizeJs(code).filter((t) => t.type !== "ws");
  const unit = indent === "tab" ? "\t" : " ".repeat(Math.max(1, Number(indent) || 2));
  let out = "";
  let depth = 0;
  let parenDepth = 0;
  let atLineStart = true;

  const newline = () => {
    out = out.trimEnd() + "\n" + unit.repeat(depth);
    atLineStart = true;
  };

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const prev = tokens[i - 1];
    const next = tokens[i + 1];

    if (tok.type === "comment") {
      if (!atLineStart) out += " ";
      out += tok.value;
      newline();
      continue;
    }

    if (tok.value === "{") {
      if (!atLineStart && prev?.value !== "(" && prev?.value !== "[") out += " ";
      out += "{";
      if (next?.value === "}") {
        out += "}";
        i++;
        atLineStart = false;
      } else {
        depth++;
        newline();
      }
      continue;
    }

    if (tok.value === "}") {
      depth = Math.max(0, depth - 1);
      if (!atLineStart) out = out.trimEnd() + "\n";
      else out = out.replace(/[ \t]+$/, "");
      out += unit.repeat(depth) + "}";
      atLineStart = false;
      if (next && !["else", "catch", "finally", ";", ",", ")", "]"].includes(next.value)) {
        newline();
      }
      continue;
    }

    if (tok.value === ";") {
      out += ";";
      if (parenDepth === 0) newline();
      else out += " ";
      continue;
    }

    if (tok.value === "(") parenDepth++;
    if (tok.value === ")") parenDepth = Math.max(0, parenDepth - 1);

    const needsSpaceBefore =
      !atLineStart &&
      prev &&
      tok.value !== "," &&
      tok.value !== "." &&
      tok.value !== ")" &&
      tok.value !== "]" &&
      tok.value !== "++" &&
      tok.value !== "--" &&
      prev.value !== "(" &&
      prev.value !== "[" &&
      prev.value !== "." &&
      prev.value !== "!" &&
      !(prev.type === "ident" && tok.value === "(" && !["if", "for", "while", "switch", "catch"].includes(prev.value)) &&
      !(isWordTok(prev) && tok.value === "[");

    if (needsSpaceBefore) out += " ";
    out += tok.value;
    atLineStart = false;
  }

  return out.trim();
}

/* ── 6. Regex Tester ─────────────────────────────────────────────────────── */
export function testRegex(pattern = "", flags = "g", text = "", replaceWith = null) {
  if (!pattern) {
    return { valid: true, matches: [], replacedText: replaceWith !== null ? text : null, error: "" };
  }
  try {
    const cleanFlags = Array.from(new Set(flags.replace(/[^gimsuyd]/g, ""))).join("");
    const re = new RegExp(pattern, cleanFlags);
    const matches = [];
    const s = String(text);

    if (cleanFlags.includes("g")) {
      let m;
      while ((m = re.exec(s)) !== null) {
        const before = s.slice(0, m.index);
        const line = (before.match(/\n/g) || []).length + 1;
        const column = m.index - before.lastIndexOf("\n");
        matches.push({
          match: m[0],
          index: m.index,
          line,
          column,
          groups: m.slice(1),
          namedGroups: m.groups || null,
        });
        if (m[0].length === 0) re.lastIndex++;
        if (matches.length >= 1000) break;
      }
    } else {
      const m = re.exec(s);
      if (m) {
        const before = s.slice(0, m.index);
        const line = (before.match(/\n/g) || []).length + 1;
        const column = m.index - before.lastIndexOf("\n");
        matches.push({
          match: m[0],
          index: m.index,
          line,
          column,
          groups: m.slice(1),
          namedGroups: m.groups || null,
        });
      }
    }

    const replacedText = replaceWith !== null ? s.replace(new RegExp(pattern, cleanFlags), replaceWith) : null;
    return { valid: true, matches, replacedText, error: "" };
  } catch (err) {
    return { valid: false, matches: [], replacedText: null, error: err.message || "Invalid regular expression." };
  }
}

/* ── 7. SQL Formatter ────────────────────────────────────────────────────── */
const SQL_NEWLINE_CLAUSES = new Set([
  "SELECT", "FROM", "WHERE", "GROUP BY", "HAVING", "ORDER BY", "LIMIT", "OFFSET",
  "UNION", "UNION ALL", "INTERSECT", "EXCEPT", "INSERT INTO", "VALUES", "UPDATE", "SET",
  "DELETE FROM", "CREATE TABLE", "ALTER TABLE", "DROP TABLE",
  "INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL JOIN", "CROSS JOIN", "JOIN", "ON",
]);

const SQL_KEYWORDS = new Set([
  "SELECT", "DISTINCT", "FROM", "WHERE", "AND", "OR", "NOT", "IN", "IS", "NULL",
  "AS", "JOIN", "INNER", "LEFT", "RIGHT", "FULL", "CROSS", "OUTER", "ON",
  "GROUP", "BY", "HAVING", "ORDER", "ASC", "DESC", "LIMIT", "OFFSET",
  "UNION", "ALL", "INSERT", "INTO", "VALUES", "UPDATE", "SET", "DELETE",
  "CREATE", "TABLE", "ALTER", "DROP", "PRIMARY", "KEY", "FOREIGN", "REFERENCES",
  "CASE", "WHEN", "THEN", "ELSE", "END", "LIKE", "ILIKE", "BETWEEN", "EXISTS", "COUNT", "SUM", "AVG", "MIN", "MAX",
]);

export function formatSql(sql = "", { indent = 2, uppercaseKeywords = true } = {}) {
  const s = String(sql).trim();
  if (!s) return "";
  const unit = " ".repeat(Math.max(1, Number(indent) || 2));

  // Tokenize preserving strings and SQL comments
  const rawTokens = s.match(/--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|"(?:""|[^"])*"|`[^`]*`|\s+|<=|>=|<>|!=|\|\||[(),.;=*<>+-/]|[A-Za-z_][A-Za-z0-9_$]*|\d+(?:\.\d+)?/g) || [];
  const tokens = rawTokens.filter((t) => !/^\s+$/.test(t));

  // Merge multi-word clauses
  const merged = [];
  for (let i = 0; i < tokens.length; i++) {
    const a = tokens[i].toUpperCase();
    const b = (tokens[i + 1] || "").toUpperCase();
    const pair = `${a} ${b}`;
    if (SQL_NEWLINE_CLAUSES.has(pair)) {
      merged.push(uppercaseKeywords ? pair : `${tokens[i].toLowerCase()} ${tokens[i + 1].toLowerCase()}`);
      i++;
    } else if (/^[A-Za-z_]+$/.test(tokens[i]) && SQL_KEYWORDS.has(a)) {
      merged.push(uppercaseKeywords ? a : tokens[i].toLowerCase());
    } else {
      merged.push(tokens[i]);
    }
  }

  let out = "";
  let depth = 0;
  for (let i = 0; i < merged.length; i++) {
    const tok = merged[i];
    const upper = tok.toUpperCase();
    const prev = merged[i - 1];

    if (SQL_NEWLINE_CLAUSES.has(upper)) {
      if (out) out = out.trimEnd() + "\n" + unit.repeat(depth);
      out += tok;
      if (upper === "SELECT") {
        out += "\n" + unit.repeat(depth + 1);
      } else {
        out += " ";
      }
    } else if (upper === "AND" || upper === "OR") {
      out = out.trimEnd() + "\n" + unit.repeat(depth + 1) + tok + " ";
    } else if (tok === ",") {
      out = out.trimEnd() + ",\n" + unit.repeat(depth + 1);
    } else if (tok === "(") {
      if (prev && /^[A-Za-z_]+$/.test(prev) && SQL_KEYWORDS.has(prev.toUpperCase()) && !["IN", "VALUES", "ON"].includes(prev.toUpperCase())) {
        out = out.trimEnd() + "(";
      } else {
        out += "(";
      }
      depth++;
    } else if (tok === ")") {
      depth = Math.max(0, depth - 1);
      out = out.trimEnd() + ")";
    } else if (tok === ";") {
      out = out.trimEnd() + ";\n\n" + unit.repeat(depth);
    } else if (tok === ".") {
      out = out.trimEnd() + ".";
    } else {
      if (out && !out.endsWith(" ") && !out.endsWith("\n") && !out.endsWith("(") && !out.endsWith(".")) {
        out += " ";
      }
      out += tok;
    }
  }
  return out.replace(/[ \t]+\n/g, "\n").trim();
}

/* ── 8. UUID Generator (shared with Security Tools) ──────────────────────── */
export function generateUuids({ count = 1, uppercase = false, hyphens = true, urn = false } = {}) {
  const n = Math.max(1, Math.min(500, Number(count) || 1));
  const out = [];
  for (let i = 0; i < n; i++) {
    let id;
    if (typeof globalThis !== "undefined" && globalThis.crypto?.randomUUID) {
      id = globalThis.crypto.randomUUID();
    } else {
      const bytes = new Uint8Array(16);
      if (typeof globalThis !== "undefined" && globalThis.crypto?.getRandomValues) {
        globalThis.crypto.getRandomValues(bytes);
      } else {
        for (let k = 0; k < 16; k++) bytes[k] = Math.floor(Math.random() * 256);
      }
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    if (!hyphens) id = id.replace(/-/g, "");
    if (uppercase) id = id.toUpperCase();
    if (urn) id = `urn:uuid:${id.toLowerCase()}`;
    out.push(id);
  }
  return out;
}

/* ── 9. Cron Expression Generator & Next Run Calculator ──────────────────── */
const MONTH_NAMES = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
const DOW_NAMES = { SUN: 0, MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6 };

function parseCronField(field, min, max, nameMap = null, allowSevenAsZero = false) {
  const parts = String(field).trim().split(",");
  const set = new Set();

  const parseVal = (tok) => {
    const up = tok.toUpperCase();
    if (nameMap && nameMap[up] !== undefined) return nameMap[up];
    if (!/^\d+$/.test(tok)) throw new Error(`Invalid cron token "${tok}"`);
    let n = parseInt(tok, 10);
    if (allowSevenAsZero && n === 7) n = 0;
    if (n < min || n > max) throw new Error(`Cron value ${n} out of range (${min}-${max})`);
    return n;
  };

  for (const part of parts) {
    if (!part) throw new Error("Empty cron segment");
    const [rangePart, stepStr] = part.split("/");
    if (part.split("/").length > 2) throw new Error(`Invalid cron step "${part}"`);
    const step = stepStr !== undefined ? parseInt(stepStr, 10) : 1;
    if (!Number.isInteger(step) || step < 1) throw new Error(`Invalid step "${stepStr}"`);

    if (rangePart === "*") {
      for (let v = min; v <= max; v += step) {
        set.add(allowSevenAsZero && v === 7 ? 0 : v);
      }
    } else if (rangePart.includes("-")) {
      const [sStr, eStr] = rangePart.split("-");
      const sVal = parseVal(sStr);
      const eVal = parseVal(eStr);
      if (sVal > eVal) throw new Error(`Invalid cron range "${rangePart}"`);
      for (let v = sVal; v <= eVal; v += step) {
        set.add(allowSevenAsZero && v === 7 ? 0 : v);
      }
    } else {
      const base = parseVal(rangePart);
      if (stepStr !== undefined) {
        for (let v = base; v <= max; v += step) set.add(allowSevenAsZero && v === 7 ? 0 : v);
      } else {
        set.add(base);
      }
    }
  }
  return set;
}

export function parseAndDescribeCron(expr = "* * * * *", nextCount = 5) {
  const fields = String(expr).trim().split(/\s+/);
  if (fields.length !== 5) {
    return { valid: false, error: "Standard cron requires exactly 5 fields: minute hour day-of-month month day-of-week.", description: "", nextRuns: [] };
  }
  try {
    const [mF, hF, domF, monF, dowF] = fields;
    const mins = parseCronField(mF, 0, 59);
    const hours = parseCronField(hF, 0, 23);
    const doms = parseCronField(domF, 1, 31);
    const mons = parseCronField(monF, 1, 12, MONTH_NAMES);
    const dows = parseCronField(dowF, 0, 7, DOW_NAMES, true);

    const descParts = [];
    if (mF === "*" && hF === "*") descParts.push("Every minute");
    else if (mF.startsWith("*/") && hF === "*") descParts.push(`Every ${mF.slice(2)} minutes`);
    else if (hF.startsWith("*/")) descParts.push(`At minute ${mF} past every ${hF.slice(2)} hours`);
    else if (hF === "*") descParts.push(`At minute ${mF} of every hour`);
    else descParts.push(`At ${hF.padStart(2, "0")}:${mF.padStart(2, "0")}`);

    if (domF !== "*") descParts.push(`on day ${domF} of the month`);
    if (monF !== "*") descParts.push(`in month(s) ${monF}`);
    if (dowF !== "*") descParts.push(`on weekday(s) ${dowF}`);

    // Calculate next runs iteratively (capped at 366 days lookahead)
    const nextRuns = [];
    const cursor = new Date();
    cursor.setSeconds(0, 0);
    cursor.setMinutes(cursor.getMinutes() + 1);
    const maxIters = 527040; // ~1 year of minutes
    for (let k = 0; k < maxIters && nextRuns.length < nextCount; k++) {
      const m = cursor.getMinutes();
      const h = cursor.getHours();
      const d = cursor.getDate();
      const mon = cursor.getMonth() + 1;
      const w = cursor.getDay();

      const domWild = domF === "*";
      const dowWild = dowF === "*";
      const dayMatch = domWild && dowWild ? true : domWild ? dows.has(w) : dowWild ? doms.has(d) : doms.has(d) || dows.has(w);

      if (mins.has(m) && hours.has(h) && mons.has(mon) && dayMatch) {
        nextRuns.push(cursor.toISOString());
      }
      cursor.setMinutes(cursor.getMinutes() + 1);
    }

    return { valid: true, error: "", description: descParts.join(", "), nextRuns };
  } catch (err) {
    return { valid: false, error: err.message || "Invalid cron expression.", description: "", nextRuns: [] };
  }
}

/* ── 10 & 11. Markdown Parser (Safe HTML Output, XSS-protected) ──────────── */
function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function sanitizeUrl(url) {
  const trimmed = String(url || "").trim();
  if (/^(https?:\/\/|mailto:|\/|#)/i.test(trimmed)) return escapeHtml(trimmed);
  return "#";
}

function renderInlineMarkdown(text) {
  let out = escapeHtml(text);
  // Inline code first
  const codeSlots = [];
  out = out.replace(/`([^`]+)`/g, (_, code) => {
    const idx = codeSlots.length;
    codeSlots.push(`<code class="px-1.5 py-0.5 rounded bg-gray-100 text-indigo-700 font-mono text-xs">${code}</code>`);
    return `\u0000CODE${idx}\u0000`;
  });
  // Images & links
  out = out.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => `<img src="${sanitizeUrl(src)}" alt="${alt}" class="max-w-full rounded-lg my-2" />`);
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => `<a href="${sanitizeUrl(href)}" target="_blank" rel="noopener noreferrer" class="text-indigo-600 underline hover:text-indigo-800">${label}</a>`);
  // Bold / Italic / Strikethrough
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/__([^_]+)__/g, "<strong>$1</strong>");
  out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  out = out.replace(/_([^_]+)_/g, "<em>$1</em>");
  out = out.replace(/~~([^~]+)~~/g, "<del>$1</del>");
  out = out.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeSlots[Number(idx)]);
  return out;
}

export function markdownToHtml(md = "") {
  const lines = String(md).replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    const fence = line.match(/^```(\w*)\s*$/);
    if (fence) {
      const lang = escapeHtml(fence[1] || "text");
      const buf = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        buf.push(escapeHtml(lines[i]));
        i++;
      }
      out.push(`<pre class="rounded-xl bg-gray-900 text-gray-100 p-4 overflow-x-auto text-xs font-mono my-3" data-lang="${lang}"><code>${buf.join("\n")}</code></pre>`);
      i++;
      continue;
    }

    if (!line.trim()) {
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(line.trim())) {
      out.push('<hr class="my-4 border-gray-200" />');
      i++;
      continue;
    }

    // Heading
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const lvl = heading[1].length;
      const sizes = ["text-2xl font-bold mt-4 mb-2", "text-xl font-bold mt-4 mb-2", "text-lg font-semibold mt-3 mb-1.5", "text-base font-semibold mt-2 mb-1", "text-sm font-semibold mt-2 mb-1", "text-xs font-semibold uppercase mt-2 mb-1"];
      out.push(`<h${lvl} class="${sizes[lvl - 1]} text-gray-900">${renderInlineMarkdown(heading[2])}</h${lvl}>`);
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith(">")) {
      const quoteLines = [];
      while (i < lines.length && lines[i].startsWith(">")) {
        quoteLines.push(renderInlineMarkdown(lines[i].replace(/^>\s?/, "")));
        i++;
      }
      out.push(`<blockquote class="border-l-4 border-indigo-400 pl-4 py-1 my-3 text-gray-600 italic bg-indigo-50/40 rounded-r-lg">${quoteLines.join("<br />")}</blockquote>`);
      continue;
    }

    // Table
    if (line.includes("|") && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(lines[i + 1])) {
      const parseRow = (r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const headers = parseRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      const ths = headers.map((h) => `<th class="px-3 py-2 text-left font-semibold bg-gray-100 border border-gray-200">${renderInlineMarkdown(h)}</th>`).join("");
      const trs = rows
        .map((r) => `<tr>${headers.map((_, idx) => `<td class="px-3 py-2 border border-gray-200">${renderInlineMarkdown(r[idx] || "")}</td>`).join("")}</tr>`)
        .join("");
      out.push(`<div class="overflow-x-auto my-3"><table class="w-full text-sm border-collapse"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`);
      continue;
    }

    // Unordered list
    if (/^\s*[-*+]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        const content = lines[i].replace(/^\s*[-*+]\s+/, "");
        const task = content.match(/^\[( |x|X)\]\s+(.*)$/);
        if (task) {
          const checked = task[1].toLowerCase() === "x" ? "checked" : "";
          items.push(`<li class="flex items-center gap-2"><input type="checkbox" disabled ${checked} class="accent-indigo-600" /><span>${renderInlineMarkdown(task[2])}</span></li>`);
        } else {
          items.push(`<li>${renderInlineMarkdown(content)}</li>`);
        }
        i++;
      }
      out.push(`<ul class="list-disc pl-6 my-2 space-y-1 text-gray-700">${items.join("")}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${renderInlineMarkdown(lines[i].replace(/^\s*\d+\.\s+/, ""))}</li>`);
        i++;
      }
      out.push(`<ol class="list-decimal pl-6 my-2 space-y-1 text-gray-700">${items.join("")}</ol>`);
      continue;
    }

    // Paragraph
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|```|>|[-*+]\s|\d+\.\s|-{3,}$|\*{3,}$)/.test(lines[i])) {
      para.push(renderInlineMarkdown(lines[i]));
      i++;
    }
    out.push(`<p class="my-2 text-gray-700 leading-relaxed">${para.join("<br />")}</p>`);
  }

  return out.join("\n");
}

/* ── 14. JSON Sorter ─────────────────────────────────────────────────────── */
function sortValue(val, { order = "asc", sortArrays = false } = {}) {
  if (Array.isArray(val)) {
    const mapped = val.map((item) => sortValue(item, { order, sortArrays }));
    if (sortArrays && mapped.every((x) => typeof x !== "object" || x === null)) {
      mapped.sort((a, b) => {
        const cmp = String(a).localeCompare(String(b), undefined, { numeric: true });
        return order === "desc" ? -cmp : cmp;
      });
    }
    return mapped;
  }
  if (val && typeof val === "object") {
    const keys = Object.keys(val).sort((a, b) =>
      order === "desc" ? b.localeCompare(a) : a.localeCompare(b)
    );
    const sortedObj = {};
    for (const k of keys) {
      sortedObj[k] = sortValue(val[k], { order, sortArrays });
    }
    return sortedObj;
  }
  return val;
}

export function sortJsonKeys(jsonStr = "", { order = "asc", sortArrays = false, indent = 2 } = {}) {
  if (!String(jsonStr).trim()) return "";
  const parsed = JSON.parse(jsonStr);
  const sorted = sortValue(parsed, { order, sortArrays });
  return JSON.stringify(sorted, null, indent);
}

/* ── 17. .htaccess Generator ─────────────────────────────────────────────── */
export function generateHtaccess(opts = {}) {
  const lines = ["# Generated by AllTools .htaccess Generator", ""];
  if (opts.forceHttps || opts.wwwMode !== "none") {
    lines.push("<IfModule mod_rewrite.c>");
    lines.push("  RewriteEngine On");
    if (opts.forceHttps) {
      lines.push("  RewriteCond %{HTTPS} !=on");
      lines.push("  RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]");
    }
    if (opts.wwwMode === "force-www") {
      lines.push("  RewriteCond %{HTTP_HOST} !^www\\. [NC]");
      lines.push("  RewriteRule ^ https://www.%{HTTP_HOST}%{REQUEST_URI} [L,R=301]");
    } else if (opts.wwwMode === "remove-www") {
      lines.push("  RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]");
      lines.push("  RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]");
    }
    lines.push("</IfModule>", "");
  }

  if (opts.disableIndexes) {
    lines.push("# Disable directory browsing", "Options -Indexes", "");
  }

  if (opts.error404) lines.push(`ErrorDocument 404 ${opts.error404}`);
  if (opts.error500) lines.push(`ErrorDocument 500 ${opts.error500}`);
  if (opts.error404 || opts.error500) lines.push("");

  if (opts.enableGzip) {
    lines.push(
      "# GZIP Compression",
      "<IfModule mod_deflate.c>",
      "  AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css application/javascript application/json image/svg+xml",
      "</IfModule>",
      ""
    );
  }

  if (opts.enableCaching) {
    lines.push(
      "# Browser Caching",
      "<IfModule mod_expires.c>",
      "  ExpiresActive On",
      '  ExpiresByType image/jpg "access plus 1 year"',
      '  ExpiresByType image/jpeg "access plus 1 year"',
      '  ExpiresByType image/png "access plus 1 year"',
      '  ExpiresByType image/webp "access plus 1 year"',
      '  ExpiresByType text/css "access plus 1 month"',
      '  ExpiresByType application/javascript "access plus 1 month"',
      "</IfModule>",
      ""
    );
  }

  if (opts.securityHeaders) {
    lines.push(
      "# Security Headers",
      "<IfModule mod_headers.c>",
      '  Header always set X-Content-Type-Options "nosniff"',
      '  Header always set X-Frame-Options "SAMEORIGIN"',
      '  Header always set Referrer-Policy "strict-origin-when-cross-origin"',
      "</IfModule>",
      ""
    );
  }

  if (opts.blockHotlinkDomain) {
    const cleanDomain = String(opts.blockHotlinkDomain).replace(/[^a-zA-Z0-9.-]/g, "");
    if (cleanDomain) {
      lines.push(
        "# Prevent Image Hotlinking",
        "<IfModule mod_rewrite.c>",
        "  RewriteEngine On",
        "  RewriteCond %{HTTP_REFERER} !^$",
        `  RewriteCond %{HTTP_REFERER} !^https?://(www\\.)?${cleanDomain.replace(/\./g, "\\.")} [NC]`,
        "  RewriteRule \\.(jpg|jpeg|png|gif|webp)$ - [F,NC,L]",
        "</IfModule>",
        ""
      );
    }
  }

  return lines.join("\n").trim() + "\n";
}

/* ── 18. CSS Gradient Generator ──────────────────────────────────────────── */
export function buildCssGradient({ type = "linear", angle = 135, shape = "circle", stops = [] } = {}) {
  const validStops = (stops.length ? stops : [{ color: "#4F46E5", pos: 0 }, { color: "#7C3AED", pos: 100 }])
    .map((s) => `${s.color} ${s.pos}%`)
    .join(", ");

  let fn;
  if (type === "radial") fn = `radial-gradient(${shape}, ${validStops})`;
  else if (type === "conic") fn = `conic-gradient(from ${angle}deg, ${validStops})`;
  else fn = `linear-gradient(${angle}deg, ${validStops})`;

  const fallback = stops[0]?.color || "#4F46E5";
  return {
    value: fn,
    css: `background-color: ${fallback};\nbackground-image: ${fn};`,
  };
}

/* ── 19. Color Code Converter ────────────────────────────────────────────── */
function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function rgbToHsl(r, g, b) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToRgb(h, s, l) {
  const hn = ((h % 360) + 360) % 360 / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
  if (sn === 0) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }
  const hue2rgb = (p, q, t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

function relativeLuminance(r, g, b) {
  const f = (c) => {
    const n = c / 255;
    return n <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function convertColor(input = "#4F46E5") {
  const raw = String(input).trim();
  let r, g, b, a = 1;

  const hexMatch = raw.match(/^#?([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  const rgbMatch = raw.match(/^rgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);
  const hslMatch = raw.match(/^hsla?\(\s*(-?\d+(?:\.\d+)?)\s*[,\s]\s*(\d+(?:\.\d+)?)%\s*[,\s]\s*(\d+(?:\.\d+)?)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);

  if (hexMatch) {
    let h = hexMatch[1];
    if (h.length === 3 || h.length === 4) h = h.split("").map((c) => c + c).join("");
    r = parseInt(h.slice(0, 2), 16);
    g = parseInt(h.slice(2, 4), 16);
    b = parseInt(h.slice(4, 6), 16);
    if (h.length === 8) a = Number((parseInt(h.slice(6, 8), 16) / 255).toFixed(2));
  } else if (rgbMatch) {
    r = clamp(Number(rgbMatch[1]), 0, 255);
    g = clamp(Number(rgbMatch[2]), 0, 255);
    b = clamp(Number(rgbMatch[3]), 0, 255);
    if (rgbMatch[4]) {
      a = rgbMatch[4].endsWith("%") ? clamp(parseFloat(rgbMatch[4]) / 100, 0, 1) : clamp(parseFloat(rgbMatch[4]), 0, 1);
    }
  } else if (hslMatch) {
    const rgb = hslToRgb(parseFloat(hslMatch[1]), parseFloat(hslMatch[2]), parseFloat(hslMatch[3]));
    r = rgb.r; g = rgb.g; b = rgb.b;
    if (hslMatch[4]) {
      a = hslMatch[4].endsWith("%") ? clamp(parseFloat(hslMatch[4]) / 100, 0, 1) : clamp(parseFloat(hslMatch[4]), 0, 1);
    }
  } else {
    throw new Error("Enter a valid HEX (#4F46E5), RGB (rgb(79, 70, 229)), or HSL (hsl(243, 75%, 59%)) color.");
  }

  const toHex = (n) => n.toString(16).toUpperCase().padStart(2, "0");
  const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  const hex8 = `${hex}${toHex(Math.round(a * 255))}`;
  const hsl = rgbToHsl(r, g, b);

  // HSV & CMYK
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const v = Math.round(max * 100);
  const sv = max === 0 ? 0 : Math.round(((max - min) / max) * 100);
  const k = 1 - max;
  const cmyk = k === 1
    ? { c: 0, m: 0, y: 0, k: 100 }
    : {
        c: Math.round(((1 - rn - k) / (1 - k)) * 100),
        m: Math.round(((1 - gn - k) / (1 - k)) * 100),
        y: Math.round(((1 - bn - k) / (1 - k)) * 100),
        k: Math.round(k * 100),
      };

  const lum = relativeLuminance(r, g, b);
  const contrastWhite = Number(((1.05) / (lum + 0.05)).toFixed(2));
  const contrastBlack = Number(((lum + 0.05) / 0.05).toFixed(2));

  return {
    r, g, b, a,
    hex,
    hex8,
    rgb: `rgb(${r}, ${g}, ${b})`,
    rgba: `rgba(${r}, ${g}, ${b}, ${a})`,
    hsl: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
    hsla: `hsla(${hsl.h}, ${hsl.s}%, ${hsl.l}%, ${a})`,
    hsv: `hsv(${hsl.h}, ${sv}%, ${v}%)`,
    cmyk: `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`,
    contrastWhite,
    contrastBlack,
  };
}

/* ── 20. Code Syntax Highlighter (Pure JS Tokenizer) ─────────────────────── */
const LANG_KEYWORDS = {
  javascript: new Set(["const", "let", "var", "function", "return", "if", "else", "for", "while", "switch", "case", "break", "continue", "import", "export", "from", "default", "class", "extends", "new", "try", "catch", "finally", "throw", "async", "await", "true", "false", "null", "undefined", "typeof"]),
  python: new Set(["def", "class", "return", "if", "elif", "else", "for", "while", "break", "continue", "import", "from", "as", "try", "except", "finally", "raise", "with", "yield", "async", "await", "True", "False", "None", "and", "or", "not", "in", "is", "lambda"]),
  sql: SQL_KEYWORDS,
  bash: new Set(["if", "then", "else", "fi", "for", "do", "done", "while", "case", "esac", "function", "export", "echo", "exit", "return", "local", "cd", "ls", "grep", "curl"]),
};

export function highlightCodeTokens(code = "", language = "javascript") {
  const s = String(code);
  const tokens = [];
  const kwSet = LANG_KEYWORDS[language] || LANG_KEYWORDS.javascript;
  let i = 0;

  while (i < s.length) {
    const ch = s[i];
    // Comments
    if ((language === "python" || language === "bash") && ch === "#") {
      let end = s.indexOf("\n", i);
      if (end === -1) end = s.length;
      tokens.push({ type: "comment", value: s.slice(i, end) });
      i = end;
      continue;
    }
    if (language === "sql" && ch === "-" && s[i + 1] === "-") {
      let end = s.indexOf("\n", i);
      if (end === -1) end = s.length;
      tokens.push({ type: "comment", value: s.slice(i, end) });
      i = end;
      continue;
    }
    if (language === "html" && s.startsWith("<!--", i)) {
      const end = s.indexOf("-->", i + 4);
      const slice = end === -1 ? s.slice(i) : s.slice(i, end + 3);
      tokens.push({ type: "comment", value: slice });
      i += slice.length;
      continue;
    }
    if (ch === "/" && s[i + 1] === "/") {
      let end = s.indexOf("\n", i);
      if (end === -1) end = s.length;
      tokens.push({ type: "comment", value: s.slice(i, end) });
      i = end;
      continue;
    }
    if (ch === "/" && s[i + 1] === "*") {
      const end = s.indexOf("*/", i + 2);
      const slice = end === -1 ? s.slice(i) : s.slice(i, end + 2);
      tokens.push({ type: "comment", value: slice });
      i += slice.length;
      continue;
    }
    // Strings
    if (ch === '"' || ch === "'" || ch === "`") {
      const q = ch;
      let val = q;
      i++;
      while (i < s.length) {
        val += s[i];
        if (s[i] === "\\" && i + 1 < s.length) {
          i++;
          val += s[i];
        } else if (s[i] === q) {
          i++;
          break;
        }
        i++;
      }
      tokens.push({ type: "string", value: val });
      continue;
    }
    // HTML tags
    if (language === "html" && ch === "<") {
      const end = s.indexOf(">", i);
      const slice = end === -1 ? s.slice(i) : s.slice(i, end + 1);
      tokens.push({ type: "tag", value: slice });
      i += slice.length;
      continue;
    }
    // Numbers
    if (/[0-9]/.test(ch)) {
      let val = ch;
      i++;
      while (i < s.length && /[0-9a-fA-FxXoObB._]/.test(s[i])) val += s[i++];
      tokens.push({ type: "number", value: val });
      continue;
    }
    // Identifiers & keywords
    if (/[A-Za-z_$]/.test(ch)) {
      let val = ch;
      i++;
      while (i < s.length && /[A-Za-z0-9_$-]/.test(s[i])) val += s[i++];
      const check = language === "sql" ? val.toUpperCase() : val;
      if (language === "json" && (val === "true" || val === "false" || val === "null")) {
        tokens.push({ type: "keyword", value: val });
      } else if (language !== "json" && language !== "html" && language !== "css" && kwSet.has(check)) {
        tokens.push({ type: "keyword", value: val });
      } else if (language === "css" && s[i] === ":") {
        tokens.push({ type: "attr", value: val });
      } else {
        tokens.push({ type: "plain", value: val });
      }
      continue;
    }
    tokens.push({ type: "plain", value: ch });
    i++;
  }
  return tokens;
}

export function renderHighlightedHtml(code = "", language = "javascript", theme = "dark") {
  const tokens = highlightCodeTokens(code, language);
  const colors = theme === "light"
    ? { bg: "#f8fafc", fg: "#0f172a", keyword: "#4f46e5", string: "#059669", comment: "#64748b", number: "#d97706", tag: "#db2777", attr: "#0284c7" }
    : { bg: "#0f172a", fg: "#f8fafc", keyword: "#818cf8", string: "#34d399", comment: "#94a3b8", number: "#fbbf24", tag: "#f472b6", attr: "#38bdf8" };

  const spans = tokens
    .map((t) => {
      const esc = escapeHtml(t.value);
      if (t.type === "plain") return esc;
      return `<span style="color:${colors[t.type] || colors.fg}">${esc}</span>`;
    })
    .join("");

  return `<pre style="background:${colors.bg};color:${colors.fg};padding:16px;border-radius:12px;overflow:auto;font-family:monospace;font-size:13px;line-height:1.5;"><code>${spans}</code></pre>`;
}
