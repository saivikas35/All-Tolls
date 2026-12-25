"use client";

import React, { useRef, useState } from "react";
import { Archive, FileArchive, Lock, Upload } from "lucide-react";
import ToolWorkspace, { ClearButton, StatCard } from "./ToolWorkspace";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";

const ARCHIVE_META = {
  "zip-create": {
    title: "Create Encrypted ZIP Archive",
    description:
      "Bundle multiple files into a ZIP archive with configurable compression level and optional AES-256 password encryption.",
  },
  "archive-viewer": {
    title: "Archive Viewer & Extractor",
    description:
      "Inspect file lists, paths, and sizes inside ZIP, 7Z, TAR, TAR.GZ, TAR.BZ2, or RAR archives and extract cleanly as a ZIP.",
  },
  "archive-converter": {
    title: "Universal Archive Converter",
    description:
      "Convert cleanly across ZIP, 7Z, TAR, TAR.GZ, and TAR.BZ2 formats (or extract RAR into any permissive archive format).",
  },
};

export default function ArchiveAdvancedClient({ toolId }) {
  const meta = ARCHIVE_META[toolId] || { title: toolId, description: "" };
  const fileRef = useRef(null);

  const [files, setFiles] = useState([]);
  const [password, setPassword] = useState("");
  const [encryption, setEncryption] = useState("aes256");
  const [compressLevel, setCompressLevel] = useState(6);
  const [targetFormat, setTargetFormat] = useState("7z");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  function onFileSelect(list) {
    const arr = Array.from(list || []);
    if (!arr.length) return;
    setError("");
    setResult(null);
    setFiles(toolId === "zip-create" ? [...files, ...arr] : [arr[0]]);
  }

  async function handleRun(e) {
    e.preventDefault();
    if (!files.length) {
      setError("Please select file(s) first.");
      return;
    }
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const fd = new FormData();
      if (toolId === "zip-create") {
        files.forEach((f) => fd.append("files", f));
        fd.append("password", password);
        fd.append("encryption", encryption);
        fd.append("compress_level", String(compressLevel));
        const res = await fetch(`${API_BASE}/api/convert/zip-create`, { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "ZIP creation failed.");
        setResult(data);
      } else if (toolId === "archive-viewer") {
        fd.append("file", files[0]);
        fd.append("password", password);
        const res = await fetch(`${API_BASE}/api/convert/archive-inspect`, { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Failed to inspect archive.");
        setResult(data);
      } else {
        fd.append("file", files[0]);
        fd.append("target_format", targetFormat);
        fd.append("password", password);
        const res = await fetch(`${API_BASE}/api/convert/archive-convert-universal`, { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Archive conversion failed.");
        setResult(data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function clearAll() {
    setFiles([]);
    setPassword("");
    setResult(null);
    setError("");
  }

  return (
    <ToolWorkspace
      title={meta.title}
      description={meta.description}
      category="Archive"
      error={error}
      relatedTools={[
        { label: "Create Encrypted ZIP", href: "/convert/zip-create", active: toolId === "zip-create" },
        { label: "Archive Viewer", href: "/convert/archive-viewer", active: toolId === "archive-viewer" },
        { label: "Universal Converter", href: "/convert/archive-converter", active: toolId === "archive-converter" },
        { label: "ZIP ↔ RAR", href: "/convert/archives", active: false },
      ]}
      headerActions={<ClearButton onClick={clearAll} />}
    >
      <form onSubmit={handleRun} className="space-y-5">
        <div
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            onFileSelect(e.dataTransfer?.files);
          }}
          className="border-2 border-dashed border-gray-300 hover:border-indigo-400 rounded-xl p-8 text-center cursor-pointer bg-gray-50/70"
        >
          <input
            ref={fileRef}
            type="file"
            multiple={toolId === "zip-create"}
            accept={toolId === "zip-create" ? undefined : ".zip,.7z,.tar,.gz,.tgz,.bz2,.rar"}
            className="hidden"
            onChange={(e) => onFileSelect(e.target.files)}
          />
          <Upload className="w-8 h-8 text-indigo-500 mx-auto mb-2" />
          <p className="text-sm font-semibold text-gray-800">
            {toolId === "zip-create"
              ? files.length > 0
                ? `${files.length} file(s) staged for ZIP`
                : "Select or drop multiple files to archive"
              : files[0]?.name || "Upload .zip, .7z, .tar, .tar.gz, .tar.bz2, or .rar archive"}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-200 text-sm">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
              <Lock className="w-3.5 h-3.5" />
              {toolId === "zip-create" ? "Optional Password (AES-256)" : "Archive Password (if encrypted)"}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Leave blank for none"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
            />
          </div>

          {toolId === "zip-create" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Encryption Method</label>
                <select value={encryption} onChange={(e) => setEncryption(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white">
                  <option value="aes256">AES-256 (Recommended)</option>
                  <option value="zipcrypto">Legacy ZipCrypto</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Compression Level ({compressLevel})</label>
                <input type="range" min={0} max={9} value={compressLevel} onChange={(e) => setCompressLevel(Number(e.target.value))} className="w-full mt-2" />
              </div>
            </>
          )}

          {toolId === "archive-converter" && (
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Convert To Format</label>
              <select value={targetFormat} onChange={(e) => setTargetFormat(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white">
                <option value="7z">7Z (.7z)</option>
                <option value="zip">ZIP (.zip)</option>
                <option value="tar.gz">TAR.GZ (.tar.gz)</option>
                <option value="tar.bz2">TAR.BZ2 (.tar.bz2)</option>
                <option value="tar">TAR (.tar)</option>
              </select>
            </div>
          )}
        </div>

        <button type="submit" disabled={busy} className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50">
          <FileArchive className="w-4 h-4" />
          {busy ? "Processing..." : toolId === "archive-viewer" ? "Inspect & Repack ZIP" : `Run ${meta.title}`}
        </button>
      </form>

      {result && (
        <div className="mt-6 pt-6 border-t border-gray-200 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <StatCard label="Files" value={result.fileCount ?? 0} />
            <StatCard label="Output Size" value={result.bytes ? `${(result.bytes / 1024).toFixed(1)} KB` : `${((result.totalUncompressedBytes || 0) / 1024).toFixed(1)} KB`} />
            <StatCard label="Security / Format" value={result.encryptionType || result.targetFormat || "ZIP"} />
          </div>

          {result.downloadUrl && (
            <div className="rounded-xl border border-green-200 bg-green-50 p-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-green-900 flex items-center gap-2">
                <Archive className="w-4 h-4 text-green-700" />
                {toolId === "archive-viewer" ? "Extracted contents bundled as clean ZIP:" : "Archive ready for download:"}
              </span>
              <a href={`${API_BASE}${result.downloadUrl}`} download className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700">
                Download Archive
              </a>
            </div>
          )}

          {Array.isArray(result.entries) && result.entries.length > 0 && (
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <div className="bg-gray-50 px-4 py-2.5 text-xs font-bold uppercase text-gray-500 border-b">
                Archive Contents ({result.entries.length} entries shown)
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-gray-100 text-xs font-mono">
                {result.entries.map((entry, idx) => (
                  <div key={idx} className="px-4 py-2 flex justify-between items-center gap-4">
                    <span className="truncate text-gray-800">{entry.isDir ? `📁 ${entry.name}` : entry.name}</span>
                    <span className="text-gray-500 shrink-0">{entry.isDir ? "DIR" : `${(entry.sizeBytes / 1024).toFixed(1)} KB`}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </ToolWorkspace>
  );
}
