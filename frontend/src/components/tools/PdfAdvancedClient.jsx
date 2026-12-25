"use client";

import React, { useRef, useState } from "react";
import { FileText, Upload } from "lucide-react";
import ToolWorkspace, { ClearButton, CopyButton, DownloadButton, StatCard } from "./ToolWorkspace";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";

const PDF_META = {
  "pdf-rotate": { title: "Rotate PDF", description: "Rotate all pages or specific page ranges by 90°, 180°, or 270°." },
  "pdf-reorder": { title: "Reorder PDF Pages", description: "Preview thumbnails and arrange PDF pages in any custom order." },
  "pdf-extract-pages": { title: "Extract PDF Pages", description: "Extract selected PDF pages into a new PDF or separate ZIP files." },
  "pdf-page-numbers": { title: "Add Page Numbers to PDF", description: "Stamp customizable page numbers at top or bottom positions across every page." },
  "pdf-watermark": { title: "Add PDF Watermark", description: "Overlay diagonal or centered text watermarks with custom color, size, and opacity." },
  "pdf-metadata-viewer": { title: "PDF Metadata Viewer", description: "Inspect PDF document properties, author, creator, dates, encryption, and page dimensions." },
  "pdf-to-png": { title: "PDF to PNG", description: "Render PDF pages as crisp lossless PNG images (ZIP archive for multi-page PDFs)." },
  "pdf-compare": { title: "Compare PDF Files", description: "Compare text differences between two PDF files page-by-page and download a diff report." },
  "pdf-page-counter": { title: "PDF Page Counter", description: "Count pages across one or multiple PDF files instantaneously." },
  "pdf-metadata-editor": { title: "PDF Metadata Editor", description: "Edit or clear Title, Author, Subject, Keywords, and Creator metadata fields." },
};

export default function PdfAdvancedClient({ toolId }) {
  const meta = PDF_META[toolId] || { title: toolId, description: "" };
  const isMultiUpload = toolId === "pdf-compare" || toolId === "pdf-page-counter";
  const supportsThumbPreview = toolId === "pdf-reorder" || toolId === "pdf-extract-pages";

  const [files, setFiles] = useState([]);
  const [sourceUrl, setSourceUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  // Thumbnails for reorder / extract
  const [thumbnails, setThumbnails] = useState([]);
  const [pdfToken, setPdfToken] = useState("");
  const [pageOrder, setPageOrder] = useState("");
  const [selectedExtract, setSelectedExtract] = useState(new Set());

  // Tool options
  const [angle, setAngle] = useState("90");
  const [pagesRange, setPagesRange] = useState("");
  const [extractMode, setExtractMode] = useState("single");
  const [numPos, setNumPos] = useState("bottom-center");
  const [numStart, setNumStart] = useState("1");
  const [numFmt, setNumFmt] = useState("Page {n} of {total}");
  const [numSize, setNumSize] = useState("10");
  const [wmText, setWmText] = useState("CONFIDENTIAL");
  const [wmOpacity, setWmOpacity] = useState("0.25");
  const [wmAngle, setWmAngle] = useState("45");
  const [wmSize, setWmSize] = useState("48");
  const [wmColor, setWmColor] = useState("#4F46E5");
  const [pngDpi, setPngDpi] = useState("144");
  const [metaFields, setMetaFields] = useState({ title: "", author: "", subject: "", keywords: "", creator: "", clearExisting: false });

  const fileInputRef = useRef(null);

  async function onFilesSelected(list) {
    const arr = Array.from(list || []).filter((f) => f.name.toLowerCase().endsWith(".pdf"));
    if (arr.length === 0) {
      setError("Please select valid PDF file(s).");
      return;
    }
    setError("");
    setResult(null);
    setFiles(isMultiUpload ? arr : [arr[0]]);
    setSourceUrl("");

    if (supportsThumbPreview) {
      await loadThumbnails(arr[0], "");
    }
  }

  async function loadThumbnails(f, url) {
    setBusy(true);
    setError("");
    try {
      const fd = new FormData();
      if (f) fd.append("file", f);
      else if (url) fd.append("url", url);
      const res = await fetch(`${API_BASE}/api/convert/pdf-split/preview`, { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Could not load page previews.");
      setThumbnails(data.thumbnails || []);
      setPdfToken(data.pdfToken || "");
      const defaultOrder = (data.thumbnails || []).map((t) => t.page).join(",");
      setPageOrder(defaultOrder);
      setSelectedExtract(new Set());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function movePageInOrder(index, dir) {
    const parts = pageOrder.split(",").map((x) => x.trim()).filter(Boolean);
    const target = index + dir;
    if (target < 0 || target >= parts.length) return;
    [parts[index], parts[target]] = [parts[target], parts[index]];
    setPageOrder(parts.join(","));
  }

  function toggleExtractPage(pageNum) {
    setSelectedExtract((prev) => {
      const next = new Set(prev);
      if (next.has(pageNum)) next.delete(pageNum);
      else next.add(pageNum);
      setPagesRange(Array.from(next).sort((a, b) => a - b).join(","));
      return next;
    });
  }

  async function handleRun() {
    setError("");
    setResult(null);

    if (toolId === "pdf-compare" && files.length !== 2) {
      setError("Please upload exactly 2 PDF files to compare.");
      return;
    }
    if (!isMultiUpload && files.length === 0 && !sourceUrl.trim() && !pdfToken) {
      setError("Please upload a PDF file or enter a PDF URL.");
      return;
    }
    if (isMultiUpload && files.length === 0 && !sourceUrl.trim()) {
      setError("Please upload PDF file(s).");
      return;
    }

    setBusy(true);
    try {
      const fd = new FormData();
      if (pdfToken && (toolId === "pdf-reorder" || toolId === "pdf-extract-pages")) {
        fd.append("pdfToken", pdfToken);
      } else if (isMultiUpload) {
        files.forEach((f) => fd.append("files", f));
        if (files.length === 0 && sourceUrl.trim()) fd.append("url", sourceUrl.trim());
      } else {
        if (files[0]) fd.append("file", files[0]);
        else fd.append("url", sourceUrl.trim());
      }

      if (toolId === "pdf-rotate") {
        fd.append("angle", angle);
        if (pagesRange.trim()) fd.append("pages", pagesRange.trim());
      } else if (toolId === "pdf-reorder") {
        fd.append("order", pageOrder.trim());
      } else if (toolId === "pdf-extract-pages") {
        fd.append("pages", pagesRange.trim());
        fd.append("output_mode", extractMode);
      } else if (toolId === "pdf-page-numbers") {
        fd.append("position", numPos);
        fd.append("start_number", numStart);
        fd.append("format_str", numFmt);
        fd.append("font_size", numSize);
      } else if (toolId === "pdf-watermark") {
        fd.append("text", wmText);
        fd.append("opacity", wmOpacity);
        fd.append("angle", wmAngle);
        fd.append("font_size", wmSize);
        fd.append("color", wmColor);
      } else if (toolId === "pdf-to-png") {
        fd.append("dpi", pngDpi);
      } else if (toolId === "pdf-metadata-editor") {
        fd.append("title", metaFields.title);
        fd.append("author", metaFields.author);
        fd.append("subject", metaFields.subject);
        fd.append("keywords", metaFields.keywords);
        fd.append("creator", metaFields.creator);
        fd.append("clear_existing", String(metaFields.clearExisting));
      }

      const res = await fetch(`${API_BASE}/api/convert/${toolId}`, { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Operation failed.");
      if (data.downloadUrl) {
        data.downloadUrl = data.downloadUrl.startsWith("/api/")
          ? data.downloadUrl
          : data.downloadUrl.replace("/uploads/", "/api/download/");
      }
      setResult(data);
    } catch (err) {
      setError(err.message || "Request failed.");
    } finally {
      setBusy(false);
    }
  }

  function resetAll() {
    setFiles([]);
    setSourceUrl("");
    setThumbnails([]);
    setPdfToken("");
    setResult(null);
    setError("");
  }

  return (
    <ToolWorkspace title={meta.title} description={meta.description} category="PDF Tools" error={error}>
      <div className="space-y-6">
        {/* Upload Zone */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-gray-300 hover:border-indigo-400 hover:bg-indigo-50/40 rounded-2xl p-6 text-center cursor-pointer transition"
        >
          <Upload className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
          <div className="font-semibold text-gray-800">
            {toolId === "pdf-compare"
              ? "Click to select 2 PDF files to compare"
              : isMultiUpload
              ? "Click to select one or more PDF files"
              : "Click to choose a PDF file"}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {files.length > 0 ? files.map((f) => f.name).join(" · ") : "Supports local PDF uploads"}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            multiple={isMultiUpload}
            onChange={(e) => onFilesSelected(e.target.files)}
            className="hidden"
          />
        </div>

        {!isMultiUpload && (
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={sourceUrl}
              onChange={(e) => { setSourceUrl(e.target.value); setFiles([]); }}
              placeholder="Or paste direct public PDF URL (https://...)"
              className="flex-1 rounded-xl border border-gray-300 px-3.5 py-2 text-sm focus:ring-2 focus:ring-indigo-400 outline-none"
            />
            {supportsThumbPreview && sourceUrl.trim() && (
              <button
                type="button"
                onClick={() => loadThumbnails(null, sourceUrl.trim())}
                className="px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 font-semibold text-sm hover:bg-indigo-100"
              >
                Load Previews
              </button>
            )}
          </div>
        )}

        {/* Tool-specific settings */}
        {toolId === "pdf-rotate" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Rotation Angle (Clockwise)</label>
              <select value={angle} onChange={(e) => setAngle(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 bg-white">
                <option value="90">90° Clockwise</option>
                <option value="180">180° Upside Down</option>
                <option value="270">270° (90° Counter-Clockwise)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Pages (optional, e.g. 1,3-5 — blank = all)</label>
              <input value={pagesRange} onChange={(e) => setPagesRange(e.target.value)} placeholder="All pages" className="w-full rounded-xl border border-gray-300 px-3 py-2" />
            </div>
          </div>
        )}

        {toolId === "pdf-reorder" && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">New Page Order (comma-separated 1-indexed pages)</label>
              <input value={pageOrder} onChange={(e) => setPageOrder(e.target.value)} placeholder="e.g. 3,1,2" className="w-full rounded-xl border border-gray-300 px-3.5 py-2 font-mono text-sm" />
            </div>
            {thumbnails.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                {pageOrder.split(",").map((p) => p.trim()).filter(Boolean).map((pStr, idx, arr) => {
                  const thumb = thumbnails.find((t) => String(t.page) === pStr);
                  return (
                    <div key={`${pStr}-${idx}`} className="border border-gray-200 rounded-xl p-2 bg-gray-50 text-center">
                      {thumb && <img src={thumb.dataUrl} alt={`Page ${pStr}`} className="w-full h-32 object-contain bg-white rounded border mb-2" />}
                      <div className="text-xs font-bold text-gray-700 mb-1.5">Page {pStr}</div>
                      <div className="flex justify-center gap-1">
                        <button type="button" onClick={() => movePageInOrder(idx, -1)} disabled={idx === 0} className="px-2 py-0.5 rounded bg-white border text-xs disabled:opacity-30">←</button>
                        <button type="button" onClick={() => movePageInOrder(idx, 1)} disabled={idx === arr.length - 1} className="px-2 py-0.5 rounded bg-white border text-xs disabled:opacity-30">→</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {toolId === "pdf-extract-pages" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Pages to Extract (e.g. 1-3,5)</label>
                <input value={pagesRange} onChange={(e) => setPagesRange(e.target.value)} placeholder="Click thumbnails below or enter e.g. 1-3,5" className="w-full rounded-xl border border-gray-300 px-3.5 py-2 font-mono text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Output Format</label>
                <select value={extractMode} onChange={(e) => setExtractMode(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 bg-white">
                  <option value="single">Combined into 1 PDF</option>
                  <option value="zip">Separate PDFs (ZIP archive)</option>
                </select>
              </div>
            </div>
            {thumbnails.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                {thumbnails.map((t) => {
                  const active = selectedExtract.has(t.page);
                  return (
                    <button
                      type="button"
                      key={t.page}
                      onClick={() => toggleExtractPage(t.page)}
                      className={`border-2 rounded-xl p-2 text-center transition ${active ? "border-indigo-600 bg-indigo-50" : "border-gray-200 bg-gray-50 hover:border-indigo-300"}`}
                    >
                      <img src={t.dataUrl} alt={`Page ${t.page}`} className="w-full h-32 object-contain bg-white rounded border mb-1.5" />
                      <div className="text-xs font-bold text-gray-800">Page {t.page} {active ? "✓" : ""}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {toolId === "pdf-page-numbers" && (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-sm">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Position</label>
              <select value={numPos} onChange={(e) => setNumPos(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 bg-white">
                <option value="bottom-center">Bottom Center</option>
                <option value="bottom-right">Bottom Right</option>
                <option value="bottom-left">Bottom Left</option>
                <option value="top-center">Top Center</option>
                <option value="top-right">Top Right</option>
                <option value="top-left">Top Left</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Start Number</label>
              <input type="number" min={1} value={numStart} onChange={(e) => setNumStart(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Format ({`{n}`}, {`{total}`})</label>
              <input value={numFmt} onChange={(e) => setNumFmt(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Font Size (pt)</label>
              <input type="number" min={6} max={36} value={numSize} onChange={(e) => setNumSize(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2" />
            </div>
          </div>
        )}

        {toolId === "pdf-watermark" && (
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-sm">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-600 mb-1">Watermark Text</label>
              <input value={wmText} onChange={(e) => setWmText(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Opacity ({wmOpacity})</label>
              <input type="range" min="0.05" max="1" step="0.05" value={wmOpacity} onChange={(e) => setWmOpacity(e.target.value)} className="w-full accent-indigo-600 mt-2" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Angle (°)</label>
              <input type="number" min={-90} max={90} value={wmAngle} onChange={(e) => setWmAngle(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Color &amp; Size</label>
              <div className="flex gap-2">
                <input type="color" value={wmColor} onChange={(e) => setWmColor(e.target.value)} className="w-10 h-9 rounded border" />
                <input type="number" min={10} max={120} value={wmSize} onChange={(e) => setWmSize(e.target.value)} className="w-full rounded-xl border border-gray-300 px-2 py-2" />
              </div>
            </div>
          </div>
        )}

        {toolId === "pdf-to-png" && (
          <div className="max-w-xs text-sm">
            <label className="block text-xs font-semibold text-gray-600 mb-1">Output Resolution (DPI)</label>
            <select value={pngDpi} onChange={(e) => setPngDpi(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 bg-white">
              <option value="72">72 DPI (Screen)</option>
              <option value="144">144 DPI (High Quality)</option>
              <option value="216">216 DPI (Print Ready)</option>
              <option value="300">300 DPI (Ultra Crisp)</option>
            </select>
          </div>
        )}

        {toolId === "pdf-metadata-editor" && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[["title", "Title"], ["author", "Author"], ["subject", "Subject"], ["keywords", "Keywords"], ["creator", "Creator App"]].map(([k, lbl]) => (
                <div key={k}>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">{lbl}</label>
                  <input value={metaFields[k]} onChange={(e) => setMetaFields((m) => ({ ...m, [k]: e.target.value }))} placeholder={`Set ${lbl} (leave blank to keep existing)`} className="w-full rounded-xl border border-gray-300 px-3 py-2" />
                </div>
              ))}
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer text-gray-700">
              <input type="checkbox" checked={metaFields.clearExisting} onChange={(e) => setMetaFields((m) => ({ ...m, clearExisting: e.target.checked }))} className="accent-indigo-600" />
              Strip existing metadata before applying updates
            </label>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ClearButton onClick={resetAll} disabled={busy} />
          <button
            type="button"
            onClick={handleRun}
            disabled={busy}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 disabled:bg-gray-300 transition shadow-sm"
          >
            {busy ? "Processing…" : `Run ${meta.title}`}
          </button>
        </div>

        {/* Results */}
        {result && (
          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 space-y-4">
            {result.downloadUrl && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm font-semibold text-green-700">✅ File ready for download</div>
                <a
                  href={result.downloadUrl}
                  download
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700 shadow-sm"
                >
                  ⬇️ Download Result
                </a>
              </div>
            )}

            {toolId === "pdf-metadata-viewer" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <StatCard label="Pages" value={result.pageCount ?? "Encrypted"} highlight />
                  <StatCard label="File Size" value={`${(result.fileSizeBytes / 1024).toFixed(2)} KB`} />
                  <StatCard label="Encrypted" value={result.isEncrypted ? "Yes" : "No"} />
                </div>
                <div className="rounded-xl bg-white border border-gray-200 p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold uppercase text-gray-500">Document Metadata</span>
                    <CopyButton text={JSON.stringify(result.metadata, null, 2)} label="Copy JSON" />
                  </div>
                  {Object.keys(result.metadata || {}).length === 0 ? (
                    <p className="text-sm text-gray-500">No metadata fields found in this PDF.</p>
                  ) : (
                    <dl className="divide-y divide-gray-100 text-sm">
                      {Object.entries(result.metadata).map(([k, v]) => (
                        <div key={k} className="py-2 flex flex-col sm:flex-row sm:justify-between gap-1">
                          <dt className="font-semibold text-gray-700">{k}</dt>
                          <dd className="text-gray-600 font-mono text-xs break-all">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
              </div>
            )}

            {toolId === "pdf-compare" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <StatCard label="Status" value={result.identical ? "Identical Text" : "Differences Found"} highlight />
                  <StatCard label="File 1 Pages" value={result.totalPagesA} />
                  <StatCard label="File 2 Pages" value={result.totalPagesB} />
                  <StatCard label="Changed Pages" value={result.changedPagesCount} />
                </div>
                {(result.changedPages || []).map((cp) => (
                  <div key={cp.page} className="bg-white rounded-xl border border-gray-200 p-3">
                    <div className="text-xs font-bold text-gray-700 mb-1">Page {cp.page} Diff</div>
                    <pre className="text-xs font-mono text-gray-700 overflow-x-auto whitespace-pre-wrap">{cp.diffPreview}</pre>
                  </div>
                ))}
              </div>
            )}

            {toolId === "pdf-page-counter" && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <StatCard label="Total Pages" value={result.totalPages} highlight />
                  <StatCard label="Total PDF Files" value={result.totalFiles} />
                </div>
                <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
                  {(result.files || []).map((f, idx) => (
                    <div key={idx} className="px-4 py-2.5 flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 font-medium text-gray-800 truncate">
                        <FileText className="w-4 h-4 text-indigo-500 shrink-0" />
                        {f.filename}
                      </span>
                      <span className="font-mono font-bold text-indigo-700 shrink-0">
                        {f.encrypted ? "Encrypted" : `${f.pages} pages`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolWorkspace>
  );
}
