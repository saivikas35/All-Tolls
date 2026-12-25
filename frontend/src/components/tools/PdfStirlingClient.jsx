"use client";

import React, { useEffect, useRef, useState } from "react";
import { FileCheck, FileText, ShieldAlert, Upload } from "lucide-react";
import ToolWorkspace, { ClearButton, CopyButton, DownloadButton, StatCard } from "./ToolWorkspace";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";

const STIRLING_META = {
  "pdf-redact": {
    title: "Redact PDF",
    category: "Optimize PDF",
    description:
      "Permanently scrub keywords, emails, phone numbers, or selected regions from a PDF (removes underlying text, not just black boxes).",
  },
  "pdf-sanitize": {
    title: "Sanitize PDF",
    category: "Optimize PDF",
    description:
      "Strip embedded JavaScript, OpenAction triggers, external URI links, embedded attachments, and hidden metadata for safe sharing.",
  },
  "pdf-crop": {
    title: "Crop PDF",
    category: "Organize PDF",
    description:
      "Trim top, right, bottom, and left page margins in points (pt) or percentages (%) across all or selected pages.",
  },
  "pdf-nup": {
    title: "N-Up / Multi-Page Layout PDF",
    category: "Organize PDF",
    description:
      "Arrange 2, 4, 6, or 9 PDF pages onto each output sheet while preserving crisp vector text.",
  },
  "pdf-booklet": {
    title: "Booklet PDF Maker",
    category: "Organize PDF",
    description:
      "Impose pages 2-up in saddle-stitch booklet order ready for double-sided printing and folding.",
  },
  "pdf-overlay": {
    title: "Overlay / Stamp PDF",
    category: "Organize PDF",
    description:
      "Stamp or underlay a second PDF (letterhead, background template, or confidential stamp) over every page.",
  },
  "pdf-extract-images": {
    title: "Extract Images from PDF",
    category: "Convert from PDF",
    description:
      "Extract all embedded raster images from a PDF document and download them together in a ZIP archive.",
  },
  "pdf-resize": {
    title: "Resize / Scale PDF Pages",
    category: "Organize PDF",
    description:
      "Standardize PDF page sizes to A4, Letter, Legal, A3, A5, or scale pages by a custom percentage.",
  },
  "pdf-grayscale": {
    title: "Grayscale / B&W PDF",
    category: "Optimize PDF",
    description:
      "Convert full-color PDF documents into ink-saving grayscale or high-contrast black & white pages.",
  },
  "pdf-inspector": {
    title: "PDF Inspector & Security Audit",
    category: "Optimize PDF",
    description:
      "Inspect PDF version, fonts, form fields, links, annotations, page dimensions, embedded files, and JavaScript triggers.",
  },
  "pdf-to-text": {
    title: "PDF to Text & Markdown",
    category: "Convert from PDF",
    description:
      "Extract clean reading-order text or Markdown formatted by page with instant copy and download.",
  },
  "pdf-blank-pages": {
    title: "Remove / Insert Blank Pages",
    category: "Organize PDF",
    description:
      "Automatically detect and strip blank scanned pages, or insert matching blank pages after chosen page numbers.",
  },
};

export default function PdfStirlingClient({ toolId }) {
  const meta = STIRLING_META[toolId] || { title: toolId, category: "Organize PDF", description: "" };

  const [file, setFile] = useState(null);
  const [overlayFile, setOverlayFile] = useState(null);
  const [sourceUrl, setSourceUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  // Redact state + visual box selector
  const [redactTerms, setRedactTerms] = useState("");
  const [redactEmails, setRedactEmails] = useState(false);
  const [redactPhones, setRedactPhones] = useState(false);
  const [redactColor, setRedactColor] = useState("#000000");
  const [redactRects, setRedactRects] = useState([]);
  const [redactDraft, setRedactDraft] = useState(null);
  const [previewPage, setPreviewPage] = useState(1);
  const [previewNumPages, setPreviewNumPages] = useState(0);
  const [previewSize, setPreviewSize] = useState({ width: 520, height: 680 });
  const previewCanvasRef = useRef(null);
  const previewSvgRef = useRef(null);
  const previewDocRef = useRef(null);

  // Sanitize options
  const [stripMetadata, setStripMetadata] = useState(true);
  const [stripJs, setStripJs] = useState(true);
  const [stripLinks, setStripLinks] = useState(true);
  const [stripAnnots, setStripAnnots] = useState(false);
  const [stripEmbedded, setStripEmbedded] = useState(true);

  // Crop options
  const [cropLeft, setCropLeft] = useState("20");
  const [cropRight, setCropRight] = useState("20");
  const [cropTop, setCropTop] = useState("20");
  const [cropBottom, setCropBottom] = useState("20");
  const [cropUnit, setCropUnit] = useState("pt");
  const [cropPages, setCropPages] = useState("");

  // N-Up / Booklet / Overlay / Resize / Grayscale / ToText / BlankPages
  const [nupCount, setNupCount] = useState("2");
  const [nupOrient, setNupOrient] = useState("auto");
  const [bookletRtl, setBookletRtl] = useState(false);
  const [overlayMode, setOverlayMode] = useState("repeat");
  const [overlayPos, setOverlayPos] = useState("over");
  const [paperSize, setPaperSize] = useState("a4");
  const [scalePct, setScalePct] = useState("100");
  const [resizeOrient, setResizeOrient] = useState("portrait");
  const [grayMode, setGrayMode] = useState("grayscale");
  const [grayDpi, setGrayDpi] = useState("150");
  const [textFormat, setTextFormat] = useState("markdown");
  const [blankAction, setBlankAction] = useState("remove_blank");
  const [afterPages, setAfterPages] = useState("1");

  const fileInputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    async function renderRedactPreview() {
      if (toolId !== "pdf-redact" || !previewDocRef.current || !previewCanvasRef.current) return;
      const page = await previewDocRef.current.getPage(previewPage);
      if (cancelled) return;
      const vp = page.getViewport({ scale: 1.0 });
      const scale = Math.min(1.25, 560 / vp.width);
      const scaledVp = page.getViewport({ scale });
      const c = previewCanvasRef.current;
      c.width = Math.floor(scaledVp.width);
      c.height = Math.floor(scaledVp.height);
      setPreviewSize({ width: c.width, height: c.height });
      await page.render({ canvasContext: c.getContext("2d"), viewport: scaledVp }).promise;
    }
    renderRedactPreview();
    return () => {
      cancelled = true;
    };
  }, [toolId, file, previewPage]);

  async function handleFileSelect(f) {
    if (!f || !f.name.toLowerCase().endsWith(".pdf")) {
      setError("Please select a valid PDF file.");
      return;
    }
    setFile(f);
    setSourceUrl("");
    setError("");
    setResult(null);
    setRedactRects([]);
    setPreviewPage(1);

    if (toolId === "pdf-redact") {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const bytes = new Uint8Array(await f.arrayBuffer());
        const doc = await pdfjs.getDocument({ data: bytes }).promise;
        previewDocRef.current = doc;
        setPreviewNumPages(doc.numPages);
      } catch {
        setPreviewNumPages(0);
      }
    }
  }

  function normPt(e) {
    const r = previewSvgRef.current.getBoundingClientRect();
    return {
      nx: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
      ny: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
    };
  }

  async function handleRun(e) {
    if (e) e.preventDefault();
    setError("");
    setResult(null);

    if (!file && (!sourceUrl.trim() || toolId === "pdf-overlay")) {
      setError(toolId === "pdf-overlay" ? "Upload both a base PDF and an overlay PDF." : "Upload a PDF file or provide a URL.");
      return;
    }
    if (toolId === "pdf-overlay" && !overlayFile) {
      setError("Please upload the overlay/letterhead PDF file as well.");
      return;
    }

    setBusy(true);
    try {
      const fd = new FormData();
      if (file) fd.append("file", file);
      if (sourceUrl.trim() && toolId !== "pdf-overlay") fd.append("url", sourceUrl.trim());

      if (toolId === "pdf-redact") {
        fd.append("terms", redactTerms);
        fd.append("redact_emails", String(redactEmails));
        fd.append("redact_phones", String(redactPhones));
        fd.append("rects_json", JSON.stringify(redactRects));
        fd.append("fill_color", redactColor);
      } else if (toolId === "pdf-sanitize") {
        fd.append("strip_metadata", String(stripMetadata));
        fd.append("strip_js", String(stripJs));
        fd.append("strip_links", String(stripLinks));
        fd.append("strip_annotations", String(stripAnnots));
        fd.append("strip_embedded", String(stripEmbedded));
      } else if (toolId === "pdf-crop") {
        fd.append("left", cropLeft || "0");
        fd.append("right", cropRight || "0");
        fd.append("top", cropTop || "0");
        fd.append("bottom", cropBottom || "0");
        fd.append("unit", cropUnit);
        fd.append("pages", cropPages);
      } else if (toolId === "pdf-nup") {
        fd.append("pages_per_sheet", nupCount);
        fd.append("orientation", nupOrient);
      } else if (toolId === "pdf-booklet") {
        fd.append("right_to_left", String(bookletRtl));
      } else if (toolId === "pdf-overlay") {
        fd.append("overlay_file", overlayFile);
        fd.append("mode", overlayMode);
        fd.append("position", overlayPos);
      } else if (toolId === "pdf-resize") {
        fd.append("page_size", paperSize);
        fd.append("scale_pct", scalePct || "100");
        fd.append("orientation", resizeOrient);
      } else if (toolId === "pdf-grayscale") {
        fd.append("mode", grayMode);
        fd.append("dpi", grayDpi);
      } else if (toolId === "pdf-to-text") {
        fd.append("format", textFormat);
      } else if (toolId === "pdf-blank-pages") {
        fd.append("action", blankAction);
        fd.append("after_pages", afterPages);
      }

      const res = await fetch(`${API_BASE}/api/convert/${toolId}`, { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Operation failed.");
      setResult(data);
    } catch (err) {
      setError(err.message || "Request failed.");
    } finally {
      setBusy(false);
    }
  }

  function clearAll() {
    setFile(null);
    setOverlayFile(null);
    setSourceUrl("");
    setResult(null);
    setError("");
    setRedactRects([]);
    previewDocRef.current = null;
    setPreviewNumPages(0);
  }

  return (
    <ToolWorkspace
      title={meta.title}
      description={meta.description}
      category={meta.category}
      error={error}
      relatedTools={[
        { label: "Interactive PDF Editor", href: "/convert/pdf-editor", active: false },
        { label: "Redact PDF", href: "/convert/pdf-redact", active: toolId === "pdf-redact" },
        { label: "Sanitize PDF", href: "/convert/pdf-sanitize", active: toolId === "pdf-sanitize" },
        { label: "Crop PDF", href: "/convert/pdf-crop", active: toolId === "pdf-crop" },
        { label: "Booklet PDF", href: "/convert/pdf-booklet", active: toolId === "pdf-booklet" },
        { label: "PDF Inspector", href: "/convert/pdf-inspector", active: toolId === "pdf-inspector" },
      ]}
      headerActions={<ClearButton onClick={clearAll} />}
    >
      <form onSubmit={handleRun} className="space-y-5">
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer?.files?.[0]) handleFileSelect(e.dataTransfer.files[0]);
          }}
          className="border-2 border-dashed border-gray-300 hover:border-indigo-400 rounded-xl p-8 text-center cursor-pointer bg-gray-50/70 transition"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
          />
          <Upload className="w-8 h-8 text-indigo-500 mx-auto mb-2" />
          <p className="text-sm font-semibold text-gray-800">
            {file ? file.name : "Upload Base PDF or drag & drop here"}
          </p>
          {file && (
            <p className="text-xs text-gray-500 mt-1">{(file.size / 1024).toFixed(1)} KB selected</p>
          )}
        </div>

        {toolId !== "pdf-overlay" && (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
              Or paste remote PDF URL
            </label>
            <input
              type="url"
              value={sourceUrl}
              onChange={(e) => {
                setSourceUrl(e.target.value);
                if (e.target.value) setFile(null);
              }}
              placeholder="https://example.com/document.pdf"
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>
        )}

        {/* Tool-Specific Controls */}
        {toolId === "pdf-redact" && (
          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Exact text / keywords to permanently redact (comma or newline separated)
                </label>
                <textarea
                  rows={3}
                  value={redactTerms}
                  onChange={(e) => setRedactTerms(e.target.value)}
                  placeholder="CONFIDENTIAL, SSN, John Doe"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                />
              </div>
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-gray-700">Automatic PII Scrubbers</label>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input type="checkbox" checked={redactEmails} onChange={(e) => setRedactEmails(e.target.checked)} />
                  Auto-redact email addresses
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input type="checkbox" checked={redactPhones} onChange={(e) => setRedactPhones(e.target.checked)} />
                  Auto-redact phone numbers
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  Box color:
                  <input type="color" value={redactColor} onChange={(e) => setRedactColor(e.target.value)} className="w-7 h-7 rounded" />
                </label>
              </div>
            </div>

            {previewNumPages > 0 && (
              <div className="space-y-2 pt-2 border-t border-gray-200">
                <div className="flex items-center justify-between text-xs text-gray-600">
                  <span>Click and drag directly on the page preview to draw custom redaction boxes ({redactRects.length} drawn)</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRedactRects((r) => r.slice(0, -1))}
                      className="px-2 py-1 rounded border bg-white hover:bg-gray-100"
                    >
                      Undo Box
                    </button>
                    <button
                      type="button"
                      disabled={previewPage <= 1}
                      onClick={() => setPreviewPage((p) => p - 1)}
                      className="px-2 py-1 rounded border bg-white disabled:opacity-40"
                    >
                      Prev
                    </button>
                    <span>
                      {previewPage} / {previewNumPages}
                    </span>
                    <button
                      type="button"
                      disabled={previewPage >= previewNumPages}
                      onClick={() => setPreviewPage((p) => p + 1)}
                      className="px-2 py-1 rounded border bg-white disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
                <div className="overflow-auto flex justify-center bg-gray-100 p-3 rounded-lg border">
                  <div className="relative bg-white shadow" style={{ width: previewSize.width, height: previewSize.height }}>
                    <canvas ref={previewCanvasRef} className="block" />
                    <svg
                      ref={previewSvgRef}
                      viewBox={`0 0 ${previewSize.width} ${previewSize.height}`}
                      className="absolute inset-0 w-full h-full cursor-crosshair touch-none"
                      onPointerDown={(e) => {
                        const pt = normPt(e);
                        setRedactDraft({ start: pt, end: pt });
                      }}
                      onPointerMove={(e) => {
                        if (!redactDraft) return;
                        const pt = normPt(e);
                        setRedactDraft((d) => (d ? { ...d, end: pt } : null));
                      }}
                      onPointerUp={() => {
                        if (!redactDraft) return;
                        const x = Math.min(redactDraft.start.nx, redactDraft.end.nx);
                        const y = Math.min(redactDraft.start.ny, redactDraft.end.ny);
                        const w = Math.abs(redactDraft.end.nx - redactDraft.start.nx);
                        const h = Math.abs(redactDraft.end.ny - redactDraft.start.ny);
                        if (w > 0.01 && h > 0.01) {
                          setRedactRects((prev) => [...prev, { page: previewPage, x, y, w, h }]);
                        }
                        setRedactDraft(null);
                      }}
                    >
                      {redactRects
                        .filter((r) => r.page === previewPage)
                        .map((r, i) => (
                          <rect
                            key={i}
                            x={r.x * previewSize.width}
                            y={r.y * previewSize.height}
                            width={r.w * previewSize.width}
                            height={r.h * previewSize.height}
                            fill={redactColor}
                            fillOpacity={0.75}
                          />
                        ))}
                      {redactDraft && (
                        <rect
                          x={Math.min(redactDraft.start.nx, redactDraft.end.nx) * previewSize.width}
                          y={Math.min(redactDraft.start.ny, redactDraft.end.ny) * previewSize.height}
                          width={Math.abs(redactDraft.end.nx - redactDraft.start.nx) * previewSize.width}
                          height={Math.abs(redactDraft.end.ny - redactDraft.start.ny) * previewSize.height}
                          fill={redactColor}
                          fillOpacity={0.4}
                          stroke="#ef4444"
                        />
                      )}
                    </svg>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {toolId === "pdf-sanitize" && (
          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" checked={stripJs} onChange={(e) => setStripJs(e.target.checked)} /> Remove JavaScript & Auto-Run Actions</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={stripLinks} onChange={(e) => setStripLinks(e.target.checked)} /> Remove Hyperlinks (/Link annotations)</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={stripEmbedded} onChange={(e) => setStripEmbedded(e.target.checked)} /> Remove Embedded Attachments</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={stripMetadata} onChange={(e) => setStripMetadata(e.target.checked)} /> Scrub XMP & Info Metadata</label>
            <label className="flex items-center gap-2 sm:col-span-2"><input type="checkbox" checked={stripAnnots} onChange={(e) => setStripAnnots(e.target.checked)} /> Strip all comments & annotations</label>
          </div>
        )}

        {toolId === "pdf-crop" && (
          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
              {[
                ["Top Margin", cropTop, setCropTop],
                ["Right Margin", cropRight, setCropRight],
                ["Bottom Margin", cropBottom, setCropBottom],
                ["Left Margin", cropLeft, setCropLeft],
              ].map(([lbl, val, setter]) => (
                <div key={lbl}>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">{lbl}</label>
                  <input type="number" min={0} step="1" value={val} onChange={(e) => setter(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white" />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Unit</label>
                <select value={cropUnit} onChange={(e) => setCropUnit(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white">
                  <option value="pt">Points (72 pt = 1 inch)</option>
                  <option value="percent">Percent (%)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Pages (blank = all pages)</label>
                <input type="text" value={cropPages} onChange={(e) => setCropPages(e.target.value)} placeholder="e.g. 1-3, 5" className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white" />
              </div>
            </div>
          </div>
        )}

        {toolId === "pdf-nup" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-gray-200 bg-gray-50/70 p-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Pages per Sheet</label>
              <select value={nupCount} onChange={(e) => setNupCount(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white">
                <option value="2">2-Up (2 pages/sheet)</option>
                <option value="4">4-Up (2×2 grid)</option>
                <option value="6">6-Up (3×2 grid)</option>
                <option value="9">9-Up (3×3 grid)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Sheet Orientation</label>
              <select value={nupOrient} onChange={(e) => setNupOrient(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white">
                <option value="auto">Auto</option>
                <option value="portrait">Portrait A4</option>
                <option value="landscape">Landscape A4</option>
              </select>
            </div>
          </div>
        )}

        {toolId === "pdf-booklet" && (
          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={bookletRtl} onChange={(e) => setBookletRtl(e.target.checked)} />
              Right-to-left binding (for RTL languages or top-fold calendars)
            </label>
          </div>
        )}

        {toolId === "pdf-overlay" && (
          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 space-y-3 text-sm">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Overlay / Letterhead / Stamp PDF</label>
              <input type="file" accept=".pdf,application/pdf" onChange={(e) => setOverlayFile(e.target.files?.[0] || null)} className="text-xs" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Overlay Mode</label>
                <select value={overlayMode} onChange={(e) => setOverlayMode(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white">
                  <option value="repeat">Repeat across all base pages</option>
                  <option value="first_only">First page only</option>
                  <option value="per_page">Page-for-page matching</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Layer Position</label>
                <select value={overlayPos} onChange={(e) => setOverlayPos(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white">
                  <option value="over">Stamp Over Content (Foreground)</option>
                  <option value="under">Letterhead Under Content (Background)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {toolId === "pdf-resize" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-gray-200 bg-gray-50/70 p-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Target Paper Size</label>
              <select value={paperSize} onChange={(e) => setPaperSize(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white">
                <option value="a4">A4 (210 × 297 mm)</option>
                <option value="letter">US Letter (8.5 × 11 in)</option>
                <option value="legal">US Legal (8.5 × 14 in)</option>
                <option value="a3">A3 (297 × 420 mm)</option>
                <option value="a5">A5 (148 × 210 mm)</option>
                <option value="scale">Custom Scale Percentage</option>
              </select>
            </div>
            {paperSize === "scale" ? (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Scale (%)</label>
                <input type="number" min={10} max={400} value={scalePct} onChange={(e) => setScalePct(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white" />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Orientation</label>
                <select value={resizeOrient} onChange={(e) => setResizeOrient(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white">
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                  <option value="auto">Auto match original</option>
                </select>
              </div>
            )}
          </div>
        )}

        {toolId === "pdf-grayscale" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-gray-200 bg-gray-50/70 p-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Color Mode</label>
              <select value={grayMode} onChange={(e) => setGrayMode(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white">
                <option value="grayscale">Smooth Grayscale (256 shades)</option>
                <option value="bw">High-Contrast Black & White</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Resolution (DPI)</label>
              <select value={grayDpi} onChange={(e) => setGrayDpi(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white">
                <option value="120">120 DPI (Compact)</option>
                <option value="150">150 DPI (Standard)</option>
                <option value="220">220 DPI (Print Quality)</option>
              </select>
            </div>
          </div>
        )}

        {toolId === "pdf-to-text" && (
          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 text-sm">
            <label className="block text-xs font-semibold text-gray-600 mb-1">Output Format</label>
            <select value={textFormat} onChange={(e) => setTextFormat(e.target.value)} className="w-full sm:w-64 px-3 py-2 border border-gray-300 rounded-lg bg-white">
              <option value="markdown">Markdown (.md) with page headings</option>
              <option value="txt">Plain Text (.txt)</option>
            </select>
          </div>
        )}

        {toolId === "pdf-blank-pages" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-gray-200 bg-gray-50/70 p-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Mode</label>
              <select value={blankAction} onChange={(e) => setBlankAction(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white">
                <option value="remove_blank">Auto-detect & remove blank pages</option>
                <option value="insert">Insert blank pages after selected pages</option>
              </select>
            </div>
            {blankAction === "insert" && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Insert after page(s) (or &quot;every&quot;)</label>
                <input type="text" value={afterPages} onChange={(e) => setAfterPages(e.target.value)} placeholder="e.g. 1, 3-4 or every" className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white" />
              </div>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 shadow-sm disabled:opacity-50"
        >
          {busy ? "Processing..." : `Run ${meta.title}`}
        </button>
      </form>

      {/* Results Output */}
      {result && (
        <div className="mt-6 pt-6 border-t border-gray-200 space-y-4">
          {result.downloadUrl && (
            <div className="rounded-xl border border-green-200 bg-green-50 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-semibold text-green-900 flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-green-600" />
                <span>
                  Completed successfully
                  {typeof result.redactedCount === "number" && ` · ${result.redactedCount} region(s)/term(s) redacted`}
                  {typeof result.imageCount === "number" && ` · ${result.imageCount} image(s) extracted`}
                  {typeof result.bookletSheets === "number" && ` · ${result.bookletSheets} booklet sheet(s)`}
                  {Array.isArray(result.removedBlankPages) &&
                    ` · Removed ${result.removedBlankPages.length} blank page(s)`}
                </span>
              </div>
              <a
                href={`${API_BASE}${result.downloadUrl}`}
                download
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
              >
                Download Result
              </a>
            </div>
          )}

          {result.preview !== undefined && (
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Extracted Content ({result.characters} chars)
                </span>
                <CopyButton text={result.preview} />
              </div>
              <pre className="p-4 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono whitespace-pre-wrap max-h-96 overflow-auto">
                {result.preview || "(No readable text extracted — try OCR PDF for scanned files)"}
              </pre>
            </div>
          )}

          {result.summary && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <StatCard label="PDF Version" value={result.summary.pdfVersion} />
                <StatCard label="Pages" value={result.summary.pageCount} />
                <StatCard label="Size (KB)" value={result.summary.fileSizeKB} />
                <StatCard label="Fonts Found" value={result.summary.fontsCount} />
                <StatCard label="Images" value={result.summary.totalImages} />
                <StatCard label="Form Fields" value={result.summary.formFieldCount} />
                <StatCard label="Links" value={result.summary.totalLinks} />
                <StatCard label="Embedded Files" value={result.summary.embeddedFilesCount} />
              </div>

              {result.summary.hasJavaScriptOrAutoAction && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 shrink-0" />
                  JavaScript or automatic open/action triggers detected. Consider running Sanitize PDF before sharing.
                </div>
              )}

              {result.fonts?.length > 0 && (
                <div className="border border-gray-200 rounded-xl p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Fonts</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {result.fonts.map((fontName) => (
                      <span key={fontName} className="px-2.5 py-1 rounded-md bg-gray-100 text-xs font-mono text-gray-700">
                        {fontName}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {Object.keys(result.metadata || {}).length > 0 && (
                <div className="border border-gray-200 rounded-xl p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2 flex items-center gap-1.5">
                    <FileText className="w-4 h-4" /> Document Metadata
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {Object.entries(result.metadata).map(([k, v]) => (
                      <div key={k} className="bg-gray-50 px-3 py-2 rounded-lg">
                        <span className="font-semibold text-gray-600">{k}:</span>{" "}
                        <span className="text-gray-900 break-all">{String(v || "—")}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </ToolWorkspace>
  );
}
