"use client";

import React, { useEffect, useRef, useState } from "react";
import { Upload, SlidersHorizontal, Download } from "lucide-react";
import ToolWorkspace, { ClearButton, StatCard } from "./ToolWorkspace";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";

const PRO_META = {
  "image-filters": {
    title: "Image Color Adjust & Filters",
    category: "Optimize Images",
    description:
      "Tune brightness, contrast, saturation, hue rotate, sepia, invert, sharpness, and duotone tint locally via HTML5 Canvas.",
  },
  "image-pad": {
    title: "Extend & Pad Image",
    category: "Optimize Images",
    description:
      "Extend or letterbox images to 1:1, 16:9, 4:5, 9:16, or custom padding with a solid color or blurred backdrop fill.",
  },
  "image-strip-exif": {
    title: "Strip EXIF & Auto-Orient",
    category: "Optimize Images",
    description:
      "Remove hidden GPS, camera, and personal EXIF metadata from photos while applying orientation tags safely.",
  },
  "image-compare-optimize": {
    title: "Visual Image Optimizer (Split Slider)",
    category: "Optimize Images",
    description:
      "Squoosh-style live side-by-side comparison slider between original and compressed WEBP/JPEG/PNG output with byte savings.",
  },
  "image-to-ico": {
    title: "Image to ICO / BMP / TIFF / AVIF",
    category: "Convert Images",
    description:
      "Generate multi-resolution Windows .ico bundles or convert images cleanly to AVIF, BMP, TIFF, WEBP, PNG, or JPG.",
  },
};

export default function ImageProClient({ toolId }) {
  const meta = PRO_META[toolId] || { title: toolId, category: "Optimize Images", description: "" };
  const fileRef = useRef(null);
  const canvasRef = useRef(null);

  const [file, setFile] = useState(null);
  const [imgEl, setImgEl] = useState(null);
  const [origDataUrl, setOrigDataUrl] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Filters state
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [hue, setHue] = useState(0);
  const [sepia, setSepia] = useState(0);
  const [invert, setInvert] = useState(0);
  const [duotoneColor, setDuotoneColor] = useState("");
  const [duotoneStrength, setDuotoneStrength] = useState(0.3);

  // Pad state
  const [padAspect, setPadAspect] = useState("1:1");
  const [padMargin, setPadMargin] = useState(40);
  const [padFill, setPadFill] = useState("solid");
  const [padBgColor, setPadBgColor] = useState("#ffffff");

  // Squoosh-style optimizer state
  const [optFormat, setOptFormat] = useState("image/webp");
  const [optQuality, setOptQuality] = useState(78);
  const [optMaxWidth, setOptMaxWidth] = useState(0);
  const [splitPct, setSplitPct] = useState(50);
  const [optDataUrl, setOptDataUrl] = useState("");
  const [optBytes, setOptBytes] = useState(0);

  // Backend EXIF strip / ICO state
  const [autoOrient, setAutoOrient] = useState(true);
  const [targetFmt, setTargetFmt] = useState("ico");
  const [icoSizes, setIcoSizes] = useState("16,32,48,64,128,256");
  const [extraQuality, setExtraQuality] = useState(90);
  const [backendResult, setBackendResult] = useState(null);

  function loadFile(f) {
    if (!f) return;
    setFile(f);
    setError("");
    setBackendResult(null);
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || "");
      setOrigDataUrl(url);
      const img = new Image();
      img.onload = () => {
        setImgEl(img);
        if (toolId === "image-compare-optimize") {
          setOptMaxWidth(img.width);
        }
      };
      img.onerror = () => {
        if (toolId !== "image-to-ico" && toolId !== "image-strip-exif") {
          setError("Could not decode image in browser.");
        }
      };
      img.src = url;
    };
    reader.readAsDataURL(f);
  }

  // Render canvas for filters & pad
  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    if (toolId !== "image-filters" && toolId !== "image-pad") return;
    const c = canvasRef.current;
    const ctx = c.getContext("2d");

    if (toolId === "image-filters") {
      c.width = imgEl.width;
      c.height = imgEl.height;
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) hue-rotate(${hue}deg) sepia(${sepia}%) invert(${invert}%)`;
      ctx.drawImage(imgEl, 0, 0);
      ctx.filter = "none";
      if (duotoneColor) {
        ctx.save();
        ctx.globalCompositeOperation = "color";
        ctx.globalAlpha = duotoneStrength;
        ctx.fillStyle = duotoneColor;
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.restore();
      }
      setOptDataUrl(c.toDataURL("image/png"));
    } else if (toolId === "image-pad") {
      const m = Number(padMargin) || 0;
      const baseW = imgEl.width + m * 2;
      const baseH = imgEl.height + m * 2;
      let targetW = baseW;
      let targetH = baseH;
      const ratioMap = { "1:1": 1, "16:9": 16 / 9, "4:5": 4 / 5, "9:16": 9 / 16 };
      if (ratioMap[padAspect]) {
        const r = ratioMap[padAspect];
        if (baseW / baseH > r) {
          targetW = baseW;
          targetH = Math.round(baseW / r);
        } else {
          targetH = baseH;
          targetW = Math.round(baseH * r);
        }
      }
      c.width = Math.max(1, targetW);
      c.height = Math.max(1, targetH);
      ctx.clearRect(0, 0, c.width, c.height);

      if (padFill === "blur") {
        ctx.save();
        ctx.filter = "blur(24px) brightness(0.9)";
        const coverScale = Math.max(c.width / imgEl.width, c.height / imgEl.height) * 1.1;
        const bw = imgEl.width * coverScale;
        const bh = imgEl.height * coverScale;
        ctx.drawImage(imgEl, (c.width - bw) / 2, (c.height - bh) / 2, bw, bh);
        ctx.restore();
      } else {
        ctx.fillStyle = padBgColor || "#ffffff";
        ctx.fillRect(0, 0, c.width, c.height);
      }
      ctx.drawImage(imgEl, Math.round((c.width - imgEl.width) / 2), Math.round((c.height - imgEl.height) / 2));
      setOptDataUrl(c.toDataURL("image/png"));
    }
  }, [imgEl, toolId, brightness, contrast, saturate, hue, sepia, invert, duotoneColor, duotoneStrength, padAspect, padMargin, padFill, padBgColor]);

  // Compute compressed blob live for Squoosh comparator
  useEffect(() => {
    if (!imgEl || toolId !== "image-compare-optimize") return;
    const w = optMaxWidth > 0 ? Math.min(imgEl.width, Number(optMaxWidth)) : imgEl.width;
    const h = Math.max(1, Math.round((imgEl.height * w) / imgEl.width));
    const off = document.createElement("canvas");
    off.width = w;
    off.height = h;
    const ctx = off.getContext("2d");
    if (optFormat === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(imgEl, 0, 0, w, h);
    off.toBlob(
      (blob) => {
        if (!blob) return;
        setOptBytes(blob.size);
        const r = new FileReader();
        r.onload = () => setOptDataUrl(String(r.result || ""));
        r.readAsDataURL(blob);
      },
      optFormat,
      optQuality / 100
    );
  }, [imgEl, toolId, optFormat, optQuality, optMaxWidth]);

  async function runBackendTool() {
    if (!file) {
      setError("Please upload an image first.");
      return;
    }
    setBusy(true);
    setError("");
    setBackendResult(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (toolId === "image-strip-exif") {
        fd.append("auto_orient", String(autoOrient));
        const res = await fetch(`${API_BASE}/api/convert/image-strip-exif`, { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Failed to strip EXIF.");
        setBackendResult(data);
      } else if (toolId === "image-to-ico") {
        fd.append("target_format", targetFmt);
        fd.append("ico_sizes", icoSizes);
        fd.append("quality", String(extraQuality));
        const res = await fetch(`${API_BASE}/api/convert/image-format-extra`, { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Conversion failed.");
        setBackendResult(data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function downloadDataUrl() {
    if (!optDataUrl) return;
    const ext = toolId === "image-compare-optimize" ? optFormat.split("/")[1].replace("jpeg", "jpg") : "png";
    const a = document.createElement("a");
    a.href = optDataUrl;
    a.download = `${(file?.name || "image").replace(/\.[^.]+$/, "")}_${toolId}.${ext}`;
    a.click();
  }

  function clearAll() {
    setFile(null);
    setImgEl(null);
    setOrigDataUrl("");
    setOptDataUrl("");
    setBackendResult(null);
    setError("");
  }

  const savingsPct = file && optBytes > 0 ? (((file.size - optBytes) / file.size) * 100).toFixed(1) : null;

  return (
    <ToolWorkspace
      title={meta.title}
      description={meta.description}
      category={meta.category}
      error={error}
      relatedTools={[
        { label: "Color Adjust & Filters", href: "/convert/image-filters", active: toolId === "image-filters" },
        { label: "Extend & Pad", href: "/convert/image-pad", active: toolId === "image-pad" },
        { label: "Strip EXIF", href: "/convert/image-strip-exif", active: toolId === "image-strip-exif" },
        { label: "Visual Optimizer", href: "/convert/image-compare-optimize", active: toolId === "image-compare-optimize" },
        { label: "Image to ICO/AVIF", href: "/convert/image-to-ico", active: toolId === "image-to-ico" },
      ]}
      headerActions={<ClearButton onClick={clearAll} />}
    >
      {!file ? (
        <div
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer?.files?.[0]) loadFile(e.dataTransfer.files[0]);
          }}
          className="border-2 border-dashed border-gray-300 hover:border-indigo-400 rounded-xl p-10 text-center cursor-pointer bg-gray-50/70"
        >
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => loadFile(e.target.files?.[0])} />
          <Upload className="w-8 h-8 text-indigo-500 mx-auto mb-2" />
          <p className="text-sm font-semibold text-gray-800">Upload an image or drag & drop</p>
          <p className="text-xs text-gray-500 mt-1">Supports JPG, PNG, WEBP, GIF, BMP, TIFF, and AVIF</p>
        </div>
      ) : (
        <div className="space-y-5">
          {toolId === "image-filters" && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-gray-50 p-4 rounded-xl border border-gray-200 text-xs">
                {[
                  ["Brightness", brightness, setBrightness, 20, 200, "%"],
                  ["Contrast", contrast, setContrast, 20, 200, "%"],
                  ["Saturation", saturate, setSaturate, 0, 250, "%"],
                  ["Hue", hue, setHue, -180, 180, "°"],
                  ["Sepia", sepia, setSepia, 0, 100, "%"],
                  ["Invert", invert, setInvert, 0, 100, "%"],
                ].map(([label, val, setter, min, max, unit]) => (
                  <label key={label} className="block space-y-1">
                    <span className="font-semibold text-gray-700">{label}: {val}{unit}</span>
                    <input type="range" min={min} max={max} value={val} onChange={(e) => setter(Number(e.target.value))} className="w-full" />
                  </label>
                ))}
                <label className="block space-y-1">
                  <span className="font-semibold text-gray-700">Tint / DuoTone</span>
                  <div className="flex items-center gap-2">
                    <input type="color" value={duotoneColor || "#4f46e5"} onChange={(e) => setDuotoneColor(e.target.value)} className="w-8 h-8 rounded" />
                    {duotoneColor && (
                      <button type="button" onClick={() => setDuotoneColor("")} className="text-red-600 underline">Off</button>
                    )}
                  </div>
                </label>
                {duotoneColor && (
                  <label className="block space-y-1">
                    <span className="font-semibold text-gray-700">Tint Strength</span>
                    <input type="range" min={0.05} max={0.95} step={0.05} value={duotoneStrength} onChange={(e) => setDuotoneStrength(Number(e.target.value))} className="w-full" />
                  </label>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => { setBrightness(100); setContrast(100); setSaturate(100); setHue(0); setSepia(0); setInvert(0); setDuotoneColor(""); }} className="px-3 py-1.5 text-xs font-medium border rounded-lg bg-white hover:bg-gray-50">
                  Reset Filters
                </button>
                <button type="button" onClick={downloadDataUrl} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700">
                  <Download className="w-4 h-4" /> Download Filtered PNG
                </button>
              </div>
            </>
          )}

          {toolId === "image-pad" && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-gray-50 p-4 rounded-xl border border-gray-200 text-xs">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Aspect Ratio</label>
                  <select value={padAspect} onChange={(e) => setPadAspect(e.target.value)} className="w-full px-2.5 py-1.5 border rounded-lg bg-white">
                    <option value="1:1">1:1 Square</option>
                    <option value="16:9">16:9 Widescreen</option>
                    <option value="4:5">4:5 Portrait</option>
                    <option value="9:16">9:16 Story</option>
                    <option value="custom">Custom Margin Only</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Extra Padding (px)</label>
                  <input type="number" min={0} max={500} value={padMargin} onChange={(e) => setPadMargin(e.target.value)} className="w-full px-2.5 py-1.5 border rounded-lg bg-white" />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Backdrop Style</label>
                  <select value={padFill} onChange={(e) => setPadFill(e.target.value)} className="w-full px-2.5 py-1.5 border rounded-lg bg-white">
                    <option value="solid">Solid Color</option>
                    <option value="blur">Blurred Image Fill</option>
                  </select>
                </div>
                {padFill === "solid" && (
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Background Color</label>
                    <input type="color" value={padBgColor} onChange={(e) => setPadBgColor(e.target.value)} className="w-10 h-8 rounded" />
                  </div>
                )}
              </div>
              <button type="button" onClick={downloadDataUrl} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700">
                <Download className="w-4 h-4" /> Download Padded Image
              </button>
            </>
          )}

          {(toolId === "image-filters" || toolId === "image-pad") && (
            <div className="bg-gray-100 rounded-xl p-4 border border-gray-200 flex justify-center">
              <canvas ref={canvasRef} className="max-w-full max-h-[480px] object-contain rounded shadow bg-white" />
            </div>
          )}

          {toolId === "image-compare-optimize" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-gray-50 p-4 rounded-xl border border-gray-200 text-xs">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Codec</label>
                  <select value={optFormat} onChange={(e) => setOptFormat(e.target.value)} className="w-full px-2.5 py-1.5 border rounded-lg bg-white">
                    <option value="image/webp">WebP (Smallest Web Size)</option>
                    <option value="image/jpeg">JPEG</option>
                    <option value="image/png">PNG (Lossless)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Quality: {optQuality}%</label>
                  <input type="range" min={10} max={100} value={optQuality} onChange={(e) => setOptQuality(Number(e.target.value))} className="w-full" />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Max Width (px)</label>
                  <input type="number" min={32} max={8000} value={optMaxWidth} onChange={(e) => setOptMaxWidth(Number(e.target.value))} className="w-full px-2.5 py-1.5 border rounded-lg bg-white" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <StatCard label="Original Size" value={`${(file.size / 1024).toFixed(1)} KB`} />
                <StatCard label="Optimized Size" value={`${(optBytes / 1024).toFixed(1)} KB`} />
                <StatCard label="Change" value={savingsPct !== null ? `${savingsPct}% smaller` : "—"} />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-gray-600">
                  <span>Left: Original · Right: Optimized (Drag Slider: {splitPct}%)</span>
                  <button type="button" onClick={downloadDataUrl} className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                    <Download className="w-3.5 h-3.5" /> Download Optimized
                  </button>
                </div>
                <input type="range" min={0} max={100} value={splitPct} onChange={(e) => setSplitPct(Number(e.target.value))} className="w-full" />
                {optDataUrl && (
                  <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-gray-100 max-h-[460px] flex justify-center">
                    <img src={optDataUrl} alt="Optimized" className="max-h-[460px] object-contain" />
                    <div
                      className="absolute inset-0 overflow-hidden flex justify-center"
                      style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                    >
                      <img src={origDataUrl} alt="Original" className="max-h-[460px] object-contain" />
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {(toolId === "image-strip-exif" || toolId === "image-to-ico") && (
            <div className="space-y-4">
              {toolId === "image-strip-exif" && (
                <label className="flex items-center gap-2 text-sm text-gray-700 bg-gray-50 p-4 rounded-xl border">
                  <input type="checkbox" checked={autoOrient} onChange={(e) => setAutoOrient(e.target.checked)} />
                  Apply EXIF rotation tag cleanly before stripping metadata
                </label>
              )}

              {toolId === "image-to-ico" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-gray-50 p-4 rounded-xl border text-sm">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Target Format</label>
                    <select value={targetFmt} onChange={(e) => setTargetFmt(e.target.value)} className="w-full px-3 py-2 border rounded-lg bg-white">
                      <option value="ico">ICO (Multi-Resolution Windows Icon)</option>
                      <option value="avif">AVIF</option>
                      <option value="bmp">BMP</option>
                      <option value="tiff">TIFF</option>
                      <option value="webp">WEBP</option>
                      <option value="png">PNG</option>
                    </select>
                  </div>
                  {targetFmt === "ico" ? (
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-gray-600 mb-1">ICO Icon Sizes (px, comma-separated)</label>
                      <input type="text" value={icoSizes} onChange={(e) => setIcoSizes(e.target.value)} className="w-full px-3 py-2 border rounded-lg bg-white" />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Quality ({extraQuality}%)</label>
                      <input type="range" min={10} max={100} value={extraQuality} onChange={(e) => setExtraQuality(Number(e.target.value))} className="w-full mt-2" />
                    </div>
                  )}
                </div>
              )}

              <button type="button" onClick={runBackendTool} disabled={busy} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50">
                <SlidersHorizontal className="w-4 h-4" />
                {busy ? "Processing..." : toolId === "image-strip-exif" ? "Strip EXIF Metadata" : `Convert to ${targetFmt.toUpperCase()}`}
              </button>

              {backendResult?.downloadUrl && (
                <div className="rounded-xl border border-green-200 bg-green-50 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-sm font-semibold text-green-900">
                    Done!
                    {typeof backendResult.strippedTags === "number" && ` Stripped ${backendResult.strippedTags} EXIF tag(s).`}
                    {backendResult.bytes && ` Output size: ${(backendResult.bytes / 1024).toFixed(1)} KB.`}
                  </div>
                  <a href={`${API_BASE}${backendResult.downloadUrl}`} download className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700">
                    Download Result
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </ToolWorkspace>
  );
}
