"use client";

import React, { useEffect, useMemo, useState } from "react";
import ToolWorkspace, { ClearButton, CopyButton, DownloadButton, StatCard } from "./ToolWorkspace";
import {
  beautifyCss,
  beautifyJs,
  buildCssGradient,
  convertColor,
  formatHtml,
  formatSql,
  formatXml,
  generateHtaccess,
  generateUuids,
  highlightCodeTokens,
  markdownToHtml,
  minifyCss,
  minifyJs,
  parseAndDescribeCron,
  renderHighlightedHtml,
  sortJsonKeys,
  testRegex,
  validateXml,
} from "@/lib/tools/devTools";

const DEV_TOOL_META = {
  "xml-formatter": {
    title: "XML Formatter",
    description: "Beautify, indent, and validate XML documents cleanly in your browser.",
    sample: `<catalog><book id="101"><title>AllTools Guide</title><author>Engineering</author></book></catalog>`,
    related: [{ label: "XML Validator", href: "/tools/xml-validator" }],
  },
  "xml-validator": {
    title: "XML Validator",
    description: "Check XML syntax, tag nesting, attributes, and single-root structure with line reporting.",
    sample: `<?xml version="1.0" encoding="UTF-8"?>\n<note>\n  <to>Team</to>\n  <body status="ok">Valid XML document</body>\n</note>`,
    related: [{ label: "XML Formatter", href: "/tools/xml-formatter" }],
  },
  "html-formatter": {
    title: "HTML Formatter",
    description: "Format and indent HTML markup while preserving void tags, scripts, styles, and comments.",
    sample: `<!DOCTYPE html><html><head><title>AllTools</title></head><body><main class="p-4"><h1>Welcome</h1><p>Fast formatting.</p></main></body></html>`,
    related: [{ label: "HTML Entities", href: "/tools/html-entities" }],
  },
  "css-minifier": {
    title: "CSS Minifier",
    description: "Strip comments and unnecessary whitespace from CSS stylesheets and calculate size savings.",
    sample: `/* Primary button */\n.btn-primary {\n  background-color: #4f46e5;\n  color: #ffffff;\n  padding: 10px 18px;\n  border-radius: 8px;\n}`,
    related: [{ label: "CSS Beautifier", href: "/tools/css-beautifier" }],
  },
  "css-beautifier": {
    title: "CSS Beautifier",
    description: "Format compressed or minified CSS into clean, readable multi-line rules.",
    sample: `.card{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:16px}@media(min-width:768px){.card{padding:24px}}`,
    related: [{ label: "CSS Minifier", href: "/tools/css-minifier" }],
  },
  "javascript-minifier": {
    title: "JavaScript Minifier",
    description: "Remove comments and excess whitespace from JavaScript while preserving strings and regex literals.",
    sample: `// Calculate total price\nfunction calcTotal(items, taxRate = 0.08) {\n  const subtotal = items.reduce((sum, item) => sum + item.price, 0);\n  return Number((subtotal * (1 + taxRate)).toFixed(2));\n}`,
    related: [{ label: "JavaScript Beautifier", href: "/tools/javascript-beautifier" }],
  },
  "javascript-beautifier": {
    title: "JavaScript Beautifier",
    description: "Re-indent minified JavaScript code into clean, readable formatting.",
    sample: `function greet(name){const msg="Hello, "+name+"!";if(name){console.log(msg);}return msg;}`,
    related: [{ label: "JavaScript Minifier", href: "/tools/javascript-minifier" }],
  },
  "regex-tester": {
    title: "Regex Tester",
    description: "Test JavaScript regular expressions with flags, match highlighting, capture groups, and replacement preview.",
    sample: `Order #1024 placed by alice@example.com on 2026-12-20.\nOrder #2048 placed by bob@alltools.org on 2026-12-21.`,
  },
  "sql-formatter": {
    title: "SQL Formatter",
    description: "Format and indent SQL queries with clause structuring and keyword casing options.",
    sample: `select u.id, u.email, count(o.id) as order_count from users u left join orders o on u.id = o.user_id where u.active = 1 and o.created_at >= '2026-01-01' group by u.id, u.email order by order_count desc limit 25;`,
  },
  "uuid-generator": {
    title: "UUID Generator",
    description: "Generate cryptographically random RFC 4122 Version 4 UUIDs individually or in bulk.",
    sample: "",
  },
  "cron-generator": {
    title: "Cron Expression Generator",
    description: "Build and validate 5-field cron schedules with human-readable summaries and upcoming execution times.",
    sample: "0 9 * * 1-5",
  },
  "markdown-editor": {
    title: "Markdown Editor",
    description: "Write Markdown with live sanitized preview and export as .md or .html.",
    sample: `# AllTools Release Notes\n\nWelcome to the **Markdown Editor**.\n\n- Fast client-side preview\n- Clean tables and code blocks\n- [Explore all tools](/all-tools)\n\n| Feature | Status |\n| --- | --- |\n| Live Preview | Ready |\n| Safe HTML | Enabled |\n\n\`\`\`js\nconsole.log("Hello Markdown!");\n\`\`\``,
    related: [{ label: "Markdown Previewer", href: "/tools/markdown-previewer" }],
  },
  "markdown-previewer": {
    title: "Markdown Previewer",
    description: "Render Markdown documents into clean, styled HTML with live preview and HTML export.",
    sample: `# Project Overview\n\n> Build fast, private browser utilities.\n\n1. Paste Markdown on the left\n2. Inspect rendered preview on the right\n3. Copy or download HTML output`,
    related: [{ label: "Markdown Editor", href: "/tools/markdown-editor" }],
  },
  "json-sorter": {
    title: "JSON Sorter",
    description: "Recursively sort JSON object keys alphabetically (A–Z or Z–A) and optionally sort arrays.",
    sample: `{\n  "zebra": 1,\n  "alpha": {\n    "delta": true,\n    "beta": [3, 1, 2]\n  },\n  "mango": "sweet"\n}`,
    related: [{ label: "JSON Formatter & Minifier", href: "/tools/json-formatter" }],
  },
  "htaccess-generator": {
    title: ".htaccess Generator",
    description: "Generate Apache .htaccess rules for HTTPS redirects, WWW canonicalization, caching, GZIP, and security headers.",
    sample: "",
  },
  "css-gradient-generator": {
    title: "CSS Gradient Generator",
    description: "Visually design linear, radial, and conic CSS gradients with multi-stop colors and copyable CSS.",
    sample: "",
  },
  "color-converter": {
    title: "Color Code Converter",
    description: "Convert colors between HEX, RGB, HSL, HSV, and CMYK with WCAG contrast ratio checks.",
    sample: "#4F46E5",
  },
  "code-syntax-highlighter": {
    title: "Code Syntax Highlighter",
    description: "Highlight JS, Python, HTML, CSS, JSON, SQL, and Bash snippets and export standalone HTML.",
    sample: `async function fetchTools(limit = 10) {\n  // Local processing example\n  const items = ["JSON", "XML", "SQL"];\n  return items.slice(0, limit);\n}`,
  },
};

export default function DevToolClient({ toolId, category = "Developer Tools" }) {
  const meta = DEV_TOOL_META[toolId] || { title: toolId, description: "", sample: "" };
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  const [input, setInput] = useState(meta.sample || "");
  const [indent, setIndent] = useState(2);

  // Regex tester state
  const [regexPat, setRegexPat] = useState("Order #(\\d+) placed by ([\\w.-]+@[\\w.-]+)");
  const [regexFlags, setRegexFlags] = useState("g");
  const [regexReplace, setRegexReplace] = useState("");
  const [showReplace, setShowReplace] = useState(false);

  // SQL state
  const [sqlUpper, setSqlUpper] = useState(true);

  // UUID state
  const [uuidCount, setUuidCount] = useState(5);
  const [uuidUpper, setUuidUpper] = useState(false);
  const [uuidHyphens, setUuidHyphens] = useState(true);
  const [uuidUrn, setUuidUrn] = useState(false);
  const [uuids, setUuids] = useState(() => generateUuids({ count: 5 }));

  // Cron state
  const [cronExpr, setCronExpr] = useState("0 9 * * 1-5");

  // JSON sorter state
  const [jsonOrder, setJsonOrder] = useState("asc");
  const [sortArrays, setSortArrays] = useState(false);

  // .htaccess state
  const [htOpts, setHtOpts] = useState({
    forceHttps: true,
    wwwMode: "none",
    disableIndexes: true,
    enableGzip: true,
    enableCaching: true,
    securityHeaders: true,
    error404: "/404.html",
    error500: "",
    blockHotlinkDomain: "",
  });

  // Gradient state
  const [gradType, setGradType] = useState("linear");
  const [gradAngle, setGradAngle] = useState(135);
  const [gradShape, setGradShape] = useState("circle");
  const [gradStops, setGradStops] = useState([
    { color: "#4F46E5", pos: 0 },
    { color: "#7C3AED", pos: 100 },
  ]);

  // Color state
  const [colorInput, setColorInput] = useState("#4F46E5");

  // Code syntax highlighter state
  const [codeLang, setCodeLang] = useState("javascript");
  const [codeTheme, setCodeTheme] = useState("dark");

  useEffect(() => {
    if (toolId === "uuid-generator") {
      setUuids(generateUuids({ count: uuidCount, uppercase: uuidUpper, hyphens: uuidHyphens, urn: uuidUrn }));
    }
  }, [toolId, uuidCount, uuidUpper, uuidHyphens, uuidUrn]);

  const result = useMemo(() => {
    try {
      switch (toolId) {
        case "xml-formatter":
          return { output: formatXml(input, { indent }), error: "" };
        case "xml-validator": {
          const v = validateXml(input);
          return { xmlValid: v, output: v.valid ? "Valid XML document." : v.error, error: "" };
        }
        case "html-formatter":
          return { output: formatHtml(input, { indent }), error: "" };
        case "css-minifier": {
          const min = minifyCss(input);
          const saved = input.length > 0 ? Math.max(0, Math.round((1 - min.length / input.length) * 100)) : 0;
          return { output: min, meta: `${input.length}B → ${min.length}B (${saved}% smaller)`, error: "" };
        }
        case "css-beautifier":
          return { output: beautifyCss(input, { indent }), error: "" };
        case "javascript-minifier": {
          const min = minifyJs(input);
          const saved = input.length > 0 ? Math.max(0, Math.round((1 - min.length / input.length) * 100)) : 0;
          return { output: min, meta: `${input.length}B → ${min.length}B (${saved}% smaller)`, error: "" };
        }
        case "javascript-beautifier":
          return { output: beautifyJs(input, { indent }), error: "" };
        case "regex-tester": {
          const r = testRegex(regexPat, regexFlags, input, showReplace ? regexReplace : null);
          return { regexResult: r, output: r.replacedText ?? r.matches.map((m) => m.match).join("\n"), error: r.error };
        }
        case "sql-formatter":
          return { output: formatSql(input, { indent, uppercaseKeywords: sqlUpper }), error: "" };
        case "uuid-generator":
          return { output: uuids.join("\n"), error: "" };
        case "cron-generator": {
          const c = parseAndDescribeCron(cronExpr, 5);
          return { cron: c, output: cronExpr, error: c.error };
        }
        case "markdown-editor":
        case "markdown-previewer": {
          const html = markdownToHtml(input);
          return { html, output: html, error: "" };
        }
        case "json-sorter":
          return { output: sortJsonKeys(input, { order: jsonOrder, sortArrays, indent: Number(indent) || 2 }), error: "" };
        case "htaccess-generator":
          return { output: generateHtaccess(htOpts), error: "" };
        case "css-gradient-generator":
          return { gradient: buildCssGradient({ type: gradType, angle: gradAngle, shape: gradShape, stops: gradStops }), error: "" };
        case "color-converter":
          return { color: convertColor(colorInput), error: "" };
        case "code-syntax-highlighter":
          return {
            tokens: highlightCodeTokens(input, codeLang),
            output: renderHighlightedHtml(input, codeLang, codeTheme),
            error: "",
          };
        default:
          return { output: input, error: "" };
      }
    } catch (err) {
      return { output: "", error: err.message || "Processing error." };
    }
  }, [
    toolId, input, indent, regexPat, regexFlags, regexReplace, showReplace,
    sqlUpper, uuids, cronExpr, jsonOrder, sortArrays, htOpts,
    gradType, gradAngle, gradShape, gradStops, colorInput, codeLang, codeTheme
  ]);

  /* ── Specialized Renderers ── */
  if (toolId === "uuid-generator") {
    return (
      <ToolWorkspace
        title={meta.title}
        description={meta.description}
        category="Developer & Security"
        relatedTools={[{ label: "Strong Password Generator", href: "/tools/password-generator" }]}
      >
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-5 items-end">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Quantity (1–500)</label>
            <input
              type="number"
              min={1}
              max={500}
              value={uuidCount}
              onChange={(e) => setUuidCount(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-gray-700 pb-2 cursor-pointer">
            <input type="checkbox" checked={uuidUpper} onChange={(e) => setUuidUpper(e.target.checked)} className="accent-indigo-600" />
            Uppercase
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-gray-700 pb-2 cursor-pointer">
            <input type="checkbox" checked={uuidHyphens} onChange={(e) => setUuidHyphens(e.target.checked)} className="accent-indigo-600" />
            Include Hyphens
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-gray-700 pb-2 cursor-pointer">
            <input type="checkbox" checked={uuidUrn} onChange={(e) => setUuidUrn(e.target.checked)} className="accent-indigo-600" />
            URN Format
          </label>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setUuids(generateUuids({ count: uuidCount, uppercase: uuidUpper, hyphens: uuidHyphens, urn: uuidUrn }))}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition shadow-sm"
          >
            Regenerate UUIDs
          </button>
          <CopyButton text={result.output} label="Copy All" />
          <DownloadButton content={result.output} filename="uuids.txt" />
        </div>

        <textarea
          readOnly
          value={result.output}
          rows={10}
          className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4 font-mono text-sm text-gray-800"
        />
      </ToolWorkspace>
    );
  }

  if (toolId === "cron-generator") {
    const cronFields = cronExpr.trim().split(/\s+/);
    const updateField = (idx, val) => {
      const next = [...cronFields];
      while (next.length < 5) next.push("*");
      next[idx] = val || "*";
      setCronExpr(next.slice(0, 5).join(" "));
    };
    const presets = [
      ["Every Minute", "* * * * *"],
      ["Every 5 Mins", "*/5 * * * *"],
      ["Hourly", "0 * * * *"],
      ["Daily Midnight", "0 0 * * *"],
      ["Weekdays 9 AM", "0 9 * * 1-5"],
      ["Monthly 1st", "0 0 1 * *"],
    ];

    return (
      <ToolWorkspace title={meta.title} description={meta.description} category={category} error={result.error}>
        <div className="mb-5 flex flex-wrap gap-2">
          {presets.map(([label, expr]) => (
            <button
              key={label}
              type="button"
              onClick={() => setCronExpr(expr)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                cronExpr.trim() === expr
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-gray-50 text-gray-700 border-gray-200 hover:border-indigo-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mb-5">
          <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Cron Expression (min hour dom month dow)</label>
          <div className="flex gap-2">
            <input
              value={cronExpr}
              onChange={(e) => setCronExpr(e.target.value)}
              className="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 font-mono text-base font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-400 outline-none"
            />
            <CopyButton text={cronExpr} />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
          {[
            ["Minute (0-59)", 0],
            ["Hour (0-23)", 1],
            ["Day of Month (1-31)", 2],
            ["Month (1-12)", 3],
            ["Weekday (0-6)", 4],
          ].map(([label, idx]) => (
            <div key={label} className="bg-gray-50 rounded-xl border border-gray-200 p-3">
              <label className="block text-[11px] font-semibold text-gray-500 mb-1">{label}</label>
              <input
                value={cronFields[idx] ?? "*"}
                onChange={(e) => updateField(idx, e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 font-mono text-sm"
              />
            </div>
          ))}
        </div>

        {result.cron?.valid && (
          <div className="space-y-4">
            <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-4">
              <div className="text-xs font-semibold uppercase text-indigo-600 mb-1">Human-Readable Schedule</div>
              <div className="text-base font-semibold text-indigo-950">{result.cron.description}</div>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase text-gray-500 mb-2">Next 5 Upcoming Runs (UTC / ISO)</h3>
              <ul className="space-y-1.5">
                {mounted && result.cron.nextRuns.map((iso, i) => (
                  <li key={i} className="px-3.5 py-2 rounded-lg bg-gray-50 border border-gray-200 font-mono text-xs sm:text-sm text-gray-700 flex justify-between">
                    <span>#{i + 1}</span>
                    <span>{new Date(iso).toLocaleString()} <span className="text-gray-400">({iso})</span></span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </ToolWorkspace>
    );
  }

  if (toolId === "css-gradient-generator") {
    const grad = result.gradient;
    return (
      <ToolWorkspace title={meta.title} description={meta.description} category={category}>
        <div
          className="w-full h-48 rounded-2xl border border-gray-200 shadow-inner mb-6"
          style={{ backgroundImage: grad.value }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Gradient Type</label>
            <select value={gradType} onChange={(e) => setGradType(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white">
              <option value="linear">Linear Gradient</option>
              <option value="radial">Radial Gradient</option>
              <option value="conic">Conic Gradient</option>
            </select>
          </div>
          {gradType !== "radial" ? (
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Angle ({gradAngle}°)</label>
              <input type="range" min={0} max={360} value={gradAngle} onChange={(e) => setGradAngle(Number(e.target.value))} className="w-full accent-indigo-600 mt-2" />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Shape</label>
              <select value={gradShape} onChange={(e) => setGradShape(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white">
                <option value="circle">Circle</option>
                <option value="ellipse">Ellipse</option>
              </select>
            </div>
          )}
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => setGradStops((prev) => [...prev, { color: "#10B981", pos: 100 }])}
              disabled={gradStops.length >= 6}
              className="px-4 py-2 rounded-lg bg-indigo-50 text-indigo-700 text-sm font-semibold hover:bg-indigo-100 disabled:opacity-50"
            >
              + Add Color Stop
            </button>
          </div>
        </div>

        <div className="space-y-3 mb-6">
          {gradStops.map((stop, idx) => (
            <div key={idx} className="flex flex-wrap items-center gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200">
              <input
                type="color"
                value={stop.color}
                onChange={(e) => setGradStops((prev) => prev.map((s, i) => (i === idx ? { ...s, color: e.target.value } : s)))}
                className="w-10 h-10 rounded cursor-pointer border-0 bg-transparent"
              />
              <input
                type="text"
                value={stop.color}
                onChange={(e) => setGradStops((prev) => prev.map((s, i) => (i === idx ? { ...s, color: e.target.value } : s)))}
                className="w-28 rounded-lg border border-gray-300 px-2.5 py-1.5 font-mono text-sm"
              />
              <div className="flex-1 min-w-[140px] flex items-center gap-2">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={stop.pos}
                  onChange={(e) => setGradStops((prev) => prev.map((s, i) => (i === idx ? { ...s, pos: Number(e.target.value) } : s)))}
                  className="w-full accent-indigo-600"
                />
                <span className="text-xs font-mono w-10 text-right">{stop.pos}%</span>
              </div>
              {gradStops.length > 2 && (
                <button
                  type="button"
                  onClick={() => setGradStops((prev) => prev.filter((_, i) => i !== idx))}
                  className="text-xs text-red-600 hover:underline px-2"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold uppercase text-gray-500">Generated CSS</span>
            <CopyButton text={grad.css} label="Copy CSS" />
          </div>
          <pre className="rounded-xl bg-gray-900 text-gray-100 p-4 font-mono text-xs sm:text-sm overflow-x-auto">{grad.css}</pre>
        </div>
      </ToolWorkspace>
    );
  }

  if (toolId === "color-converter") {
    const c = result.color;
    return (
      <ToolWorkspace title={meta.title} description={meta.description} category={category} error={result.error}>
        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center mb-6">
          <input
            type="color"
            value={c?.hex || "#4F46E5"}
            onChange={(e) => setColorInput(e.target.value)}
            className="w-16 h-14 rounded-xl cursor-pointer border border-gray-200 p-1 bg-white"
            aria-label="Color Picker"
          />
          <div className="flex-1">
            <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">Enter HEX, RGB, or HSL</label>
            <input
              value={colorInput}
              onChange={(e) => setColorInput(e.target.value)}
              placeholder="#4F46E5 or rgb(79, 70, 229) or hsl(243, 75%, 59%)"
              className="w-full rounded-xl border border-gray-300 px-4 py-2.5 font-mono text-sm focus:ring-2 focus:ring-indigo-400 outline-none"
            />
          </div>
        </div>

        {c && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
              {[
                ["HEX", c.hex],
                ["HEX + Alpha", c.hex8],
                ["RGB", c.rgb],
                ["RGBA", c.rgba],
                ["HSL", c.hsl],
                ["HSLA", c.hsla],
                ["HSV / HSB", c.hsv],
                ["CMYK", c.cmyk],
              ].map(([label, val]) => (
                <div key={label} className="rounded-xl border border-gray-200 bg-gray-50 p-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-semibold uppercase text-gray-500">{label}</div>
                    <div className="font-mono text-sm font-semibold text-gray-900 mt-0.5">{val}</div>
                  </div>
                  <CopyButton text={val} label="Copy" />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl p-4 border border-gray-200 flex items-center justify-between" style={{ backgroundColor: c.hex, color: "#FFFFFF" }}>
                <div>
                  <div className="text-xs font-semibold opacity-80">White Text on Color</div>
                  <div className="text-lg font-bold">Contrast {c.contrastWhite}:1</div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-black/25">
                  {c.contrastWhite >= 4.5 ? "WCAG AA Pass" : "Low Contrast"}
                </span>
              </div>
              <div className="rounded-xl p-4 border border-gray-200 flex items-center justify-between" style={{ backgroundColor: c.hex, color: "#000000" }}>
                <div>
                  <div className="text-xs font-semibold opacity-75">Black Text on Color</div>
                  <div className="text-lg font-bold">Contrast {c.contrastBlack}:1</div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white/60">
                  {c.contrastBlack >= 4.5 ? "WCAG AA Pass" : "Low Contrast"}
                </span>
              </div>
            </div>
          </>
        )}
      </ToolWorkspace>
    );
  }

  if (toolId === "htaccess-generator") {
    const toggle = (k) => setHtOpts((prev) => ({ ...prev, [k]: !prev[k] }));
    return (
      <ToolWorkspace title={meta.title} description={meta.description} category={category}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="space-y-2.5 bg-gray-50 rounded-xl p-4 border border-gray-200 text-sm">
              {[
                ["forceHttps", "Force HTTPS (301 Redirect)"],
                ["disableIndexes", "Disable Directory Listing (Options -Indexes)"],
                ["enableGzip", "Enable GZIP Compression (mod_deflate)"],
                ["enableCaching", "Enable Browser Caching (mod_expires)"],
                ["securityHeaders", "Add Recommended Security Headers"],
              ].map(([key, label]) => (
                <label key={key} className="flex items-center gap-2.5 cursor-pointer text-gray-800">
                  <input type="checkbox" checked={htOpts[key]} onChange={() => toggle(key)} className="accent-indigo-600" />
                  {label}
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">WWW Canonicalization</label>
                <select value={htOpts.wwwMode} onChange={(e) => setHtOpts((p) => ({ ...p, wwwMode: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white">
                  <option value="none">No WWW Redirect</option>
                  <option value="force-www">Force www.</option>
                  <option value="remove-www">Remove www.</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Block Image Hotlinking Domain</label>
                <input value={htOpts.blockHotlinkDomain} onChange={(e) => setHtOpts((p) => ({ ...p, blockHotlinkDomain: e.target.value }))} placeholder="example.com (optional)" className="w-full rounded-lg border border-gray-300 px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Custom 404 Page</label>
                <input value={htOpts.error404} onChange={(e) => setHtOpts((p) => ({ ...p, error404: e.target.value }))} placeholder="/404.html" className="w-full rounded-lg border border-gray-300 px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Custom 500 Page</label>
                <input value={htOpts.error500} onChange={(e) => setHtOpts((p) => ({ ...p, error500: e.target.value }))} placeholder="/500.html" className="w-full rounded-lg border border-gray-300 px-3 py-2" />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold uppercase text-gray-500">Generated .htaccess</span>
              <div className="flex gap-2">
                <CopyButton text={result.output} />
                <DownloadButton content={result.output} filename=".htaccess" />
              </div>
            </div>
            <textarea
              readOnly
              value={result.output}
              rows={15}
              className="w-full rounded-xl border border-gray-200 bg-gray-900 text-gray-100 p-4 font-mono text-xs"
            />
          </div>
        </div>
      </ToolWorkspace>
    );
  }

  if (toolId === "markdown-editor" || toolId === "markdown-previewer") {
    return (
      <ToolWorkspace
        title={meta.title}
        description={meta.description}
        category={category}
        relatedTools={meta.related}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-semibold uppercase text-gray-500">Markdown Input</span>
              <button type="button" onClick={() => setInput(meta.sample)} className="text-xs text-indigo-600 hover:underline">Load sample</button>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={16}
              placeholder="Write Markdown here..."
              className="w-full rounded-xl border border-gray-300 p-4 font-mono text-sm focus:ring-2 focus:ring-indigo-400 outline-none"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-semibold uppercase text-gray-500">Sanitized Preview</span>
            </div>
            <div
              className="rounded-xl border border-gray-200 bg-white p-4 min-h-[380px] max-h-[420px] overflow-auto prose-sm"
              dangerouslySetInnerHTML={{ __html: result.html || "" }}
            />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap justify-between gap-2">
          <ClearButton onClick={() => setInput("")} disabled={!input} />
          <div className="flex flex-wrap gap-2">
            <CopyButton text={input} label="Copy Markdown" />
            <CopyButton text={result.html} label="Copy HTML" />
            <DownloadButton content={input} filename="document.md" label="Download .md" />
            <DownloadButton content={result.html} filename="document.html" mimeType="text/html;charset=utf-8" label="Download .html" />
          </div>
        </div>
      </ToolWorkspace>
    );
  }

  /* ── Standard Code / Regex / Syntax Highlighter Panes ── */
  return (
    <ToolWorkspace
      title={meta.title}
      description={meta.description}
      category={category}
      relatedTools={meta.related || []}
      error={result.error}
    >
      {/* Controls */}
      {["xml-formatter", "html-formatter", "css-beautifier", "javascript-beautifier", "sql-formatter", "json-sorter"].includes(toolId) && (
        <div className="mb-4 flex flex-wrap items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-600">Indent:</span>
            <select value={indent} onChange={(e) => setIndent(e.target.value === "tab" ? "tab" : Number(e.target.value))} className="rounded-lg border border-gray-300 px-3 py-1.5 bg-white">
              <option value={2}>2 Spaces</option>
              <option value={4}>4 Spaces</option>
              {toolId !== "json-sorter" && toolId !== "sql-formatter" && <option value="tab">Tab</option>}
            </select>
          </div>
          {toolId === "sql-formatter" && (
            <label className="inline-flex items-center gap-2 cursor-pointer text-gray-700">
              <input type="checkbox" checked={sqlUpper} onChange={(e) => setSqlUpper(e.target.checked)} className="accent-indigo-600" />
              Uppercase SQL keywords
            </label>
          )}
          {toolId === "json-sorter" && (
            <>
              <select value={jsonOrder} onChange={(e) => setJsonOrder(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-1.5 bg-white">
                <option value="asc">Keys A → Z</option>
                <option value="desc">Keys Z → A</option>
              </select>
              <label className="inline-flex items-center gap-2 cursor-pointer text-gray-700">
                <input type="checkbox" checked={sortArrays} onChange={(e) => setSortArrays(e.target.checked)} className="accent-indigo-600" />
                Sort primitive arrays
              </label>
            </>
          )}
        </div>
      )}

      {toolId === "regex-tester" && (
        <div className="mb-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-gray-600 mb-1">Regular Expression Pattern</label>
              <input value={regexPat} onChange={(e) => setRegexPat(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Flags (g, i, m, s, u)</label>
              <input value={regexFlags} onChange={(e) => setRegexFlags(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm" />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer text-gray-700">
              <input type="checkbox" checked={showReplace} onChange={(e) => setShowReplace(e.target.checked)} className="accent-indigo-600" />
              Test Replacement
            </label>
            {showReplace && (
              <input
                value={regexReplace}
                onChange={(e) => setRegexReplace(e.target.value)}
                placeholder="Replacement template (e.g. [$1]: $2)"
                className="flex-1 min-w-[200px] rounded-lg border border-gray-300 px-3 py-1.5 font-mono text-sm"
              />
            )}
          </div>
        </div>
      )}

      {toolId === "code-syntax-highlighter" && (
        <div className="mb-4 flex flex-wrap items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-600">Language:</span>
            <select value={codeLang} onChange={(e) => setCodeLang(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-1.5 bg-white">
              <option value="javascript">JavaScript / TypeScript</option>
              <option value="python">Python</option>
              <option value="html">HTML</option>
              <option value="css">CSS</option>
              <option value="json">JSON</option>
              <option value="sql">SQL</option>
              <option value="bash">Bash</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-600">Theme:</span>
            <select value={codeTheme} onChange={(e) => setCodeTheme(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-1.5 bg-white">
              <option value="dark">Dark Slate</option>
              <option value="light">Light Clean</option>
            </select>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-semibold uppercase text-gray-500">Input</label>
            {meta.sample && (
              <button type="button" onClick={() => setInput(meta.sample)} className="text-xs font-medium text-indigo-600 hover:underline">
                Load sample
              </button>
            )}
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={12}
            spellCheck="false"
            className="w-full rounded-xl border border-gray-300 p-3.5 font-mono text-xs sm:text-sm focus:ring-2 focus:ring-indigo-400 outline-none"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-semibold uppercase text-gray-500">
              {toolId === "xml-validator" ? "Validation Result" : toolId === "regex-tester" ? `Matches (${result.regexResult?.matches.length || 0})` : "Output"}
            </label>
            {result.meta && <span className="text-xs font-medium text-indigo-600">{result.meta}</span>}
          </div>

          {toolId === "xml-validator" ? (
            <div className={`rounded-xl border p-5 min-h-[260px] ${result.xmlValid?.valid ? "bg-green-50 border-green-200 text-green-800" : "bg-red-50 border-red-200 text-red-800"}`}>
              <div className="font-bold text-base mb-1">
                {result.xmlValid?.valid ? "✅ Well-Formed XML" : "❌ XML Validation Error"}
              </div>
              <p className="text-sm">{result.output}</p>
              {result.xmlValid?.line && (
                <p className="text-xs mt-2 font-mono">Line {result.xmlValid.line}, Column {result.xmlValid.column}</p>
              )}
            </div>
          ) : toolId === "regex-tester" ? (
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 min-h-[260px] max-h-[340px] overflow-auto space-y-2 text-xs font-mono">
              {showReplace && (
                <div className="p-2.5 rounded-lg bg-white border border-gray-200 mb-2">
                  <div className="text-[11px] font-sans font-semibold text-gray-500 mb-1">Replaced Text Preview:</div>
                  <pre className="whitespace-pre-wrap text-gray-800">{result.regexResult?.replacedText}</pre>
                </div>
              )}
              {(result.regexResult?.matches || []).length === 0 ? (
                <div className="text-gray-400 font-sans text-sm">No matches found.</div>
              ) : (
                result.regexResult.matches.map((m, idx) => (
                  <div key={idx} className="bg-white rounded-lg border border-gray-200 p-2.5">
                    <div className="flex justify-between text-gray-500 mb-1">
                      <span>Match #{idx + 1}</span>
                      <span>L{m.line}:C{m.column} (idx {m.index})</span>
                    </div>
                    <div className="text-indigo-700 font-semibold break-all">{m.match || "(empty match)"}</div>
                    {m.groups.length > 0 && (
                      <div className="mt-1 text-gray-600">Groups: {m.groups.map((g, gi) => `$${gi + 1}="${g ?? ""}"`).join(" · ")}</div>
                    )}
                  </div>
                ))
              )}
            </div>
          ) : toolId === "code-syntax-highlighter" ? (
            <div
              className={`rounded-xl border border-gray-200 p-4 min-h-[260px] max-h-[340px] overflow-auto font-mono text-xs sm:text-sm whitespace-pre-wrap ${
                codeTheme === "dark" ? "bg-slate-900 text-slate-100" : "bg-slate-50 text-slate-900"
              }`}
            >
              {(result.tokens || []).map((t, i) => {
                const darkMap = { keyword: "text-indigo-400", string: "text-emerald-400", comment: "text-slate-400", number: "text-amber-400", tag: "text-pink-400", attr: "text-sky-400" };
                const lightMap = { keyword: "text-indigo-600", string: "text-emerald-700", comment: "text-slate-500", number: "text-amber-700", tag: "text-pink-600", attr: "text-sky-700" };
                const cls = (codeTheme === "dark" ? darkMap : lightMap)[t.type] || "";
                return cls ? <span key={i} className={cls}>{t.value}</span> : <React.Fragment key={i}>{t.value}</React.Fragment>;
              })}
            </div>
          ) : (
            <textarea
              readOnly
              value={result.output}
              rows={12}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3.5 font-mono text-xs sm:text-sm text-gray-800 outline-none"
            />
          )}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
        <ClearButton onClick={() => setInput("")} disabled={!input} />
        <div className="flex gap-2">
          <CopyButton text={result.output} label={toolId === "code-syntax-highlighter" ? "Copy HTML" : "Copy"} />
          <DownloadButton content={result.output} filename={`${toolId}.${toolId === "code-syntax-highlighter" ? "html" : "txt"}`} />
        </div>
      </div>
    </ToolWorkspace>
  );
}
