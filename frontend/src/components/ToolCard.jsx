// frontend/src/components/ToolCard.jsx
"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ToolIcon from "@/components/ToolIcon";

export default function ToolCard({ tool }) {
  const href = tool.path || `/tools/${tool.id}`;

  return (
    <Link
      href={href}
      role="article"
      aria-label={tool.title}
      className="tool-card toolcard-hover group relative overflow-hidden flex flex-col justify-between h-full min-h-[154px] rounded-2xl p-5 bg-white border border-slate-200/80 shadow-sm cursor-pointer"
    >
      {/* Subtle indigo-violet hover accent line */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />

      <div className="flex gap-3.5 items-start">
        <div
          className="tool-badge w-12 h-12 rounded-xl grid place-items-center shrink-0 ring-1 ring-inset ring-black/5 transition-transform duration-300 group-hover:scale-110"
          aria-hidden
          style={{
            background: tool.badgeColor || "rgba(79, 70, 229, 0.08)",
          }}
        >
          <ToolIcon tool={tool} size={24} className="text-indigo-600" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="font-bold text-[15px] leading-snug text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2">
            {tool.title}
          </div>
          <div className="text-xs font-medium text-slate-500 mt-1 truncate">
            {tool.category}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="text-xs text-slate-500 truncate">
          {(tool.keywords || []).slice(0, 3).join(", ")}
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 whitespace-nowrap shrink-0 group-hover:translate-x-0.5 transition-transform duration-200">
          <span>Open</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </Link>
  );
}
