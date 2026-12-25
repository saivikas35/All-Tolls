// frontend/src/components/AllToolsDirectory.jsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import CategoryCardsGrid from "@/components/CategoryCardsGrid";
import ToolCard from "@/components/ToolCard";
import { CATEGORY_HUBS } from "@/lib/categories";

export default function AllToolsDirectory({ initialTools = [] }) {
  const [query, setQuery] = useState("");
  const [subCategory, setSubCategory] = useState("All");
  const [viewMode, setViewMode] = useState("categories"); // "categories" | "all"

  const subCategories = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const t of initialTools) {
      if (t.category && !seen.has(t.category)) {
        seen.add(t.category);
        list.push(t.category);
      }
    }
    return ["All", ...list];
  }, [initialTools]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const qParam = params.get("q");
      const cParam = params.get("category");
      const viewParam = params.get("view");
      if (qParam) setQuery(qParam);
      if (cParam && subCategories.includes(cParam)) setSubCategory(cParam);
      if (viewParam === "all") setViewMode("all");
    }
  }, [subCategories]);

  const hasActiveFilter = query.trim().length > 0 || subCategory !== "All";
  const showToolsGrid = hasActiveFilter || viewMode === "all";

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialTools.filter((tool) => {
      if (subCategory !== "All" && tool.category !== subCategory) return false;
      if (!q) return true;
      const haystack = `${tool.title || ""} ${tool.description || ""} ${
        tool.category || ""
      } ${(tool.keywords || []).join(" ")}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [initialTools, query, subCategory]);

  const groupedSections = useMemo(() => {
    const groups = new Map();
    for (const tool of filteredTools) {
      const key = tool.category || "Other Tools";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(tool);
    }
    return Array.from(groups.entries());
  }, [filteredTools]);

  return (
    <div className="space-y-6">
      {/* Unified Search & View Mode Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-5 space-y-4 animate-fade-in-up">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search all ${initialTools.length} tools (e.g. pdf, json, diff, unit, dns)...`}
              className="w-full rounded-xl border border-slate-200 pl-10 pr-16 py-2.5 text-sm bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
              aria-label="Search tools"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="inline-flex items-center gap-1 absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-slate-800 px-1.5 py-0.5 rounded bg-slate-100"
              >
                <X className="w-3 h-3" />
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setViewMode("categories");
                setQuery("");
                setSubCategory("All");
              }}
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all active:scale-95 ${
                !showToolsGrid
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Categories ({CATEGORY_HUBS.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode("all")}
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all active:scale-95 ${
                viewMode === "all" && !hasActiveFilter
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              All Tools ({initialTools.length})
            </button>
          </div>
        </div>

        {/* Quick Category Hub Pills */}
        {!showToolsGrid ? (
          <div className="flex flex-wrap gap-2 pt-1">
            {CATEGORY_HUBS.map((hub) => (
              <Link
                key={hub.slug}
                href={`/category/${hub.slug}`}
                className="px-3 py-1 rounded-full text-xs font-medium border border-slate-200 bg-slate-50/80 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 hover:-translate-y-0.5 transition-all"
              >
                {hub.title}
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-between flex-wrap gap-2 pt-1 text-xs text-slate-500">
            <span>
              Showing <strong className="text-slate-900">{filteredTools.length}</strong>{" "}
              {filteredTools.length === 1 ? "tool" : "tools"}
              {subCategory !== "All" ? ` in ${subCategory}` : ""}
            </span>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSubCategory("All");
                  setViewMode("categories");
                }}
                className="text-indigo-600 hover:underline font-semibold"
              >
                Reset &amp; show categories
              </button>
            )}
          </div>
        )}
      </div>

      {/* Default clean view: 15 Category Hub Cards */}
      {!showToolsGrid && <CategoryCardsGrid tools={initialTools} />}

      {/* Filtered / Expanded view: Matching Tool Cards grouped cleanly */}
      {showToolsGrid && (
        <div className="space-y-8 animate-fade-in">
          {filteredTools.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-sm">
              <p className="text-slate-700 font-semibold">
                No tools matched &ldquo;{query}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSubCategory("All");
                }}
                className="mt-3 text-sm text-indigo-600 hover:underline font-semibold"
              >
                Return to categories
              </button>
            </div>
          ) : (
            groupedSections.map(([sectionName, sectionTools]) => (
              <section key={sectionName}>
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200/80">
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-lg font-bold text-slate-900">{sectionName}</h2>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {sectionTools.length}
                    </span>
                  </div>
                </div>
                <div className="stagger-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {sectionTools.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} />
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      )}
    </div>
  );
}
