"use client";

import React, { useMemo, useRef, useState } from "react";
import { Upload } from "lucide-react";
import ToolWorkspace, { ClearButton, CopyButton, DownloadButton, StatCard } from "./ToolWorkspace";
import {
  calculateSampleSize,
  cleanCsv,
  cleanUrlList,
  csvToJson,
  extractCsvColumns,
  extractEmails,
  filterNumbers,
  formatCsv,
  generateNumberList,
  generateRandomDataset,
  jsonToCsv,
  jsonToXml,
  mergeCsvInputs,
  parseCsv,
  removeCsvDuplicates,
  removeEmptyDataRows,
  sortNumbers,
  splitCsv,
  xmlToJson,
} from "@/lib/tools/csvDataTools";

const SAMPLE_CSV = `id,name,email,city,score
1,Alice Smith,alice@example.com,London,92
2,Bob Chen,"bob, jr@example.com",Toronto,85
3,Alice Smith,alice@example.com,London,92
4,Maya Patel,maya@alltools.org,Bengaluru,97
5,Liam Taylor,liam@example.com,Sydney,78`;

const CSV_META = {
  "csv-to-json": { title: "CSV to JSON", description: "Convert RFC 4180 CSV data to formatted JSON with header and type inference options.", sample: SAMPLE_CSV },
  "json-to-csv": { title: "JSON to CSV", description: "Convert JSON arrays of objects (including nested objects) into properly escaped CSV.", sample: `[\n  {"id": 1, "name": "Alice", "meta": {"role": "Admin"}},\n  {"id": 2, "name": "Bob, Jr.", "meta": {"role": "User"}}\n]` },
  "csv-duplicate-remover": { title: "CSV Duplicate Remover", description: "Remove duplicate CSV rows by full row or a specific key column.", sample: SAMPLE_CSV },
  "csv-merger": { title: "CSV Merger", description: "Merge two or more CSV datasets by aligning headers or appending rows.", sample: "id,name,city\n1,Alice,London\n2,Bob,Toronto" },
  "csv-splitter": { title: "CSV Splitter", description: "Split a CSV file by row chunk size or distinct values in a chosen column.", sample: SAMPLE_CSV },
  "csv-cleaner": { title: "CSV Cleaner", description: "Trim cell whitespace, drop empty rows, strip control chars, and normalize column counts.", sample: " id , name , city \n\n 1 , Alice , London \n 2 , Bob " },
  "csv-column-extractor": { title: "CSV Column Extractor", description: "Select and extract specific columns from a CSV dataset.", sample: SAMPLE_CSV },
  "csv-viewer": { title: "CSV Viewer", description: "Inspect CSV files in an interactive searchable, sortable table.", sample: SAMPLE_CSV },
  "random-data-generator": { title: "Random Data Generator", description: "Generate structured mock datasets in JSON, CSV, or SQL INSERT formats locally.", sample: "" },
  "number-sorter": { title: "Number Sorter", description: "Sort lists of numbers ascending or descending with optional deduplication.", sample: "42, 7, 108, 3.14, 7, -15, 23" },
  "number-filter": { title: "Number Filter", description: "Filter numbers by threshold, range, even/odd, prime, positive/negative, or integer.", sample: "1, 2, 3, 4, 5, 11, 16, 23, -8, 42, 3.5" },
  "number-list-generator": { title: "Number List Generator", description: "Generate sequential number lists with custom step, padding, prefix, and suffix.", sample: "" },
  "email-extractor": { title: "Email Address Extractor", description: "Extract, deduplicate, and sort email addresses from raw text.", sample: "Reach support@alltools.org, Alice <alice@example.com>, or sales@alltools.org.\nDuplicate: support@alltools.org" },
  "empty-row-remover": { title: "Empty Row Remover", description: "Remove blank and delimiter-only rows from CSV, TSV, or tabular text.", sample: "id,name,city\n1,Alice,London\n,,\n\n2,Bob,Toronto\n , , " },
  "url-list-cleaner": { title: "URL List Cleaner", description: "Extract, validate, deduplicate, sort, and strip UTM/tracking parameters from URLs.", sample: "https://example.com/page?utm_source=twitter&id=5\nhttps://alltools.org/\nhttps://example.com/page?id=5\nnot-a-url" },
  "json-to-xml": { title: "JSON to XML", description: "Convert JSON objects and arrays into well-formed, properly escaped XML.", sample: `{"catalog": {"tool": [{"id": 1, "name": "CSV to JSON"}, {"id": 2, "name": "JSON to XML"}]}}` },
  "xml-to-json": { title: "XML to JSON", description: "Parse XML elements, attributes, and repeated tags into clean JSON.", sample: `<catalog><book id="1"><title>AllTools</title></book><book id="2"><title>Data Guide</title></book></catalog>` },
  "csv-formatter": { title: "CSV Formatter", description: "Convert CSV delimiters (comma, semicolon, tab, pipe), quote all fields, or align columns.", sample: SAMPLE_CSV },
  "sample-size-calculator": { title: "Sample Size Calculator", description: "Calculate statistically required survey sample sizes using Cochran's formula and finite population correction.", sample: "" },
};

export default function CsvDataToolClient({ toolId }) {
  const meta = CSV_META[toolId] || { title: toolId, description: "", sample: "" };
  const fileRef = useRef(null);

  const [input, setInput] = useState(meta.sample || "");
  const [secondCsv, setSecondCsv] = useState("id,name,country\n3,Noah,USA\n4,Priya,India");
  const [delimiter, setDelimiter] = useState(",");
  const [outDelimiter, setOutDelimiter] = useState(",");
  const [hasHeader, setHasHeader] = useState(true);
  const [inferTypes, setInferTypes] = useState(true);
  const [quoteAll, setQuoteAll] = useState(false);
  const [alignCols, setAlignCols] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [keyColumn, setKeyColumn] = useState("");
  const [unionHeaders, setUnionHeaders] = useState(true);
  const [splitMode, setSplitMode] = useState("rows");
  const [chunkSize, setChunkSize] = useState(2);
  const [splitCol, setSplitCol] = useState("city");
  const [selectedCols, setSelectedCols] = useState(["id", "name", "email"]);

  // CSV Viewer state
  const [tableSearch, setTableSearch] = useState("");
  const [sortColIdx, setSortColIdx] = useState(-1);
  const [sortDir, setSortDir] = useState("asc");

  // Random Data Generator state
  const [schema, setSchema] = useState([
    { name: "id", type: "uuid" },
    { name: "full_name", type: "fullName" },
    { name: "email", type: "email" },
    { name: "city", type: "city" },
    { name: "active", type: "boolean" },
  ]);
  const [dataCount, setDataCount] = useState(10);
  const [dataFormat, setDataFormat] = useState("json");
  const [genNonce, setGenNonce] = useState(0);

  // Number tools
  const [numOrder, setNumOrder] = useState("asc");
  const [uniqueNums, setUniqueNums] = useState(false);
  const [filterCond, setFilterCond] = useState("gt");
  const [threshA, setThreshA] = useState("10");
  const [threshB, setThreshB] = useState("50");
  const [numStart, setNumStart] = useState(1);
  const [numEnd, setNumEnd] = useState(20);
  const [numStep, setNumStep] = useState(1);
  const [padZero, setPadZero] = useState(0);
  const [numPrefix, setNumPrefix] = useState("");
  const [numSuffix, setNumSuffix] = useState("");

  // Email / URL cleaners
  const [stripTracking, setStripTracking] = useState(true);
  const [stripSlash, setStripSlash] = useState(false);
  const [dedupe, setDedupe] = useState(true);
  const [sortItems, setSortItems] = useState(true);

  // Sample size
  const [confLevel, setConfLevel] = useState(95);
  const [moe, setMoe] = useState(5);
  const [prop, setProp] = useState(50);
  const [popSize, setPopSize] = useState("");

  function handleFileUpload(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setInput(String(reader.result || ""));
    reader.readAsText(file);
  }

  const parsedHeaders = useMemo(() => {
    const rows = parseCsv(input, { delimiter });
    return rows[0] || [];
  }, [input, delimiter]);

  const result = useMemo(() => {
    try {
      switch (toolId) {
        case "csv-to-json":
          return { output: csvToJson(input, { delimiter, hasHeader, inferTypes }), error: "" };
        case "json-to-csv":
          return { output: jsonToCsv(input, { delimiter: outDelimiter, quoteAll }), error: "" };
        case "csv-duplicate-remover": {
          const r = removeCsvDuplicates(input, { delimiter, hasHeader, keyColumn, caseSensitive });
          return { output: r.output, meta: `Removed ${r.removedCount} duplicate row(s) · ${r.remainingCount} remaining`, error: "" };
        }
        case "csv-merger": {
          const r = mergeCsvInputs([input, secondCsv], { delimiter, unionHeaders });
          return { output: r.output, meta: `${r.rowCount} merged data row(s)`, error: "" };
        }
        case "csv-splitter": {
          const chunks = splitCsv(input, { delimiter, mode: splitMode, chunkSize, columnName: splitCol, hasHeader });
          return { chunks, output: chunks.map((c) => `--- ${c.name} (${c.rowCount} rows) ---\n${c.csv}`).join("\n\n"), error: "" };
        }
        case "csv-cleaner": {
          const r = cleanCsv(input, { delimiter });
          return { output: r.output, meta: `${r.rowCount} rows × ${r.colCount} columns`, error: "" };
        }
        case "csv-column-extractor":
          return { output: extractCsvColumns(input, selectedCols, { delimiter, hasHeader }), error: "" };
        case "csv-viewer": {
          const rows = parseCsv(input, { delimiter });
          return { rows, error: "" };
        }
        case "random-data-generator": {
          void genNonce;
          return { output: generateRandomDataset(schema, { count: dataCount, format: dataFormat }), error: "" };
        }
        case "number-sorter": {
          const r = sortNumbers(input, { order: numOrder, unique: uniqueNums });
          return { output: r.output, meta: `${r.numbers.length} numbers`, error: "" };
        }
        case "number-filter": {
          const r = filterNumbers(input, { condition: filterCond, thresholdA: threshA, thresholdB: threshB });
          return { output: r.output, meta: `${r.numbers.length} matched · ${r.removedCount} filtered out`, error: "" };
        }
        case "number-list-generator":
          return { output: generateNumberList({ start: numStart, end: numEnd, step: numStep, padZero, prefix: numPrefix, suffix: numSuffix }), error: "" };
        case "email-extractor": {
          const r = extractEmails(input, { deduplicate: dedupe, sort: sortItems });
          return { output: r.output, meta: `${r.emails.length} email(s) extracted`, error: "" };
        }
        case "empty-row-remover": {
          const r = removeEmptyDataRows(input, { delimiter });
          return { output: r.output, meta: `Removed ${r.removedCount} empty row(s)`, error: "" };
        }
        case "url-list-cleaner": {
          const r = cleanUrlList(input, { deduplicate: dedupe, stripTracking, stripTrailingSlash: stripSlash, sort: sortItems });
          return { output: r.output, meta: `${r.urls.length} valid URL(s) · ${r.invalid.length} skipped`, error: "" };
        }
        case "json-to-xml":
          return { output: jsonToXml(input), error: "" };
        case "xml-to-json":
          return { output: xmlToJson(input), error: "" };
        case "csv-formatter":
          return { output: formatCsv(input, { inDelimiter: delimiter, outDelimiter, quoteAll, alignColumns: alignCols }), error: "" };
        case "sample-size-calculator":
          return { sample: calculateSampleSize({ confidenceLevel: confLevel, marginOfErrorPercent: moe, populationProportionPercent: prop, populationSize: popSize }), error: "" };
        default:
          return { output: input, error: "" };
      }
    } catch (err) {
      return { output: "", error: err.message || "Processing failed." };
    }
  }, [
    toolId, input, secondCsv, delimiter, outDelimiter, hasHeader, inferTypes, quoteAll, alignCols,
    caseSensitive, keyColumn, unionHeaders, splitMode, chunkSize, splitCol, selectedCols,
    schema, dataCount, dataFormat, genNonce, numOrder, uniqueNums, filterCond, threshA, threshB,
    numStart, numEnd, numStep, padZero, numPrefix, numSuffix, stripTracking, stripSlash, dedupe, sortItems,
    confLevel, moe, prop, popSize
  ]);

  /* ── Sample Size Calculator ── */
  if (toolId === "sample-size-calculator") {
    return (
      <ToolWorkspace title={meta.title} description={meta.description} category="CSV & Data Tools" error={result.error}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Confidence Level</label>
            <select value={confLevel} onChange={(e) => setConfLevel(Number(e.target.value))} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm bg-white">
              {[80, 85, 90, 95, 98, 99].map((c) => <option key={c} value={c}>{c}%</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Margin of Error (%)</label>
            <input type="number" step="0.1" min="0.1" max="50" value={moe} onChange={(e) => setMoe(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Population Proportion (%)</label>
            <input type="number" min="1" max="99" value={prop} onChange={(e) => setProp(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Population Size (blank = infinite)</label>
            <input type="number" min="1" value={popSize} onChange={(e) => setPopSize(e.target.value)} placeholder="Unlimited" className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
          </div>
        </div>
        {result.sample && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard label="Recommended Sample Size" value={result.sample.sampleSize.toLocaleString()} highlight />
            <StatCard label="Infinite Population Baseline" value={result.sample.unlimitedSampleSize.toLocaleString()} />
            <StatCard label="Z-Score" value={result.sample.zScore} />
          </div>
        )}
      </ToolWorkspace>
    );
  }

  /* ── CSV Viewer ── */
  if (toolId === "csv-viewer") {
    const rows = result.rows || [];
    const headers = hasHeader && rows.length > 0 ? rows[0] : (rows[0] || []).map((_, i) => `Col ${i + 1}`);
    const body = hasHeader && rows.length > 0 ? rows.slice(1) : rows;
    const q = tableSearch.trim().toLowerCase();
    const filtered = q ? body.filter((r) => r.some((c) => c.toLowerCase().includes(q))) : body;
    const sorted = sortColIdx >= 0
      ? [...filtered].sort((a, b) => {
          const cmp = (a[sortColIdx] || "").localeCompare(b[sortColIdx] || "", undefined, { numeric: true });
          return sortDir === "desc" ? -cmp : cmp;
        })
      : filtered;

    return (
      <ToolWorkspace title={meta.title} description={meta.description} category="CSV & Data Tools" error={result.error}>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-50 text-indigo-700 font-semibold hover:bg-indigo-100">
                <Upload className="w-4 h-4" /> Upload CSV
              </button>
              <input ref={fileRef} type="file" accept=".csv,.tsv,.txt" onChange={(e) => handleFileUpload(e.target.files?.[0])} className="hidden" />
              <select value={delimiter} onChange={(e) => setDelimiter(e.target.value)} className="rounded-lg border border-gray-300 px-2.5 py-1.5 bg-white">
                <option value=",">Comma (,)</option>
                <option value=";">Semicolon (;)</option>
                <option value="\t">Tab</option>
                <option value="|">Pipe (|)</option>
              </select>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={hasHeader} onChange={(e) => setHasHeader(e.target.checked)} className="accent-indigo-600" />
                First row is header
              </label>
            </div>
            <input value={tableSearch} onChange={(e) => setTableSearch(e.target.value)} placeholder="Filter rows..." className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm w-full sm:w-56" />
          </div>

          <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={4} placeholder="Paste CSV data or upload a file..." className="w-full rounded-xl border border-gray-300 p-3 font-mono text-xs" />

          <div className="text-xs text-gray-500 font-medium">
            Showing {sorted.length} row(s) × {headers.length} column(s) — click any column header to sort
          </div>

          <div className="overflow-auto max-h-96 rounded-xl border border-gray-200">
            <table className="w-full text-sm border-collapse">
              <thead className="bg-gray-100 sticky top-0">
                <tr>
                  {headers.map((h, idx) => (
                    <th
                      key={idx}
                      onClick={() => {
                        if (sortColIdx === idx) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                        else { setSortColIdx(idx); setSortDir("asc"); }
                      }}
                      className="px-3 py-2 text-left font-semibold text-gray-700 border-b border-gray-200 cursor-pointer hover:bg-indigo-50 select-none whitespace-nowrap"
                    >
                      {h} {sortColIdx === idx ? (sortDir === "asc" ? "▲" : "▼") : ""}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {sorted.slice(0, 500).map((r, rIdx) => (
                  <tr key={rIdx} className="hover:bg-gray-50">
                    {headers.map((_, cIdx) => (
                      <td key={cIdx} className="px-3 py-2 text-gray-800 whitespace-nowrap">{r[cIdx] ?? ""}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </ToolWorkspace>
    );
  }

  /* ── Standard / Multi-Tool Data Workspaces ── */
  const isNoInputTool = toolId === "random-data-generator" || toolId === "number-list-generator";

  return (
    <ToolWorkspace title={meta.title} description={meta.description} category="CSV & Data Tools" error={result.error}>
      {/* Controls */}
      {toolId === "random-data-generator" && (
        <div className="mb-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Rows (1–500)</label>
              <input type="number" min={1} max={500} value={dataCount} onChange={(e) => setDataCount(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Output Format</label>
              <select value={dataFormat} onChange={(e) => setDataFormat(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white">
                <option value="json">JSON</option>
                <option value="csv">CSV</option>
                <option value="sql">SQL INSERT</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button type="button" onClick={() => setGenNonce((n) => n + 1)} className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700">
                Regenerate
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold uppercase text-gray-500">Schema Fields</span>
              <button type="button" onClick={() => setSchema((s) => [...s, { name: `field_${s.length + 1}`, type: "integer" }])} className="text-xs font-semibold text-indigo-600 hover:underline">
                + Add Field
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {schema.map((f, i) => (
                <div key={i} className="flex gap-1.5 items-center bg-gray-50 p-2 rounded-lg border border-gray-200">
                  <input value={f.name} onChange={(e) => setSchema((s) => s.map((x, idx) => idx === i ? { ...x, name: e.target.value } : x))} className="w-1/2 rounded border border-gray-300 px-2 py-1 text-xs font-mono" />
                  <select value={f.type} onChange={(e) => setSchema((s) => s.map((x, idx) => idx === i ? { ...x, type: e.target.value } : x))} className="w-1/2 rounded border border-gray-300 px-1.5 py-1 text-xs bg-white">
                    {["uuid", "fullName", "email", "integer", "float", "boolean", "date", "city", "country", "phone"].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  {schema.length > 1 && (
                    <button type="button" onClick={() => setSchema((s) => s.filter((_, idx) => idx !== i))} className="text-red-500 text-xs px-1">✕</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {toolId === "number-list-generator" && (
        <div className="mb-5 grid grid-cols-2 sm:grid-cols-6 gap-3 text-sm">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Start</label>
            <input type="number" value={numStart} onChange={(e) => setNumStart(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">End</label>
            <input type="number" value={numEnd} onChange={(e) => setNumEnd(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Step</label>
            <input type="number" step="any" value={numStep} onChange={(e) => setNumStep(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Zero Pad</label>
            <input type="number" min={0} max={20} value={padZero} onChange={(e) => setPadZero(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Prefix</label>
            <input value={numPrefix} onChange={(e) => setNumPrefix(e.target.value)} placeholder="ID-" className="w-full rounded-lg border border-gray-300 px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Suffix</label>
            <input value={numSuffix} onChange={(e) => setNumSuffix(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2" />
          </div>
        </div>
      )}

      {["csv-to-json", "json-to-csv", "csv-duplicate-remover", "csv-merger", "csv-splitter", "csv-cleaner", "csv-column-extractor", "csv-formatter", "empty-row-remover"].includes(toolId) && (
        <div className="mb-4 flex flex-wrap gap-4 items-center text-sm">
          {toolId !== "json-to-csv" && (
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-600">Input Delimiter:</span>
              <select value={delimiter} onChange={(e) => setDelimiter(e.target.value)} className="rounded-lg border border-gray-300 px-2.5 py-1.5 bg-white">
                <option value=",">Comma (,)</option>
                <option value=";">Semicolon (;)</option>
                <option value="\t">Tab</option>
                <option value="|">Pipe (|)</option>
              </select>
            </div>
          )}
          {(toolId === "json-to-csv" || toolId === "csv-formatter") && (
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-600">Output Delimiter:</span>
              <select value={outDelimiter} onChange={(e) => setOutDelimiter(e.target.value)} className="rounded-lg border border-gray-300 px-2.5 py-1.5 bg-white">
                <option value=",">Comma (,)</option>
                <option value=";">Semicolon (;)</option>
                <option value="\t">Tab</option>
                <option value="|">Pipe (|)</option>
              </select>
            </div>
          )}
          {["csv-to-json", "csv-duplicate-remover", "csv-splitter", "csv-column-extractor"].includes(toolId) && (
            <label className="inline-flex items-center gap-2 cursor-pointer text-gray-700">
              <input type="checkbox" checked={hasHeader} onChange={(e) => setHasHeader(e.target.checked)} className="accent-indigo-600" />
              First row is header
            </label>
          )}
          {toolId === "csv-to-json" && (
            <label className="inline-flex items-center gap-2 cursor-pointer text-gray-700">
              <input type="checkbox" checked={inferTypes} onChange={(e) => setInferTypes(e.target.checked)} className="accent-indigo-600" />
              Infer numbers &amp; booleans
            </label>
          )}
          {(toolId === "json-to-csv" || toolId === "csv-formatter") && (
            <label className="inline-flex items-center gap-2 cursor-pointer text-gray-700">
              <input type="checkbox" checked={quoteAll} onChange={(e) => setQuoteAll(e.target.checked)} className="accent-indigo-600" />
              Quote all cells
            </label>
          )}
          {toolId === "csv-formatter" && (
            <label className="inline-flex items-center gap-2 cursor-pointer text-gray-700">
              <input type="checkbox" checked={alignCols} onChange={(e) => setAlignCols(e.target.checked)} className="accent-indigo-600" />
              Pad / Align columns
            </label>
          )}
          {toolId === "csv-duplicate-remover" && (
            <>
              <input value={keyColumn} onChange={(e) => setKeyColumn(e.target.value)} placeholder="Key column (blank = full row)" className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm" />
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} className="accent-indigo-600" />
                Case-sensitive
              </label>
            </>
          )}
          {toolId === "csv-merger" && (
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={unionHeaders} onChange={(e) => setUnionHeaders(e.target.checked)} className="accent-indigo-600" />
              Align columns by header name (union)
            </label>
          )}
          {toolId === "csv-splitter" && (
            <>
              <select value={splitMode} onChange={(e) => setSplitMode(e.target.value)} className="rounded-lg border border-gray-300 px-2.5 py-1.5 bg-white">
                <option value="rows">By row count</option>
                <option value="column">Group by column</option>
              </select>
              {splitMode === "rows" ? (
                <input type="number" min={1} max={10000} value={chunkSize} onChange={(e) => setChunkSize(e.target.value)} className="w-24 rounded-lg border border-gray-300 px-2.5 py-1.5" />
              ) : (
                <input value={splitCol} onChange={(e) => setSplitCol(e.target.value)} placeholder="Column name" className="rounded-lg border border-gray-300 px-2.5 py-1.5" />
              )}
            </>
          )}
        </div>
      )}

      {toolId === "csv-column-extractor" && parsedHeaders.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {parsedHeaders.map((h) => {
            const active = selectedCols.includes(h);
            return (
              <button
                key={h}
                type="button"
                onClick={() => setSelectedCols((cols) => active ? cols.filter((c) => c !== h) : [...cols, h])}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${active ? "bg-indigo-600 text-white border-indigo-600" : "bg-gray-50 text-gray-700 border-gray-200"}`}
              >
                {h} {active ? "✓" : ""}
              </button>
            );
          })}
        </div>
      )}

      {toolId === "number-sorter" && (
        <div className="mb-4 flex flex-wrap gap-4 items-center text-sm">
          <select value={numOrder} onChange={(e) => setNumOrder(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-1.5 bg-white">
            <option value="asc">Ascending (Low → High)</option>
            <option value="desc">Descending (High → Low)</option>
          </select>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={uniqueNums} onChange={(e) => setUniqueNums(e.target.checked)} className="accent-indigo-600" />
            Remove duplicates
          </label>
        </div>
      )}

      {toolId === "number-filter" && (
        <div className="mb-4 flex flex-wrap gap-3 items-center text-sm">
          <select value={filterCond} onChange={(e) => setFilterCond(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-1.5 bg-white">
            <option value="gt">Greater than (&gt;)</option>
            <option value="gte">Greater or equal (&ge;)</option>
            <option value="lt">Less than (&lt;)</option>
            <option value="lte">Less or equal (&le;)</option>
            <option value="eq">Equal (=)</option>
            <option value="between">Between [A, B]</option>
            <option value="even">Even integers</option>
            <option value="odd">Odd integers</option>
            <option value="prime">Prime numbers</option>
            <option value="positive">Positive (&gt; 0)</option>
            <option value="negative">Negative (&lt; 0)</option>
            <option value="integer">Integers only</option>
          </select>
          {["gt", "gte", "lt", "lte", "eq", "between"].includes(filterCond) && (
            <input type="number" step="any" value={threshA} onChange={(e) => setThreshA(e.target.value)} className="w-28 rounded-lg border border-gray-300 px-3 py-1.5" />
          )}
          {filterCond === "between" && (
            <input type="number" step="any" value={threshB} onChange={(e) => setThreshB(e.target.value)} className="w-28 rounded-lg border border-gray-300 px-3 py-1.5" />
          )}
        </div>
      )}

      {(toolId === "email-extractor" || toolId === "url-list-cleaner") && (
        <div className="mb-4 flex flex-wrap gap-4 items-center text-sm text-gray-700">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={dedupe} onChange={(e) => setDedupe(e.target.checked)} className="accent-indigo-600" />
            Deduplicate
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={sortItems} onChange={(e) => setSortItems(e.target.checked)} className="accent-indigo-600" />
            Sort A–Z
          </label>
          {toolId === "url-list-cleaner" && (
            <>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={stripTracking} onChange={(e) => setStripTracking(e.target.checked)} className="accent-indigo-600" />
                Strip UTM / fbclid / gclid params
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={stripSlash} onChange={(e) => setStripSlash(e.target.checked)} className="accent-indigo-600" />
                Strip trailing slash
              </label>
            </>
          )}
        </div>
      )}

      {/* Input / Output Editors */}
      {isNoInputTool ? (
        <div className="space-y-4">
          <textarea readOnly value={result.output} rows={12} className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4 font-mono text-xs sm:text-sm" />
          <div className="flex justify-end gap-2">
            <CopyButton text={result.output} />
            <DownloadButton content={result.output} filename={`${toolId}.${dataFormat === "json" ? "json" : dataFormat === "csv" ? "csv" : "txt"}`} />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-semibold uppercase text-gray-500">
                    {toolId === "csv-merger" ? "CSV Input #1" : "Input"}
                  </label>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => fileRef.current?.click()} className="text-xs font-medium text-indigo-600 hover:underline">Upload File</button>
                    <input ref={fileRef} type="file" accept=".csv,.tsv,.json,.xml,.txt" onChange={(e) => handleFileUpload(e.target.files?.[0])} className="hidden" />
                    {meta.sample && <button type="button" onClick={() => setInput(meta.sample)} className="text-xs font-medium text-indigo-600 hover:underline">Sample</button>}
                  </div>
                </div>
                <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={toolId === "csv-merger" ? 6 : 11} className="w-full rounded-xl border border-gray-300 p-3.5 font-mono text-xs sm:text-sm focus:ring-2 focus:ring-indigo-400 outline-none" />
              </div>

              {toolId === "csv-merger" && (
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">CSV Input #2</label>
                  <textarea value={secondCsv} onChange={(e) => setSecondCsv(e.target.value)} rows={5} className="w-full rounded-xl border border-gray-300 p-3.5 font-mono text-xs sm:text-sm focus:ring-2 focus:ring-indigo-400 outline-none" />
                </div>
              )}
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-semibold uppercase text-gray-500">Output</label>
                {result.meta && <span className="text-xs font-medium text-indigo-600">{result.meta}</span>}
              </div>
              <textarea readOnly value={result.output} rows={11} className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3.5 font-mono text-xs sm:text-sm" />
            </div>
          </div>

          {toolId === "csv-splitter" && result.chunks?.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {result.chunks.map((c, idx) => (
                <DownloadButton key={idx} content={c.csv} filename={c.name} label={`${c.name} (${c.rowCount})`} />
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
            <ClearButton onClick={() => setInput("")} disabled={!input} />
            <div className="flex gap-2">
              <CopyButton text={result.output} />
              <DownloadButton content={result.output} filename={`${toolId}.${toolId.endsWith("json") ? "json" : toolId.endsWith("xml") ? "xml" : toolId.includes("csv") ? "csv" : "txt"}`} />
            </div>
          </div>
        </div>
      )}
    </ToolWorkspace>
  );
}
