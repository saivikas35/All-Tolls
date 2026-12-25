"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Head from "next/head";
import { jsonrepair } from "jsonrepair";
import Ajv from "ajv";
import VanillaJsonEditorWrapper from "@/components/tools/VanillaJsonEditorWrapper";

export default function JsonFormatterPage() {
  const router = useRouter();
  const uploadRef = useRef(null);

  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [errorLine, setErrorLine] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [copyStatus, setCopyStatus] = useState("Copy");

  // View Mode: "split" | "tree" | "table" | "text"
  const [viewMode, setViewMode] = useState("split");

  // Optional JSON Schema validation (ajv MIT)
  const [showSchema, setShowSchema] = useState(false);
  const [schemaText, setSchemaText] = useState(`{
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "active": { "type": "boolean" }
  }
}`);

  useEffect(() => {
    if (!input.trim()) {
      setOutput("");
      setErrorMsg("");
      setErrorLine(null);
      return;
    }

    const timer = setTimeout(() => {
      formatJson(2);
    }, 350);
    return () => clearTimeout(timer);
  }, [input]);

  const parseAndSetError = (raw) => {
    try {
      const parsed = JSON.parse(raw);
      setErrorMsg("");
      setErrorLine(null);
      return parsed;
    } catch (err) {
      setErrorMsg(err.message);
      const match = err.message.match(/line (\d+)/);
      setErrorLine(match ? parseInt(match[1], 10) : 0);
      return null;
    }
  };

  const formatJson = (spaces = 2) => {
    setStatusNote("");
    const parsed = parseAndSetError(input);
    if (parsed !== null) {
      setOutput(JSON.stringify(parsed, null, spaces));
    }
  };

  const minifyJson = () => {
    setStatusNote("");
    const parsed = parseAndSetError(input);
    if (parsed !== null) {
      setOutput(JSON.stringify(parsed));
    }
  };

  const repairBrokenJson = () => {
    if (!input.trim()) return;
    try {
      const repaired = jsonrepair(input);
      const formatted = JSON.stringify(JSON.parse(repaired), null, 2);
      setInput(formatted);
      setOutput(formatted);
      setErrorMsg("");
      setErrorLine(null);
      setStatusNote("Repaired invalid JSON syntax automatically.");
    } catch (err) {
      setErrorMsg(`Could not repair JSON: ${err.message}`);
    }
  };

  const downloadJson = () => {
    const content = output || input;
    if (!content.trim()) return;
    const blob = new Blob([content], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "formatted_AllTools.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setInput(String(r.result || ""));
    r.readAsText(f);
  };

  const copyToClipboard = () => {
    const content = output || input;
    if (!content) return;
    navigator.clipboard.writeText(content);
    setCopyStatus("Copied!");
    setTimeout(() => setCopyStatus("Copy"), 2000);
  };

  const clearAll = () => {
    setInput("");
    setOutput("");
    setErrorMsg("");
    setErrorLine(null);
    setStatusNote("");
  };

  const loadExample = () => {
    setStatusNote("");
    setInput(`{
  "name": "AllTools User",
  "plan": "Open Source",
  "features": [
    "JSON Formatter & Repair",
    "Tree & Table Inspector",
    "JMESPath Query & Schema Validation"
  ],
  "users": [
    { "id": 1, "role": "Developer", "active": true },
    { "id": 2, "role": "Student", "active": true }
  ],
  "active": true
}`);
  };

  const schemaResult = useMemo(() => {
    if (!showSchema || !input.trim()) return null;
    try {
      const data = JSON.parse(input);
      const schema = JSON.parse(schemaText);
      const ajv = new Ajv({ allErrors: true, strict: false });
      const validate = ajv.compile(schema);
      const valid = validate(data);
      return {
        valid,
        errors: (validate.errors || []).map((e) => `${e.instancePath || "/"} ${e.message}`),
      };
    } catch (err) {
      return { valid: false, errors: [err.message] };
    }
  }, [showSchema, input, schemaText]);

  const editorContent = useMemo(() => {
    try {
      return { json: input.trim() ? JSON.parse(input) : {} };
    } catch {
      return { text: input };
    }
  }, [input]);

  return (
    <>
      <Head>
        <title>JSON Formatter, Editor & Validator - AllTools</title>
        <meta
          name="description"
          content="Format, repair, validate against JSON Schema, inspect in Tree/Table mode, query with JMESPath, and minify JSON locally."
        />
      </Head>
      <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in-up">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <Link
            href="/category/developer-tools"
            className="text-sm font-semibold text-slate-500 hover:text-indigo-600 flex items-center gap-1.5 group transition-colors"
          >
            <span className="group-hover:-translate-x-0.5 transition-transform">←</span> Back to Developer Tools
          </Link>
          <Link
            href="/category/developer-tools"
            className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 hover:bg-indigo-100/80 transition-colors"
          >
            Developer Tools
          </Link>
        </div>

        <div className="flex flex-wrap justify-between items-end gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">JSON Formatter & Validator</h1>
            <p className="text-gray-500">
              Format, minify, auto-repair syntax, explore interactive Tree/Table views, transform with JMESPath/JSONPath, and validate schemas locally.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <input ref={uploadRef} type="file" accept=".json,application/json,text/plain" className="hidden" onChange={handleFileUpload} />
            <button onClick={() => uploadRef.current?.click()} className="px-3.5 py-2 bg-white border rounded-lg text-sm font-medium hover:bg-gray-50">
              Upload JSON
            </button>
            <button onClick={loadExample} className="px-3.5 py-2 bg-white border rounded-lg text-sm font-medium hover:bg-gray-50">
              Example
            </button>
            <button onClick={clearAll} className="px-3.5 py-2 bg-white border rounded-lg text-sm font-medium hover:bg-red-50 text-red-600">
              Clear
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="bg-white border rounded-t-xl p-3 flex flex-wrap items-center justify-between gap-2 border-b-0 shadow-sm">
          <div className="flex flex-wrap gap-2">
            <button onClick={() => formatJson(2)} className="px-3.5 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-semibold hover:bg-indigo-100 transition">
              Format (2 spaces)
            </button>
            <button onClick={() => formatJson(4)} className="px-3.5 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-semibold hover:bg-indigo-100 transition">
              Format (4 spaces)
            </button>
            <button onClick={minifyJson} className="px-3.5 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-200 transition">
              Minify
            </button>
            <button onClick={repairBrokenJson} className="px-3.5 py-1.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg text-sm font-semibold hover:bg-amber-100 transition">
              Repair JSON
            </button>
            <button
              onClick={() => setShowSchema((s) => !s)}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold border transition ${
                showSchema ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
              }`}
            >
              Schema Validator
            </button>
            <button onClick={downloadJson} className="px-3.5 py-1.5 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition">
              Download .json
            </button>
          </div>

          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg text-xs font-semibold">
            {[
              { id: "split", label: "Split View" },
              { id: "tree", label: "Tree Editor" },
              { id: "table", label: "Table View" },
              { id: "text", label: "Code & Query" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setViewMode(m.id)}
                className={`px-2.5 py-1 rounded-md transition ${
                  viewMode === m.id ? "bg-white text-indigo-700 shadow-sm" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {statusNote && (
          <div className="bg-emerald-50 border-x border-emerald-200 text-emerald-800 px-4 py-2 text-xs font-semibold">
            ✓ {statusNote}
          </div>
        )}

        {showSchema && (
          <div className="border-x border-b bg-gray-50 p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">JSON Schema (Draft-07)</label>
              <textarea
                rows={5}
                value={schemaText}
                onChange={(e) => setSchemaText(e.target.value)}
                className="w-full p-2.5 font-mono text-xs border rounded-lg bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Validation Status</label>
              {schemaResult === null ? (
                <div className="p-3 bg-white border rounded-lg text-xs text-gray-500">Paste JSON input to run schema validation.</div>
              ) : schemaResult.valid ? (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm font-semibold text-emerald-800">
                  ✓ JSON matches schema cleanly (0 errors).
                </div>
              ) : (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 space-y-1 max-h-28 overflow-auto font-mono">
                  {schemaResult.errors.map((err, i) => (
                    <div key={i}>• {err}</div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {viewMode === "split" ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 border rounded-b-xl shadow-sm overflow-hidden bg-white h-[600px]">
            <div className="h-full border-b lg:border-b-0 lg:border-r relative flex flex-col">
              <div className="bg-gray-50 px-4 py-2 border-b text-xs font-semibold text-gray-500 uppercase tracking-wider flex justify-between">
                <span>Raw Input</span>
                {errorMsg && <span className="text-red-500 lowercase normal-case">Invalid JSON</span>}
              </div>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste your raw JSON string here..."
                className="flex-1 w-full p-4 font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500 bg-gray-50/50"
                spellCheck="false"
              />
              {errorMsg && (
                <div className="absolute bottom-0 left-0 right-0 bg-red-100/95 border-t border-red-200 text-red-800 px-4 py-3 text-sm font-mono flex items-start gap-2 backdrop-blur-sm z-10">
                  <span className="text-lg">✖</span>
                  <div>
                    <p className="font-bold">JSON Error:</p>
                    <p>{errorMsg}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="h-full bg-white relative flex flex-col">
              <div className="bg-gray-50 px-4 py-2 border-b text-xs font-semibold text-gray-500 uppercase tracking-wider flex justify-between items-center">
                <span>Result</span>
                {(output || input) && (
                  <button
                    onClick={copyToClipboard}
                    className="text-indigo-600 hover:text-indigo-800 hover:underline flex items-center gap-1 font-medium group"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                      ></path>
                    </svg>
                    {copyStatus}
                  </button>
                )}
              </div>
              <div className="flex-1 w-full p-4 overflow-auto">
                {output ? (
                  <pre className="font-mono text-sm text-gray-800 whitespace-pre-wrap">{output}</pre>
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-400 font-medium">
                    {errorMsg ? "Fix errors (or click Repair JSON) to see result" : "Output will appear here"}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="border rounded-b-xl shadow-sm overflow-hidden bg-white">
            <VanillaJsonEditorWrapper
              mode={viewMode}
              content={editorContent}
              onChange={(updated) => {
                if (typeof updated?.text === "string") {
                  setInput(updated.text);
                } else if (updated?.json !== undefined) {
                  const formatted = JSON.stringify(updated.json, null, 2);
                  setInput(formatted);
                  setOutput(formatted);
                }
              }}
            />
          </div>
        )}
      </div>
    </>
  );
}
