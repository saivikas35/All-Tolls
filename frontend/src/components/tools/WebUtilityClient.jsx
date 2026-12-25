"use client";

import React, { useEffect, useRef, useState } from "react";
import { Camera, Upload } from "lucide-react";
import QRCode from "qrcode";
import jsQR from "jsqr";
import JsBarcode from "jsbarcode";
import { BrowserMultiFormatReader } from "@zxing/browser";
import ToolWorkspace, { ClearButton, CopyButton, DownloadButton, StatCard } from "./ToolWorkspace";
import { formatHtml } from "@/lib/tools/devTools";

const WEB_META = {
  "html-previewer": { title: "HTML Previewer", description: "Preview raw HTML and CSS safely inside a sandboxed iframe alongside formatted code." },
  "html-editor": { title: "HTML Editor", description: "Write and format HTML with live sandboxed preview and downloadable .html export." },
  "qr-code-generator": { title: "QR Code Generator", description: "Generate customizable QR codes as PNG or crisp SVG locally in your browser." },
  "qr-code-reader": { title: "QR Code Reader", description: "Decode QR codes locally from uploaded images or live camera capture." },
  "barcode-generator": { title: "Barcode Generator", description: "Generate CODE128, EAN-13, UPC-A, CODE39, and ITF-14 barcodes as SVG or PNG." },
  "barcode-reader": { title: "Barcode Reader", description: "Scan and decode 1D/2D barcodes locally from images or camera frames." },
};

export default function WebUtilityClient({ toolId }) {
  const meta = WEB_META[toolId] || { title: toolId, description: "" };
  const [error, setError] = useState("");

  // HTML Editor / Previewer
  const [htmlCode, setHtmlCode] = useState(`<div style="font-family: Inter, sans-serif; padding: 24px; background: #f8fafc; border-radius: 12px;">
  <h1 style="color: #4f46e5; margin: 0 0 8px;">Hello from AllTools!</h1>
  <p style="color: #334155;">Edit HTML &amp; CSS on the left to preview safely on the right.</p>
</div>`);

  // QR Generator
  const [qrText, setQrText] = useState("https://alltools.org");
  const [qrSize, setQrSize] = useState(256);
  const [qrDark, setQrDark] = useState("#111827");
  const [qrLight, setQrLight] = useState("#FFFFFF");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [qrSvg, setQrSvg] = useState("");

  // Barcode Generator
  const [barValue, setBarValue] = useState("ALLTOOLS2026");
  const [barFmt, setBarFmt] = useState("CODE128");
  const [barShowText, setBarShowText] = useState(true);
  const barcodeSvgRef = useRef(null);

  // Readers
  const fileRef = useRef(null);
  const videoRef = useRef(null);
  const [decodedText, setDecodedText] = useState("");
  const [decodedFmt, setDecodedFmt] = useState("");
  const [camActive, setCamActive] = useState(false);

  // Generate QR code
  useEffect(() => {
    if (toolId !== "qr-code-generator") return;
    if (!qrText.trim()) {
      setQrDataUrl("");
      setQrSvg("");
      return;
    }
    setError("");
    QRCode.toDataURL(qrText, { width: Number(qrSize), margin: 2, color: { dark: qrDark, light: qrLight } })
      .then(setQrDataUrl)
      .catch((e) => setError(e.message));
    QRCode.toString(qrText, { type: "svg", width: Number(qrSize), margin: 2, color: { dark: qrDark, light: qrLight } })
      .then(setQrSvg)
      .catch(() => {});
  }, [toolId, qrText, qrSize, qrDark, qrLight]);

  // Generate Barcode
  useEffect(() => {
    if (toolId !== "barcode-generator" || !barcodeSvgRef.current) return;
    setError("");
    if (!barValue.trim()) {
      barcodeSvgRef.current.innerHTML = "";
      return;
    }
    try {
      JsBarcode(barcodeSvgRef.current, barValue.trim(), {
        format: barFmt,
        lineColor: "#111827",
        width: 2,
        height: 80,
        displayValue: barShowText,
      });
    } catch (err) {
      setError(`Invalid value for ${barFmt}: ${err.message || err}`);
    }
  }, [toolId, barValue, barFmt, barShowText]);

  // Stop camera on unmount
  useEffect(() => {
    return () => {
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  async function handleDecodeImage(file) {
    if (!file) return;
    setError("");
    setDecodedText("");
    setDecodedFmt("");

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = async () => {
        try {
          if (toolId === "qr-code-reader") {
            const c = document.createElement("canvas");
            c.width = img.width;
            c.height = img.height;
            const ctx = c.getContext("2d");
            ctx.drawImage(img, 0, 0);
            const imgData = ctx.getImageData(0, 0, c.width, c.height);
            const code = jsQR(imgData.data, imgData.width, imgData.height);
            if (code) {
              setDecodedText(code.data);
              setDecodedFmt("QR_CODE");
              return;
            }
          }
          // ZXing fallback (handles both QR & 1D barcodes)
          const zxing = new BrowserMultiFormatReader();
          const res = await zxing.decodeFromImageElement(img);
          setDecodedText(res.getText());
          setDecodedFmt(String(res.getBarcodeFormat()));
        } catch {
          setError("No readable QR code or barcode was found in this image.");
        }
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  }

  async function toggleCameraScan() {
    if (camActive) {
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
        videoRef.current.srcObject = null;
      }
      setCamActive(false);
      return;
    }
    setError("");
    try {
      const zxing = new BrowserMultiFormatReader();
      setCamActive(true);
      await zxing.decodeFromVideoDevice(undefined, videoRef.current, (res) => {
        if (res) {
          setDecodedText(res.getText());
          setDecodedFmt(String(res.getBarcodeFormat()));
          if (videoRef.current?.srcObject) {
            videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
          }
          setCamActive(false);
        }
      });
    } catch {
      setCamActive(false);
      setError("Camera access is unavailable or was denied.");
    }
  }

  function downloadBarcodePng() {
    if (!barcodeSvgRef.current) return;
    const svgStr = new XMLSerializer().serializeToString(barcodeSvgRef.current);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.width || 400;
      c.height = img.height || 140;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0);
      const a = document.createElement("a");
      a.href = c.toDataURL("image/png");
      a.download = `barcode-${barFmt}.png`;
      a.click();
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`;
  }

  return (
    <ToolWorkspace title={meta.title} description={meta.description} category="Web Utilities" error={error}>
      {(toolId === "html-previewer" || toolId === "html-editor") && (
        <div className="space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <button
              type="button"
              onClick={() => setHtmlCode(formatHtml(htmlCode))}
              className="px-4 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100"
            >
              Format HTML
            </button>
            <div className="flex gap-2">
              <ClearButton onClick={() => setHtmlCode("")} disabled={!htmlCode} />
              <CopyButton text={htmlCode} />
              <DownloadButton content={htmlCode} filename="index.html" mimeType="text/html;charset=utf-8" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">HTML Source</label>
              <textarea
                value={htmlCode}
                onChange={(e) => setHtmlCode(e.target.value)}
                rows={15}
                spellCheck="false"
                className="w-full rounded-xl border border-gray-300 p-3.5 font-mono text-xs sm:text-sm focus:ring-2 focus:ring-indigo-400 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Sandboxed Live Preview (scripts disabled)</label>
              <iframe
                title="HTML Preview"
                sandbox=""
                srcDoc={htmlCode}
                className="w-full h-[360px] rounded-xl border border-gray-200 bg-white"
              />
            </div>
          </div>
        </div>
      )}

      {toolId === "qr-code-generator" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Text or URL</label>
              <textarea value={qrText} onChange={(e) => setQrText(e.target.value)} rows={4} className="w-full rounded-xl border border-gray-300 p-3 font-mono text-sm" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Size (px)</label>
                <select value={qrSize} onChange={(e) => setQrSize(Number(e.target.value))} className="w-full rounded-xl border border-gray-300 px-3 py-2 bg-white">
                  {[128, 256, 384, 512].map((s) => <option key={s} value={s}>{s}×{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Foreground</label>
                <input type="color" value={qrDark} onChange={(e) => setQrDark(e.target.value)} className="w-full h-10 rounded border" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Background</label>
                <input type="color" value={qrLight} onChange={(e) => setQrLight(e.target.value)} className="w-full h-10 rounded border" />
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4 bg-gray-50 rounded-2xl border border-gray-200 p-6">
            {qrDataUrl ? (
              <>
                <img src={qrDataUrl} alt="Generated QR Code" className="rounded-lg border bg-white p-2 shadow-sm max-w-[260px]" />
                <div className="flex flex-wrap gap-2">
                  <a href={qrDataUrl} download="qrcode.png" className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700">⬇️ PNG</a>
                  {qrSvg && <DownloadButton content={qrSvg} filename="qrcode.svg" mimeType="image/svg+xml;charset=utf-8" label="SVG" />}
                </div>
              </>
            ) : (
              <div className="text-sm text-gray-400">Enter text to generate QR code</div>
            )}
          </div>
        </div>
      )}

      {toolId === "barcode-generator" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end text-sm">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Barcode Data</label>
              <input value={barValue} onChange={(e) => setBarValue(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3.5 py-2 font-mono" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Format</label>
              <select value={barFmt} onChange={(e) => setBarFmt(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 bg-white">
                <option value="CODE128">CODE128 (Alphanumeric)</option>
                <option value="EAN13">EAN-13 (12-13 digits)</option>
                <option value="UPC">UPC-A (11-12 digits)</option>
                <option value="CODE39">CODE39</option>
                <option value="ITF14">ITF-14 (14 digits)</option>
              </select>
            </div>
            <label className="inline-flex items-center gap-2 pb-2 cursor-pointer text-gray-700">
              <input type="checkbox" checked={barShowText} onChange={(e) => setBarShowText(e.target.checked)} className="accent-indigo-600" />
              Show human-readable text
            </label>
          </div>

          <div className="bg-gray-50 rounded-2xl border border-gray-200 p-6 flex flex-col items-center gap-4">
            <svg ref={barcodeSvgRef} className="bg-white p-4 rounded-xl border max-w-full" />
            <div className="flex gap-2">
              <button type="button" onClick={downloadBarcodePng} className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700">
                ⬇️ Download PNG
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!barcodeSvgRef.current) return;
                  const svg = new XMLSerializer().serializeToString(barcodeSvgRef.current);
                  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(blob);
                  a.download = `barcode-${barFmt}.svg`;
                  a.click();
                }}
                className="px-4 py-2 border border-gray-300 bg-white text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50"
              >
                Download SVG
              </button>
            </div>
          </div>
        </div>
      )}

      {(toolId === "qr-code-reader" || toolId === "barcode-reader") && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div onClick={() => fileRef.current?.click()} className="border-2 border-dashed border-gray-300 hover:border-indigo-400 rounded-2xl p-6 text-center cursor-pointer transition">
              <Upload className="w-7 h-7 text-indigo-600 mx-auto mb-2" />
              <div className="font-semibold text-sm text-gray-800">Upload Image File</div>
              <div className="text-xs text-gray-500 mt-1">Decoded locally in your browser</div>
              <input ref={fileRef} type="file" accept="image/*" onChange={(e) => handleDecodeImage(e.target.files?.[0])} className="hidden" />
            </div>

            <button
              type="button"
              onClick={toggleCameraScan}
              className={`border-2 rounded-2xl p-6 text-center transition flex flex-col items-center justify-center ${
                camActive ? "border-red-300 bg-red-50 text-red-700" : "border-gray-200 bg-gray-50 hover:border-indigo-400 text-gray-800"
              }`}
            >
              <Camera className="w-7 h-7 mb-2 text-indigo-600" />
              <div className="font-semibold text-sm">{camActive ? "Stop Camera" : "Scan with Camera"}</div>
              <div className="text-xs text-gray-500 mt-1">Uses device camera locally</div>
            </button>
          </div>

          <video ref={videoRef} className={camActive ? "w-full max-w-md mx-auto rounded-xl border" : "hidden"} />

          {decodedText && (
            <div className="space-y-3">
              <StatCard label={decodedFmt ? `Decoded (${decodedFmt})` : "Decoded Value"} value={decodedText} highlight />
              <div className="flex justify-end gap-2">
                <CopyButton text={decodedText} />
                <DownloadButton content={decodedText} filename="decoded.txt" />
              </div>
            </div>
          )}
        </div>
      )}
    </ToolWorkspace>
  );
}
