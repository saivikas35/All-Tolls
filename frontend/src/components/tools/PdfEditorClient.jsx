"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckSquare,
  Download,
  Eraser,
  FileCheck,
  FileText,
  Highlighter,
  Image as ImageIcon,
  Minus,
  MousePointer,
  PenTool,
  RotateCcw,
  Save,
  Square,
  Circle,
  Type,
  Upload,
} from "lucide-react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import SignaturePad from "signature_pad";
import ToolWorkspace, { ClearButton } from "./ToolWorkspace";

const META = {
  "pdf-editor": {
    title: "Interactive PDF Editor",
    category: "Organize PDF",
    description:
      "Add text, freehand annotations, highlights, whiteout patches, shapes, and signatures directly to any PDF — 100% locally in your browser.",
  },
  "pdf-sign": {
    title: "Sign PDF",
    category: "Organize PDF",
    description:
      "Draw a smooth signature, type styled initials, or upload an image stamp and place it onto any PDF page locally.",
  },
  "pdf-fill-forms": {
    title: "PDF Form Filler",
    category: "Organize PDF",
    description:
      "Detect interactive AcroForm fields (text inputs, checkboxes, dropdowns, radios), fill values locally, and optionally flatten before download.",
  },
  "pdf-flatten": {
    title: "Flatten PDF",
    category: "Optimize PDF",
    description:
      "Convert fillable PDF form fields and interactive widgets into permanent, static non-editable PDF content in your browser.",
  },
};

function hexToPdfRgb(hex) {
  const clean = (hex || "#111827").replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return rgb(0.07, 0.09, 0.15);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

async function getPdfJs() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  return pdfjs;
}

export default function PdfEditorClient({ toolId }) {
  const meta = META[toolId] || META["pdf-editor"];

  const [fileName, setFileName] = useState("");
  const [pdfBytes, setPdfBytes] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState({ width: 600, height: 800 });
  const [zoom, setZoom] = useState(1.25);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  // Editor annotations per 1-indexed page
  const [annotations, setAnnotations] = useState({});
  const [activeTool, setActiveTool] = useState(toolId === "pdf-sign" ? "signature" : "text");
  const [drawColor, setDrawColor] = useState("#4F46E5");
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [fontSize, setFontSize] = useState(16);
  const [textInput, setTextInput] = useState("Approved");

  // Pending signature/image asset as PNG dataUrl
  const [stampDataUrl, setStampDataUrl] = useState("");
  const [sigMode, setSigMode] = useState("draw");
  const [typedSig, setTypedSig] = useState("Jane Doe");
  const [stampWidthPct, setStampWidthPct] = useState(22);

  // AcroForm fields state for pdf-fill-forms / pdf-flatten
  const [formFields, setFormFields] = useState([]);
  const [flattenOnExport, setFlattenOnExport] = useState(toolId === "pdf-flatten");

  // Interactive drawing scratch
  const [draft, setDraft] = useState(null);
  const pdfCanvasRef = useRef(null);
  const overlayRef = useRef(null);
  const sigCanvasRef = useRef(null);
  const sigPadRef = useRef(null);
  const pdfDocRef = useRef(null);
  const fileInputRef = useRef(null);
  const imgStampInputRef = useRef(null);

  // Initialize SignaturePad when visible
  useEffect(() => {
    if ((toolId === "pdf-sign" || activeTool === "signature") && sigMode === "draw" && sigCanvasRef.current) {
      const pad = new SignaturePad(sigCanvasRef.current, {
        minWidth: 1.2,
        maxWidth: 3.2,
        penColor: "#111827",
      });
      sigPadRef.current = pad;
      return () => {
        pad.off();
        sigPadRef.current = null;
      };
    }
  }, [toolId, activeTool, sigMode]);

  // Render active page to canvas whenever pdfBytes/currentPage/zoom changes
  useEffect(() => {
    let cancelled = false;
    async function renderPage() {
      if (!pdfDocRef.current || !pdfCanvasRef.current) return;
      try {
        const page = await pdfDocRef.current.getPage(currentPage);
        if (cancelled) return;
        const viewport = page.getViewport({ scale: zoom });
        const canvas = pdfCanvasRef.current;
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        setPageSize({ width: canvas.width, height: canvas.height });
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport }).promise;
      } catch (err) {
        if (!cancelled) setError(err?.message || "Failed to render PDF page.");
      }
    }
    renderPage();
    return () => {
      cancelled = true;
    };
  }, [pdfBytes, currentPage, zoom]);

  // Draw live overlay annotations + active draft on overlay SVG/Canvas or SVG elements
  async function handleFileLoad(file) {
    if (!file || !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a valid PDF document.");
      return;
    }
    setBusy(true);
    setError("");
    setStatusMsg("");
    try {
      const arr = new Uint8Array(await file.arrayBuffer());
      setPdfBytes(arr);
      setFileName(file.name);
      setAnnotations({});
      setCurrentPage(1);

      // Load AcroForm fields via pdf-lib
      const libDoc = await PDFDocument.load(arr, { ignoreEncryption: false });
      const form = libDoc.getForm();
      const rawFields = form.getFields();
      const parsedFields = rawFields.map((f) => {
        const type = f.constructor.name;
        const name = f.getName();
        let value = "";
        let options = [];
        if (type.includes("TextField")) {
          value = f.getText() || "";
        } else if (type.includes("CheckBox")) {
          value = f.isChecked();
        } else if (type.includes("Dropdown") || type.includes("OptionList")) {
          value = (f.getSelected() || [])[0] || "";
          options = f.getOptions();
        } else if (type.includes("RadioGroup")) {
          value = f.getSelected() || "";
          options = f.getOptions();
        }
        return { name, type, value, options };
      });
      setFormFields(parsedFields);

      // Load render document via pdfjs-dist
      if (toolId !== "pdf-flatten") {
        const pdfjs = await getPdfJs();
        const loadingTask = pdfjs.getDocument({ data: arr.slice() });
        const loaded = await loadingTask.promise;
        pdfDocRef.current = loaded;
        setNumPages(loaded.numPages);
      } else {
        setNumPages(libDoc.getPageCount());
      }
      setStatusMsg(
        parsedFields.length > 0
          ? `Loaded ${file.name} (${parsedFields.length} form field(s) detected).`
          : `Loaded ${file.name}.`
      );
    } catch (err) {
      setError(
        err?.message?.includes("encrypt")
          ? "This PDF is password-protected. Unlock it first using Protect & Unlock PDF."
          : err?.message || "Failed to load PDF."
      );
    } finally {
      setBusy(false);
    }
  }

  function applyTypedSignature() {
    if (!typedSig.trim()) return;
    const c = document.createElement("canvas");
    c.width = 480;
    c.height = 140;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.font = "italic 54px Georgia, serif";
    ctx.fillStyle = "#111827";
    ctx.textBaseline = "middle";
    ctx.fillText(typedSig.trim(), 18, 74);
    setStampDataUrl(c.toDataURL("image/png"));
    setStatusMsg("Typed signature ready — click on the PDF page to stamp it.");
  }

  function captureDrawnSignature() {
    if (!sigPadRef.current || sigPadRef.current.isEmpty()) {
      setError("Please draw a signature inside the signature box first.");
      return;
    }
    setError("");
    setStampDataUrl(sigPadRef.current.toDataURL("image/png"));
    setStatusMsg("Signature captured — click anywhere on the PDF page to place it.");
  }

  function handleUploadStamp(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      setStampDataUrl(String(reader.result || ""));
      setStatusMsg("Image stamp ready — click anywhere on the PDF page to place it.");
    };
    reader.readAsDataURL(f);
  }

  function getNormCoords(e) {
    const rect = overlayRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    return { nx: x, ny: y };
  }

  function appendAnnotation(item) {
    setAnnotations((prev) => {
      const list = prev[currentPage] || [];
      return { ...prev, [currentPage]: [...list, item] };
    });
  }

  function handlePointerDown(e) {
    if (!overlayRef.current || !pdfBytes) return;
    const pt = getNormCoords(e);

    if (activeTool === "select") return;
    if (activeTool === "text") {
      if (!textInput.trim()) {
        setError("Enter text before clicking on the page.");
        return;
      }
      setError("");
      appendAnnotation({
        id: `${Date.now()}_${Math.random()}`,
        type: "text",
        nx: pt.nx,
        ny: pt.ny,
        text: textInput,
        color: drawColor,
        fontSize,
      });
      return;
    }

    if (activeTool === "signature" || activeTool === "image") {
      if (!stampDataUrl) {
        setError("Create or upload a signature/image stamp first.");
        return;
      }
      setError("");
      const img = new Image();
      img.onload = () => {
        const aspect = img.height / Math.max(1, img.width);
        const nw = stampWidthPct / 100;
        const nh = (nw * pageSize.width * aspect) / Math.max(1, pageSize.height);
        appendAnnotation({
          id: `${Date.now()}_${Math.random()}`,
          type: "image",
          nx: Math.max(0, pt.nx - nw / 2),
          ny: Math.max(0, pt.ny - nh / 2),
          nw,
          nh,
          dataUrl: stampDataUrl,
        });
      };
      img.src = stampDataUrl;
      return;
    }

    if (activeTool === "pen" || activeTool === "highlight") {
      setDraft({
        type: activeTool,
        color: activeTool === "highlight" ? "#FACC15" : drawColor,
        strokeWidth: activeTool === "highlight" ? Math.max(12, strokeWidth * 4) : strokeWidth,
        opacity: activeTool === "highlight" ? 0.38 : 1,
        points: [pt],
      });
      return;
    }

    if (["rect", "circle", "line", "whiteout"].includes(activeTool)) {
      setDraft({
        type: activeTool,
        color: activeTool === "whiteout" ? "#FFFFFF" : drawColor,
        strokeWidth,
        start: pt,
        end: pt,
      });
    }
  }

  function handlePointerMove(e) {
    if (!draft || !overlayRef.current) return;
    const pt = getNormCoords(e);
    if (draft.type === "pen" || draft.type === "highlight") {
      setDraft((prev) => (prev ? { ...prev, points: [...prev.points, pt] } : null));
    } else {
      setDraft((prev) => (prev ? { ...prev, end: pt } : null));
    }
  }

  function handlePointerUp() {
    if (!draft) return;
    if (draft.type === "pen" || draft.type === "highlight") {
      if (draft.points.length >= 2) {
        appendAnnotation({ id: `${Date.now()}_${Math.random()}`, ...draft });
      }
    } else {
      const dx = Math.abs(draft.end.nx - draft.start.nx);
      const dy = Math.abs(draft.end.ny - draft.start.ny);
      if (dx > 0.005 || dy > 0.005) {
        appendAnnotation({ id: `${Date.now()}_${Math.random()}`, ...draft });
      }
    }
    setDraft(null);
  }

  function undoPageAnnotation() {
    setAnnotations((prev) => {
      const list = prev[currentPage] || [];
      if (list.length === 0) return prev;
      return { ...prev, [currentPage]: list.slice(0, -1) };
    });
  }

  async function handleExportPdf() {
    if (!pdfBytes) return;
    setBusy(true);
    setError("");
    try {
      const pdfDoc = await PDFDocument.load(pdfBytes);
      const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const pages = pdfDoc.getPages();

      // Apply AcroForm values if present
      if (formFields.length > 0) {
        const form = pdfDoc.getForm();
        for (const item of formFields) {
          try {
            if (item.type.includes("TextField")) {
              form.getTextField(item.name).setText(String(item.value ?? ""));
            } else if (item.type.includes("CheckBox")) {
              const cb = form.getCheckBox(item.name);
              item.value ? cb.check() : cb.uncheck();
            } else if (item.type.includes("Dropdown")) {
              if (item.value) form.getDropdown(item.name).select(item.value);
            } else if (item.type.includes("RadioGroup")) {
              if (item.value) form.getRadioGroup(item.name).select(item.value);
            }
          } catch {
            // Skip malformed widget
          }
        }
        if (flattenOnExport || toolId === "pdf-flatten") {
          form.flatten();
        }
      }

      // Apply page annotations
      for (const [pageStr, list] of Object.entries(annotations)) {
        const pIdx = parseInt(pageStr, 10) - 1;
        if (pIdx < 0 || pIdx >= pages.length) continue;
        const page = pages[pIdx];
        const { width: pw, height: ph } = page.getSize();
        const scaleFactor = pw / Math.max(1, pageSize.width);

        for (const ann of list) {
          if (ann.type === "text") {
            const fs = (ann.fontSize || 16) * scaleFactor;
            page.drawText(ann.text, {
              x: ann.nx * pw,
              y: ph - ann.ny * ph - fs * 0.85,
              size: fs,
              font,
              color: hexToPdfRgb(ann.color),
            });
          } else if (ann.type === "pen" || ann.type === "highlight") {
            const pts = ann.points || [];
            const col = hexToPdfRgb(ann.color);
            const thick = (ann.strokeWidth || 3) * scaleFactor;
            for (let i = 1; i < pts.length; i++) {
              page.drawLine({
                start: { x: pts[i - 1].nx * pw, y: ph - pts[i - 1].ny * ph },
                end: { x: pts[i].nx * pw, y: ph - pts[i].ny * ph },
                thickness: thick,
                color: col,
                opacity: ann.opacity ?? 1,
              });
            }
          } else if (ann.type === "rect" || ann.type === "whiteout") {
            const x = Math.min(ann.start.nx, ann.end.nx) * pw;
            const w = Math.abs(ann.end.nx - ann.start.nx) * pw;
            const h = Math.abs(ann.end.ny - ann.start.ny) * ph;
            const y = ph - Math.max(ann.start.ny, ann.end.ny) * ph;
            if (ann.type === "whiteout") {
              page.drawRectangle({ x, y, width: w, height: h, color: rgb(1, 1, 1) });
            } else {
              page.drawRectangle({
                x,
                y,
                width: w,
                height: h,
                borderColor: hexToPdfRgb(ann.color),
                borderWidth: (ann.strokeWidth || 2) * scaleFactor,
              });
            }
          } else if (ann.type === "circle") {
            const cx = ((ann.start.nx + ann.end.nx) / 2) * pw;
            const cy = ph - ((ann.start.ny + ann.end.ny) / 2) * ph;
            const rx = (Math.abs(ann.end.nx - ann.start.nx) * pw) / 2;
            const ry = (Math.abs(ann.end.ny - ann.start.ny) * ph) / 2;
            page.drawEllipse({
              x: cx,
              y: cy,
              xScale: rx,
              yScale: ry,
              borderColor: hexToPdfRgb(ann.color),
              borderWidth: (ann.strokeWidth || 2) * scaleFactor,
            });
          } else if (ann.type === "line") {
            page.drawLine({
              start: { x: ann.start.nx * pw, y: ph - ann.start.ny * ph },
              end: { x: ann.end.nx * pw, y: ph - ann.end.ny * ph },
              thickness: (ann.strokeWidth || 2) * scaleFactor,
              color: hexToPdfRgb(ann.color),
            });
          } else if (ann.type === "image" && ann.dataUrl) {
            const base64 = ann.dataUrl.split(",")[1];
            const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
            const embedded = ann.dataUrl.includes("image/jpeg")
              ? await pdfDoc.embedJpg(bytes)
              : await pdfDoc.embedPng(bytes);
            const iw = ann.nw * pw;
            const ih = ann.nh * ph;
            page.drawImage(embedded, {
              x: ann.nx * pw,
              y: ph - ann.ny * ph - ih,
              width: iw,
              height: ih,
            });
          }
        }
      }

      const outBytes = await pdfDoc.save();
      const blob = new Blob([outBytes], { type: "application/pdf" });
      const dlUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const base = fileName.replace(/\.pdf$/i, "") || "document";
      a.href = dlUrl;
      a.download = `${base}_${toolId}_AllTools.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
      setStatusMsg(
        toolId === "pdf-flatten"
          ? `Flattened ${formFields.length} interactive form field(s) and downloaded PDF.`
          : "Exported updated PDF successfully."
      );
    } catch (err) {
      setError(err?.message || "Failed to save edited PDF.");
    } finally {
      setBusy(false);
    }
  }

  function clearAll() {
    setPdfBytes(null);
    setFileName("");
    setNumPages(0);
    setCurrentPage(1);
    setAnnotations({});
    setFormFields([]);
    setStatusMsg("");
    setError("");
    pdfDocRef.current = null;
  }

  const pageAnnots = annotations[currentPage] || [];
  const renderedAnnots = draft ? [...pageAnnots, { id: "draft", ...draft }] : pageAnnots;

  return (
    <ToolWorkspace
      title={meta.title}
      description={meta.description}
      category={meta.category}
      error={error}
      relatedTools={[
        { label: "Interactive PDF Editor", href: "/convert/pdf-editor", active: toolId === "pdf-editor" },
        { label: "Sign PDF", href: "/convert/pdf-sign", active: toolId === "pdf-sign" },
        { label: "Fill PDF Forms", href: "/convert/pdf-fill-forms", active: toolId === "pdf-fill-forms" },
        { label: "Flatten PDF", href: "/convert/pdf-flatten", active: toolId === "pdf-flatten" },
        { label: "Redact PDF", href: "/convert/pdf-redact", active: false },
      ]}
      headerActions={
        pdfBytes && (
          <>
            <ClearButton onClick={clearAll} label="New File" />
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {busy ? "Processing..." : toolId === "pdf-flatten" ? "Flatten & Download PDF" : "Download PDF"}
            </button>
          </>
        )
      }
    >
      {!pdfBytes ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer?.files?.[0]) handleFileLoad(e.dataTransfer.files[0]);
          }}
          className="border-2 border-dashed border-gray-300 hover:border-indigo-400 rounded-2xl p-12 text-center cursor-pointer bg-gray-50/70 transition"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFileLoad(e.target.files[0])}
          />
          <Upload className="w-10 h-10 text-indigo-500 mx-auto mb-3" />
          <p className="font-semibold text-gray-800">Drop a PDF here or click to upload</p>
          <p className="text-xs text-gray-500 mt-1">
            Processed locally in your browser using pdf-lib & PDF.js — files never leave your device.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {statusMsg && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm text-indigo-800 font-medium flex items-center gap-2">
              <FileCheck className="w-4 h-4 shrink-0" />
              {statusMsg}
            </div>
          )}

          {/* FLATTEN ONLY MODE */}
          {toolId === "pdf-flatten" && (
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-bold text-gray-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-600" />
                  {fileName}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Pages: <strong>{numPages}</strong> · Interactive Form Fields detected:{" "}
                  <strong>{formFields.length}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportPdf}
                disabled={busy}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 shadow-sm"
              >
                {busy ? "Flattening..." : "Flatten & Download PDF"}
              </button>
            </div>
          )}

          {/* FORM FILLER PANEL */}
          {(toolId === "pdf-fill-forms" || (toolId === "pdf-editor" && formFields.length > 0)) && (
            <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-indigo-600" />
                  Interactive Form Fields ({formFields.length})
                </h2>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={flattenOnExport}
                    onChange={(e) => setFlattenOnExport(e.target.checked)}
                    className="rounded text-indigo-600"
                  />
                  Flatten form fields on export (make non-editable)
                </label>
              </div>

              {formFields.length === 0 ? (
                <p className="text-xs text-gray-500">
                  No AcroForm fields were detected inside this PDF. You can switch to{" "}
                  <a href="/convert/pdf-editor" className="text-indigo-600 underline">
                    Interactive PDF Editor
                  </a>{" "}
                  to overlay custom text directly onto any page.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-64 overflow-y-auto pr-1">
                  {formFields.map((field, idx) => (
                    <div key={`${field.name}_${idx}`} className="bg-white p-2.5 rounded-lg border border-gray-200">
                      <label className="block text-xs font-semibold text-gray-700 truncate mb-1" title={field.name}>
                        {field.name}
                      </label>
                      {field.type.includes("CheckBox") ? (
                        <label className="inline-flex items-center gap-2 text-xs text-gray-600">
                          <input
                            type="checkbox"
                            checked={Boolean(field.value)}
                            onChange={(e) =>
                              setFormFields((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, value: e.target.checked } : it))
                              )
                            }
                          />
                          Checked
                        </label>
                      ) : field.options && field.options.length > 0 ? (
                        <select
                          value={String(field.value || "")}
                          onChange={(e) =>
                            setFormFields((prev) =>
                              prev.map((it, i) => (i === idx ? { ...it, value: e.target.value } : it))
                            )
                          }
                          className="w-full px-2 py-1 text-xs border border-gray-300 rounded"
                        >
                          <option value="">-- Select --</option>
                          {field.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={String(field.value || "")}
                          onChange={(e) =>
                            setFormFields((prev) =>
                              prev.map((it, i) => (i === idx ? { ...it, value: e.target.value } : it))
                            )
                          }
                          className="w-full px-2 py-1 text-xs border border-gray-300 rounded"
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* EDITOR / SIGN TOOLBAR & CANVAS */}
          {toolId !== "pdf-flatten" && (
            <>
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {toolId === "pdf-editor" &&
                      [
                        { id: "select", label: "Select", Icon: MousePointer },
                        { id: "text", label: "Text", Icon: Type },
                        { id: "pen", label: "Draw", Icon: PenTool },
                        { id: "highlight", label: "Highlight", Icon: Highlighter },
                        { id: "whiteout", label: "Whiteout", Icon: Eraser },
                        { id: "rect", label: "Box", Icon: Square },
                        { id: "circle", label: "Circle", Icon: Circle },
                        { id: "line", label: "Line", Icon: Minus },
                        { id: "signature", label: "Signature / Stamp", Icon: ImageIcon },
                      ].map(({ id, label, Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setActiveTool(id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                            activeTool === id
                              ? "bg-indigo-600 text-white border-indigo-600"
                              : "bg-white text-gray-700 border-gray-200 hover:border-indigo-300"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          {label}
                        </button>
                      ))}
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={undoPageAnnotation}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 font-medium"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Undo
                    </button>
                    <select
                      value={zoom}
                      onChange={(e) => setZoom(parseFloat(e.target.value))}
                      className="px-2 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-700 font-medium"
                    >
                      <option value={0.85}>85%</option>
                      <option value={1}>100%</option>
                      <option value={1.25}>125%</option>
                      <option value={1.5}>150%</option>
                    </select>
                    <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg px-2 py-1">
                      <button
                        type="button"
                        disabled={currentPage <= 1}
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        className="px-1.5 font-bold disabled:opacity-30"
                      >
                        ‹
                      </button>
                      <span className="font-medium text-gray-700">
                        {currentPage} / {numPages}
                      </span>
                      <button
                        type="button"
                        disabled={currentPage >= numPages}
                        onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))}
                        className="px-1.5 font-bold disabled:opacity-30"
                      >
                        ›
                      </button>
                    </div>
                  </div>
                </div>

                {/* Contextual options row */}
                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-gray-200 text-xs">
                  {activeTool === "text" && (
                    <>
                      <input
                        type="text"
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value)}
                        placeholder="Text to place on page..."
                        className="px-2.5 py-1.5 border border-gray-300 rounded-lg w-56 bg-white"
                      />
                      <label className="flex items-center gap-1">
                        Size
                        <input
                          type="number"
                          min={8}
                          max={72}
                          value={fontSize}
                          onChange={(e) => setFontSize(Number(e.target.value) || 16)}
                          className="px-2 py-1 border border-gray-300 rounded w-16 bg-white"
                        />
                      </label>
                    </>
                  )}
                  {["text", "pen", "rect", "circle", "line"].includes(activeTool) && (
                    <label className="flex items-center gap-1.5">
                      Color
                      <input
                        type="color"
                        value={drawColor}
                        onChange={(e) => setDrawColor(e.target.value)}
                        className="w-7 h-7 rounded border border-gray-300 cursor-pointer"
                      />
                    </label>
                  )}
                  {["pen", "rect", "circle", "line"].includes(activeTool) && (
                    <label className="flex items-center gap-1.5">
                      Stroke
                      <input
                        type="range"
                        min={1}
                        max={12}
                        value={strokeWidth}
                        onChange={(e) => setStrokeWidth(Number(e.target.value))}
                      />
                      <span>{strokeWidth}px</span>
                    </label>
                  )}

                  {(toolId === "pdf-sign" || activeTool === "signature") && (
                    <div className="w-full space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {["draw", "type", "upload"].map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setSigMode(m)}
                            className={`px-3 py-1 rounded-md font-semibold capitalize border ${
                              sigMode === m
                                ? "bg-indigo-600 text-white border-indigo-600"
                                : "bg-white text-gray-700 border-gray-300"
                            }`}
                          >
                            {m} Signature
                          </button>
                        ))}
                        <label className="flex items-center gap-1 ml-auto">
                          Stamp width
                          <input
                            type="range"
                            min={10}
                            max={50}
                            value={stampWidthPct}
                            onChange={(e) => setStampWidthPct(Number(e.target.value))}
                          />
                          <span>{stampWidthPct}%</span>
                        </label>
                      </div>

                      {sigMode === "draw" && (
                        <div className="flex flex-wrap items-center gap-3">
                          <canvas
                            ref={sigCanvasRef}
                            width={340}
                            height={100}
                            className="bg-white border border-gray-300 rounded-lg touch-none"
                          />
                          <div className="flex flex-col gap-1.5">
                            <button
                              type="button"
                              onClick={captureDrawnSignature}
                              className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700"
                            >
                              <Save className="w-3.5 h-3.5 inline mr-1" />
                              Use Signature
                            </button>
                            <button
                              type="button"
                              onClick={() => sigPadRef.current?.clear()}
                              className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-700"
                            >
                              Clear Pad
                            </button>
                          </div>
                        </div>
                      )}

                      {sigMode === "type" && (
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={typedSig}
                            onChange={(e) => setTypedSig(e.target.value)}
                            className="px-3 py-1.5 border border-gray-300 rounded-lg bg-white italic font-serif text-base"
                          />
                          <button
                            type="button"
                            onClick={applyTypedSignature}
                            className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold"
                          >
                            Apply Typed Signature
                          </button>
                        </div>
                      )}

                      {sigMode === "upload" && (
                        <div className="flex items-center gap-2">
                          <input
                            ref={imgStampInputRef}
                            type="file"
                            accept="image/png,image/jpeg"
                            onChange={handleUploadStamp}
                            className="text-xs"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Interactive Page Viewport */}
              <div className="overflow-auto bg-gray-100 rounded-xl p-4 border border-gray-200 flex justify-center">
                <div
                  className="relative shadow-lg bg-white select-none"
                  style={{ width: pageSize.width, height: pageSize.height }}
                >
                  <canvas ref={pdfCanvasRef} className="block" />
                  <svg
                    ref={overlayRef}
                    viewBox={`0 0 ${pageSize.width} ${pageSize.height}`}
                    className="absolute inset-0 w-full h-full cursor-crosshair touch-none"
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                  >
                    {renderedAnnots.map((ann) => {
                      if (ann.type === "text") {
                        return (
                          <text
                            key={ann.id}
                            x={ann.nx * pageSize.width}
                            y={ann.ny * pageSize.height + (ann.fontSize || 16)}
                            fill={ann.color}
                            fontSize={ann.fontSize || 16}
                            fontWeight="700"
                          >
                            {ann.text}
                          </text>
                        );
                      }
                      if (ann.type === "pen" || ann.type === "highlight") {
                        const d = (ann.points || [])
                          .map(
                            (p, idx) =>
                              `${idx === 0 ? "M" : "L"} ${(p.nx * pageSize.width).toFixed(1)} ${(
                                p.ny * pageSize.height
                              ).toFixed(1)}`
                          )
                          .join(" ");
                        return (
                          <path
                            key={ann.id}
                            d={d}
                            fill="none"
                            stroke={ann.color}
                            strokeWidth={ann.strokeWidth || 3}
                            strokeOpacity={ann.opacity ?? 1}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        );
                      }
                      if (ann.type === "rect" || ann.type === "whiteout") {
                        const x = Math.min(ann.start.nx, ann.end.nx) * pageSize.width;
                        const y = Math.min(ann.start.ny, ann.end.ny) * pageSize.height;
                        const w = Math.abs(ann.end.nx - ann.start.nx) * pageSize.width;
                        const h = Math.abs(ann.end.ny - ann.start.ny) * pageSize.height;
                        return (
                          <rect
                            key={ann.id}
                            x={x}
                            y={y}
                            width={w}
                            height={h}
                            fill={ann.type === "whiteout" ? "#ffffff" : "none"}
                            stroke={ann.type === "whiteout" ? "#cbd5e1" : ann.color}
                            strokeWidth={ann.type === "whiteout" ? 1 : ann.strokeWidth || 2}
                          />
                        );
                      }
                      if (ann.type === "circle") {
                        const cx = ((ann.start.nx + ann.end.nx) / 2) * pageSize.width;
                        const cy = ((ann.start.ny + ann.end.ny) / 2) * pageSize.height;
                        const rx = (Math.abs(ann.end.nx - ann.start.nx) * pageSize.width) / 2;
                        const ry = (Math.abs(ann.end.ny - ann.start.ny) * pageSize.height) / 2;
                        return (
                          <ellipse
                            key={ann.id}
                            cx={cx}
                            cy={cy}
                            rx={rx}
                            ry={ry}
                            fill="none"
                            stroke={ann.color}
                            strokeWidth={ann.strokeWidth || 2}
                          />
                        );
                      }
                      if (ann.type === "line") {
                        return (
                          <line
                            key={ann.id}
                            x1={ann.start.nx * pageSize.width}
                            y1={ann.start.ny * pageSize.height}
                            x2={ann.end.nx * pageSize.width}
                            y2={ann.end.ny * pageSize.height}
                            stroke={ann.color}
                            strokeWidth={ann.strokeWidth || 2}
                            strokeLinecap="round"
                          />
                        );
                      }
                      if (ann.type === "image") {
                        return (
                          <image
                            key={ann.id}
                            href={ann.dataUrl}
                            x={ann.nx * pageSize.width}
                            y={ann.ny * pageSize.height}
                            width={ann.nw * pageSize.width}
                            height={ann.nh * pageSize.height}
                          />
                        );
                      }
                      return null;
                    })}
                  </svg>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </ToolWorkspace>
  );
}
