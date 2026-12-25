"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy, Download, RotateCcw } from "lucide-react";
import { getCategoryHubForSubCategory } from "@/lib/categories";

/**
 * Shared layout shell matching AllTools' light indigo theme.
 * Used across Phase 1-8 tool pages for visual and responsive consistency.
 */
export default function ToolWorkspace({
  title,
  description,
  category,
  relatedTools = [],
  headerActions = null,
  error = "",
  children,
}) {
  const hub = category ? getCategoryHubForSubCategory(category) : null;
  const backHref = hub ? `/category/${hub.slug}` : "/all-tools";
  const backLabel = hub ? `Back to ${hub.title}` : "Back to all tools";

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto animate-fade-in-up">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-indigo-600 transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            {backLabel}
          </Link>

          {category &&
            (hub ? (
              <Link
                href={`/category/${hub.slug}`}
                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 hover:bg-indigo-100/80 transition-colors"
              >
                {category}
              </Link>
            ) : (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                {category}
              </span>
            ))}
        </div>

        <header className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {title}
            </h1>
            {description && (
              <p className="text-slate-600 mt-1.5 text-sm sm:text-base max-w-3xl leading-relaxed">
                {description}
              </p>
            )}
          </div>
          {headerActions && <div className="flex flex-wrap gap-2">{headerActions}</div>}
        </header>

        {relatedTools.length > 0 && (
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 mr-1">
              Related:
            </span>
            {relatedTools.map((rt) => (
              <Link
                key={rt.href}
                href={rt.href}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all active:scale-95 ${
                  rt.active
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                    : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600"
                }`}
              >
                {rt.label}
              </Link>
            ))}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 font-medium animate-scale-in"
          >
            {error}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.04)] p-5 sm:p-7">
          {children}
        </div>
      </div>
    </div>
  );
}

export function CopyButton({ text, label = "Copy", disabled = false }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!text || disabled) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for restricted clipboard contexts
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      } finally {
        ta.remove();
      }
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={!text || disabled}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium border border-gray-200 bg-white text-gray-700 hover:border-indigo-300 hover:text-indigo-600 disabled:opacity-45 disabled:cursor-not-allowed transition"
    >
      {copied ? (
        <>
          <Check className="w-4 h-4 text-green-600" />
          <span className="text-green-600">Copied</span>
        </>
      ) : (
        <>
          <Copy className="w-4 h-4" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

export function DownloadButton({
  content,
  text,
  filename = "output.txt",
  mimeType = "text/plain;charset=utf-8",
  label = "Download",
  disabled = false,
}) {
  const payload = content ?? text;
  function handleDownload() {
    if (!payload || disabled) return;
    const blob = payload instanceof Blob ? payload : new Blob([payload], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={!payload || disabled}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-green-600 text-white hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition shadow-sm"
    >
      <Download className="w-4 h-4" />
      <span>{label}</span>
    </button>
  );
}

export function ClearButton({ onClick, disabled = false, label = "Clear" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-45 disabled:cursor-not-allowed transition"
    >
      <RotateCcw className="w-4 h-4" />
      <span>{label}</span>
    </button>
  );
}

export function StatCard({ label, value, sub = null, highlight = false }) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        highlight
          ? "bg-indigo-50/70 border-indigo-200"
          : "bg-gray-50/80 border-gray-200"
      }`}
    >
      <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">
        {label}
      </div>
      <div
        className={`mt-1 text-2xl font-bold ${
          highlight ? "text-indigo-700" : "text-gray-900"
        }`}
      >
        {value}
      </div>
      {sub && <div className="mt-1 text-xs text-gray-500">{sub}</div>}
    </div>
  );
}
