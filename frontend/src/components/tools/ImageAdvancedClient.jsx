"use client";

import React, { useEffect, useRef, useState } from "react";
import { Upload } from "lucide-react";
import ToolWorkspace, { ClearButton, CopyButton, DownloadButton, StatCard } from "./ToolWorkspace";
import {
  formatAspectRatio,
  normalizeBase64ImageInput,
  parseExifData,
  parseImageMetadata,
} from "@/lib/tools/imageTools";

const IMAGE_META = {
  "image-cropper": { title: "Image Cropper", description: "Crop images precisely with aspect ratio presets or custom X, Y, width, and height." },
  "image-rotator": { title: "Image Rotator", description: "Rotate images by 90°, 180°, 270°, or any custom angle locally in your browser." },
  "image-flipper": { title: "Image Flipper", description: "Mirror and flip images horizontally or vertically with lossless PNG/WEBP/JPG export." },
  "image-watermark": { title: "Image Watermark", description: "Add customizable text watermarks or tiled stamps over your images locally." },
  "grayscale-image": { title: "Grayscale Image Converter", description: "Convert color images to luminance-accurate grayscale while preserving transparency." },
  "image-to-base64": { title: "Image to Base64", description: "Encode any image file into a Base64 string, Data URI, HTML tag, or CSS background." },
  "base64-to-image": { title: "Base64 to Image", description: "Decode a Base64 image string or Data URI, preview it, and download the image file." },
  "image-dimensions": { title: "Image Dimensions Checker", description: "Check exact pixel dimensions, aspect ratio, megapixels, file size, and MIME type." },
  "image-metadata-viewer": { title: "Image Metadata Viewer", description: "Inspect binary image headers, bit depth, color type, chunks, and text comments locally." },
  "exif-viewer": { title: "EXIF Viewer", description: "Read camera make, model, exposure, ISO, focal length, and date tags from JPEG/TIFF images." },
  "image-format-detector": { title: "Image Format Detector", description: "Detect true image format via binary magic bytes and verify file extensions." },
  "image-color-analyzer": { title: "Image Color Analyzer", description: "Extract dominant colors, HEX/RGB/HSL palette swatches, and average brightness." },
  "image-pixelator": { title: "Image Pixelator", description: "Apply adjustable pixelation / mosaic effects locally via HTML5 Canvas." },
  "image-blur": { title: "Image Blur Tool", description: "Apply adjustable Gaussian-style blur to images locally and download the result." },
};

function rgbToHex(r, g, b) {
  return "#" + [r, g, b].map((c) => c.toString(16).padStart(2, "0").toUpperCase()).join("");
}

export default function ImageAdvancedClient({ toolId }) {
  const meta = IMAGE_META[toolId] || { title: toolId, description: "" };
  const fileRef = useRef(null);
  const canvasRef = useRef(null);

  const [file, setFile] = useState(null);
  const [imgEl, setImgEl] = useState(null);
  const [bytes, setBytes] = useState(null);
  const [error, setError] = useState("");
  const [outFormat, setOutFormat] = useState("image/png");
  const [outDataUrl, setOutDataUrl] = useState("");

  // Tool-specific states
  const [crop, setCrop] = useState({ x: 0, y: 0, w: 300, h: 300, aspect: "free" });
  const [rotAngle, setRotAngle] = useState(90);
  const [flipH, setFlipH] = useState(true);
  const [flipV, setFlipV] = useState(false);
  const [wmText, setWmText] = useState("© AllTools");
  const [wmPos, setWmPos] = useState("bottom-right");
  const [wmOpacity, setWmOpacity] = useState(0.5);
  const [wmSize, setWmSize] = useState(28);
  const [wmColor, setWmColor] = useState("#FFFFFF");
  const [pixelSize, setPixelSize] = useState(12);
  const [blurPx, setBlurPx] = useState(6);
  const [b64Out, setB64Out] = useState("");
  const [b64In, setB64In] = useState("");
  const [b64Decoded, setB64Decoded] = useState(null);
  const [palette, setPalette] = useState([]);
  const [avgBrightness, setAvgBrightness] = useState(0);
  const [parsedMeta, setParsedMeta] = useState(null);
  const [exifInfo, setExifInfo] = useState(null);

  async function handleFileChange(f) {
    if (!f) return;
    setError("");
    setOutDataUrl("");
    try {
      const buf = await f.arrayBuffer();
      const uint8 = new Uint8Array(buf);
      setFile(f);
      setBytes(uint8);

      const m = parseImageMetadata(uint8);
      setParsedMeta(m);
      setExifInfo(parseExifData(uint8));

      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || "");
        setB64Out(dataUrl);
        const img = new Image();
        img.onload = () => {
          setImgEl(img);
          setCrop({ x: 0, y: 0, w: img.width, h: img.height, aspect: "free" });
        };
        img.onerror = () => {
          if (toolId !== "image-format-detector" && toolId !== "image-metadata-viewer" && toolId !== "exif-viewer") {
            setError("Browser could not decode this image file.");
          }
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(f);
    } catch (err) {
      setError(err.message || "Could not read file.");
    }
  }

  // Render canvas transformations whenever image or options change
  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const w = imgEl.width;
    const h = imgEl.height;

    if (toolId === "image-cropper") {
      const cx = Math.max(0, Math.min(w - 1, Number(crop.x) || 0));
      const cy = Math.max(0, Math.min(h - 1, Number(crop.y) || 0));
      const cw = Math.max(1, Math.min(w - cx, Number(crop.w) || w));
      const ch = Math.max(1, Math.min(h - cy, Number(crop.h) || h));
      canvas.width = cw;
      canvas.height = ch;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(imgEl, cx, cy, cw, ch, 0, 0, cw, ch);
    } else if (toolId === "image-rotator") {
      const rad = (Number(rotAngle) * Math.PI) / 180;
      const cos = Math.abs(Math.cos(rad));
      const sin = Math.abs(Math.sin(rad));
      const nw = Math.max(1, Math.round(w * cos + h * sin));
      const nh = Math.max(1, Math.round(w * sin + h * cos));
      canvas.width = nw;
      canvas.height = nh;
      ctx.clearRect(0, 0, nw, nh);
      ctx.save();
      ctx.translate(nw / 2, nh / 2);
      ctx.rotate(rad);
      ctx.drawImage(imgEl, -w / 2, -h / 2);
      ctx.restore();
    } else if (toolId === "image-flipper") {
      canvas.width = w;
      canvas.height = h;
      ctx.save();
      ctx.translate(flipH ? w : 0, flipV ? h : 0);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      ctx.drawImage(imgEl, 0, 0);
      ctx.restore();
    } else if (toolId === "image-watermark") {
      canvas.width = w;
      canvas.height = h;
      ctx.drawImage(imgEl, 0, 0);
      if (wmText.trim()) {
        ctx.save();
        ctx.globalAlpha = Number(wmOpacity);
        ctx.fillStyle = wmColor;
        ctx.font = `bold ${Number(wmSize) || 28}px Inter, sans-serif`;
        ctx.shadowColor = "rgba(0,0,0,0.45)";
        ctx.shadowBlur = 4;
        const pad = 24;
        if (wmPos === "tiled") {
          ctx.translate(w / 2, h / 2);
          ctx.rotate(-Math.PI / 6);
          for (let y = -h; y < h; y += 120) {
            for (let x = -w; x < w; x += 260) {
              ctx.fillText(wmText, x, y);
            }
          }
        } else if (wmPos === "center") {
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(wmText, w / 2, h / 2);
        } else if (wmPos === "top-left") {
          ctx.textAlign = "left";
          ctx.textBaseline = "top";
          ctx.fillText(wmText, pad, pad);
        } else {
          ctx.textAlign = "right";
          ctx.textBaseline = "bottom";
          ctx.fillText(wmText, w - pad, h - pad);
        }
        ctx.restore();
      }
    } else if (toolId === "grayscale-image") {
      canvas.width = w;
      canvas.height = h;
      ctx.drawImage(imgEl, 0, 0);
      const imgData = ctx.getImageData(0, 0, w, h);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        const lum = Math.round(0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]);
        d[i] = d[i + 1] = d[i + 2] = lum;
      }
      ctx.putImageData(imgData, 0, 0);
    } else if (toolId === "image-pixelator") {
      canvas.width = w;
      canvas.height = h;
      const ps = Math.max(2, Number(pixelSize) || 12);
      const sw = Math.max(1, Math.floor(w / ps));
      const sh = Math.max(1, Math.floor(h / ps));
      const off = document.createElement("canvas");
      off.width = sw;
      off.height = sh;
      off.getContext("2d").drawImage(imgEl, 0, 0, sw, sh);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, 0, 0, sw, sh, 0, 0, w, h);
    } else if (toolId === "image-blur") {
      canvas.width = w;
      canvas.height = h;
      ctx.filter = `blur(${Number(blurPx) || 0}px)`;
      ctx.drawImage(imgEl, 0, 0);
      ctx.filter = "none";
    } else if (toolId === "image-color-analyzer") {
      const sampleW = Math.min(120, w);
      const sampleH = Math.min(120, h);
      canvas.width = sampleW;
      canvas.height = sampleH;
      ctx.drawImage(imgEl, 0, 0, sampleW, sampleH);
      const d = ctx.getImageData(0, 0, sampleW, sampleH).data;
      const buckets = new Map();
      let lumSum = 0;
      let count = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 128) continue;
        const r = Math.round(d[i] / 24) * 24;
        const g = Math.round(d[i + 1] / 24) * 24;
        const b = Math.round(d[i + 2] / 24) * 24;
        const key = `${Math.min(255, r)},${Math.min(255, g)},${Math.min(255, b)}`;
        buckets.set(key, (buckets.get(key) || 0) + 1);
        lumSum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
        count++;
      }
      const sorted = Array.from(buckets.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([rgbStr, cnt]) => {
          const [r, g, b] = rgbStr.split(",").map(Number);
          return {
            hex: rgbToHex(r, g, b),
            rgb: `rgb(${r}, ${g}, ${b})`,
            percent: count ? ((cnt / count) * 100).toFixed(1) : "0",
          };
        });
      setPalette(sorted);
      setAvgBrightness(count ? Math.round((lumSum / count / 255) * 100) : 0);
      return;
    } else if (toolId === "exif-viewer") {
      // Strip EXIF privacy export canvas
      canvas.width = w;
      canvas.height = h;
      ctx.drawImage(imgEl, 0, 0);
    }

    try {
      setOutDataUrl(canvas.toDataURL(outFormat, 0.92));
    } catch {
      setOutDataUrl("");
    }
  }, [imgEl, toolId, crop, rotAngle, flipH, flipV, wmText, wmPos, wmOpacity, wmSize, wmColor, pixelSize, blurPx, outFormat]);

  // Base64 to Image decoder effect
  useEffect(() => {
    if (toolId !== "base64-to-image") return;
    if (!b64In.trim()) {
      setB64Decoded(null);
      setError("");
      return;
    }
    try {
      setB64Decoded(normalizeBase64ImageInput(b64In));
      setError("");
    } catch (err) {
      setB64Decoded(null);
      setError(err.message);
    }
  }, [toolId, b64In]);

  const isCanvasEditTool = [
    "image-cropper", "image-rotator", "image-flipper", "image-watermark",
    "grayscale-image", "image-pixelator", "image-blur",
  ].includes(toolId);

  const extFromMime = outFormat === "image/jpeg" ? "jpg" : outFormat === "image/webp" ? "webp" : "png";

  function applyAspectPreset(preset) {
    if (!imgEl) return;
    if (preset === "free") {
      setCrop((c) => ({ ...c, aspect: "free" }));
      return;
    }
    const [rw, rh] = preset.split(":").map(Number);
    const maxW = imgEl.width;
    const maxH = imgEl.height;
    let w = maxW;
    let h = Math.round((w * rh) / rw);
    if (h > maxH) {
      h = maxH;
      w = Math.round((h * rw) / rh);
    }
    setCrop({ x: Math.floor((maxW - w) / 2), y: Math.floor((maxH - h) / 2), w, h, aspect: preset });
  }

  return (
    <ToolWorkspace title={meta.title} description={meta.description} category="Image Tools" error={error}>
      {toolId === "base64-to-image" ? (
        <div className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">
              Paste Base64 String or Data URI
            </label>
            <textarea
              value={b64In}
              onChange={(e) => setB64In(e.target.value)}
              rows={6}
              placeholder="data:image/png;base64,iVBORw0KGgo..."
              className="w-full rounded-xl border border-gray-300 p-3.5 font-mono text-xs focus:ring-2 focus:ring-indigo-400 outline-none"
            />
          </div>
          {b64Decoded && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <StatCard label="Detected Format" value={b64Decoded.detectedFormat} highlight />
                <StatCard label="MIME Type" value={b64Decoded.mime} />
                <StatCard label="Decoded Size" value={`${(b64Decoded.sizeBytes / 1024).toFixed(2)} KB`} />
              </div>
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 flex justify-center">
                <img src={b64Decoded.dataUri} alt="Decoded preview" className="max-h-80 object-contain rounded" />
              </div>
              <div className="flex justify-end gap-2">
                <ClearButton onClick={() => setB64In("")} />
                <a
                  href={b64Decoded.dataUri}
                  download={`decoded-image${b64Decoded.extension}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700"
                >
                  ⬇️ Download Image
                </a>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-gray-300 hover:border-indigo-400 hover:bg-indigo-50/40 rounded-2xl p-6 text-center cursor-pointer transition"
          >
            <Upload className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
            <div className="font-semibold text-gray-800">
              {file ? file.name : "Click to choose an image file"}
            </div>
            <div className="text-xs text-gray-500 mt-1">Processed 100% locally in your browser</div>
            <input ref={fileRef} type="file" accept="image/*" onChange={(e) => handleFileChange(e.target.files?.[0])} className="hidden" />
          </div>

          {file && (
            <>
              {/* Controls for Canvas editing tools */}
              {toolId === "image-cropper" && imgEl && (
                <div className="space-y-3 text-sm">
                  <div className="flex flex-wrap gap-2">
                    {["free", "1:1", "4:3", "16:9"].map((p) => (
                      <button key={p} type="button" onClick={() => applyAspectPreset(p)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${crop.aspect === p ? "bg-indigo-600 text-white border-indigo-600" : "bg-gray-50 text-gray-700 border-gray-200"}`}>
                        {p === "free" ? "Freeform" : `Aspect ${p}`}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[["X", "x", imgEl.width - 1], ["Y", "y", imgEl.height - 1], ["Width", "w", imgEl.width], ["Height", "h", imgEl.height]].map(([lbl, key, maxV]) => (
                      <div key={key}>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">{lbl} (px)</label>
                        <input type="number" min={0} max={maxV} value={crop[key]} onChange={(e) => setCrop((c) => ({ ...c, [key]: Number(e.target.value) }))} className="w-full rounded-lg border border-gray-300 px-3 py-1.5" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {toolId === "image-rotator" && (
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  {[90, 180, 270, -90].map((a) => (
                    <button key={a} type="button" onClick={() => setRotAngle(a)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${rotAngle === a ? "bg-indigo-600 text-white border-indigo-600" : "bg-gray-50 text-gray-700 border-gray-200"}`}>
                      {a}°
                    </button>
                  ))}
                  <div className="flex items-center gap-2 ml-auto">
                    <span className="text-xs font-semibold text-gray-600">Custom Angle ({rotAngle}°):</span>
                    <input type="range" min={-180} max={180} value={rotAngle} onChange={(e) => setRotAngle(Number(e.target.value))} className="accent-indigo-600" />
                  </div>
                </div>
              )}

              {toolId === "image-flipper" && (
                <div className="flex flex-wrap gap-5 text-sm">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={flipH} onChange={(e) => setFlipH(e.target.checked)} className="accent-indigo-600" />
                    Flip Horizontal (Mirror)
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={flipV} onChange={(e) => setFlipV(e.target.checked)} className="accent-indigo-600" />
                    Flip Vertical
                  </label>
                </div>
              )}

              {toolId === "image-watermark" && (
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-sm">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Watermark Text</label>
                    <input value={wmText} onChange={(e) => setWmText(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Position</label>
                    <select value={wmPos} onChange={(e) => setWmPos(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white">
                      <option value="bottom-right">Bottom Right</option>
                      <option value="top-left">Top Left</option>
                      <option value="center">Center</option>
                      <option value="tiled">Tiled Diagonal</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Opacity ({wmOpacity})</label>
                    <input type="range" min="0.1" max="1" step="0.05" value={wmOpacity} onChange={(e) => setWmOpacity(Number(e.target.value))} className="w-full accent-indigo-600 mt-2" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Color &amp; Size</label>
                    <div className="flex gap-2">
                      <input type="color" value={wmColor} onChange={(e) => setWmColor(e.target.value)} className="w-10 h-9 rounded border" />
                      <input type="number" min={10} max={120} value={wmSize} onChange={(e) => setWmSize(Number(e.target.value))} className="w-full rounded-lg border border-gray-300 px-2 py-1.5" />
                    </div>
                  </div>
                </div>
              )}

              {toolId === "image-pixelator" && (
                <div className="max-w-sm text-sm">
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Pixel Block Size: {pixelSize}px</label>
                  <input type="range" min={2} max={64} value={pixelSize} onChange={(e) => setPixelSize(Number(e.target.value))} className="w-full accent-indigo-600" />
                </div>
              )}

              {toolId === "image-blur" && (
                <div className="max-w-sm text-sm">
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Blur Radius: {blurPx}px</label>
                  <input type="range" min={0} max={40} value={blurPx} onChange={(e) => setBlurPx(Number(e.target.value))} className="w-full accent-indigo-600" />
                </div>
              )}

              {/* Canvas Preview & Output Download for Canvas Tools */}
              {isCanvasEditTool && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium text-gray-600">Output Format:</span>
                      <select value={outFormat} onChange={(e) => setOutFormat(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-1.5 bg-white">
                        <option value="image/png">PNG (Lossless)</option>
                        <option value="image/jpeg">JPEG</option>
                        <option value="image/webp">WEBP</option>
                      </select>
                    </div>
                    {outDataUrl && (
                      <a
                        href={outDataUrl}
                        download={`${toolId}.${extFromMime}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700 shadow-sm"
                      >
                        ⬇️ Download Processed Image
                      </a>
                    )}
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-gray-100 p-4 flex justify-center overflow-auto">
                    <canvas ref={canvasRef} className="max-w-full max-h-[420px] object-contain rounded shadow-sm bg-white" />
                  </div>
                </div>
              )}

              {/* Image to Base64 */}
              {toolId === "image-to-base64" && b64Out && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-semibold uppercase text-gray-500">Data URI (data:image/...;base64,...)</span>
                      <CopyButton text={b64Out} />
                    </div>
                    <textarea readOnly value={b64Out} rows={5} className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 font-mono text-xs" />
                  </div>
                  <div className="flex flex-wrap gap-2 justify-end">
                    <CopyButton text={`<img src="${b64Out}" alt="${file.name}" />`} label="Copy <img> Tag" />
                    <CopyButton text={`background-image: url('${b64Out}');`} label="Copy CSS" />
                    <DownloadButton content={b64Out} filename={`${file.name}.base64.txt`} />
                  </div>
                </div>
              )}

              {/* Image Dimensions Checker */}
              {toolId === "image-dimensions" && imgEl && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <StatCard label="Dimensions" value={`${imgEl.width} × ${imgEl.height} px`} highlight />
                  <StatCard label="Aspect Ratio" value={formatAspectRatio(imgEl.width, imgEl.height)} />
                  <StatCard label="Megapixels" value={`${((imgEl.width * imgEl.height) / 1e6).toFixed(2)} MP`} />
                  <StatCard label="File Size" value={`${(file.size / 1024).toFixed(2)} KB`} sub={parsedMeta?.mime || file.type} />
                </div>
              )}

              {/* Image Format Detector */}
              {toolId === "image-format-detector" && parsedMeta && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <StatCard label="True Magic Format" value={parsedMeta.format} highlight />
                    <StatCard label="Detected MIME" value={parsedMeta.mime} />
                    <StatCard label="Header Signature" value={parsedMeta.signature || "N/A"} />
                  </div>
                  {parsedMeta.extension && !file.name.toLowerCase().endsWith(parsedMeta.extension) && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-sm text-amber-800">
                      ⚠️ File extension ({file.name.split(".").pop()}) differs from true magic-byte format ({parsedMeta.format}).
                    </div>
                  )}
                </div>
              )}

              {/* Image Metadata Viewer */}
              {toolId === "image-metadata-viewer" && parsedMeta && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <StatCard label="Format" value={parsedMeta.format} highlight />
                    <StatCard label="Header Size" value={parsedMeta.width ? `${parsedMeta.width} × ${parsedMeta.height}` : (imgEl ? `${imgEl.width} × ${imgEl.height}` : "—")} />
                    <StatCard label="Bit Depth" value={parsedMeta.bitDepth ? `${parsedMeta.bitDepth}-bit` : "—"} />
                    <StatCard label="Color Type" value={parsedMeta.colorType || "—"} />
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm space-y-2">
                    <div><strong>File Size:</strong> {(file.size / 1024).toFixed(2)} KB ({file.size} bytes)</div>
                    {parsedMeta.chunks.length > 0 && (
                      <div><strong>Binary Chunks / Markers:</strong> <span className="font-mono text-xs">{parsedMeta.chunks.join(", ")}</span></div>
                    )}
                    {Object.keys(parsedMeta.textComments).length > 0 && (
                      <div>
                        <strong>Embedded Comments:</strong>
                        <pre className="mt-1 bg-white p-2 rounded border text-xs font-mono">{JSON.stringify(parsedMeta.textComments, null, 2)}</pre>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* EXIF Viewer */}
              {toolId === "exif-viewer" && exifInfo && (
                <div className="space-y-4">
                  <canvas ref={canvasRef} className="hidden" />
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                    <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                      <span className="text-xs font-semibold uppercase text-gray-500">
                        {exifInfo.hasExif ? "Extracted EXIF / Camera Tags" : "No EXIF Tags Found"}
                      </span>
                      <div className="flex gap-2">
                        {exifInfo.hasExif && <CopyButton text={JSON.stringify(exifInfo.tags, null, 2)} label="Copy JSON" />}
                        {outDataUrl && (
                          <a href={outDataUrl} download={`stripped_${file.name.replace(/\.[^.]+$/, "")}.png`} className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700">
                            Download EXIF-Stripped PNG
                          </a>
                        )}
                      </div>
                    </div>
                    {exifInfo.hasExif ? (
                      <dl className="divide-y divide-gray-200 text-sm bg-white rounded-lg border px-3">
                        {Object.entries(exifInfo.tags).map(([k, v]) => (
                          <div key={k} className="py-2 flex justify-between gap-4">
                            <dt className="font-semibold text-gray-700">{k}</dt>
                            <dd className="font-mono text-gray-800">{String(v)}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <p className="text-sm text-gray-500">This image contains no readable EXIF metadata (e.g. PNG, stripped JPEG, or WebP without EXIF APP1).</p>
                    )}
                  </div>
                </div>
              )}

              {/* Image Color Analyzer */}
              {toolId === "image-color-analyzer" && (
                <div className="space-y-4">
                  <canvas ref={canvasRef} className="hidden" />
                  <StatCard label="Average Perceived Brightness" value={`${avgBrightness}%`} highlight />
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {palette.map((c) => (
                      <div key={c.hex} className="rounded-xl border border-gray-200 bg-white p-3 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg border border-gray-200 shrink-0" style={{ backgroundColor: c.hex }} />
                        <div className="min-w-0 flex-1">
                          <div className="font-mono text-sm font-bold text-gray-900">{c.hex}</div>
                          <div className="text-xs text-gray-500 truncate">{c.rgb} · {c.percent}%</div>
                        </div>
                        <CopyButton text={c.hex} label="Copy" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </ToolWorkspace>
  );
}
