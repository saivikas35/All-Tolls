// frontend/src/components/ToolGrid.jsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import ToolCard from "./ToolCard";

const CATEGORY_ORDER = [
  "Edit PDF",
  "Organize PDF",
  "Optimize PDF",
  "Convert to PDF",
  "Convert from PDF",
  "Convert Images",
  "Optimize Images",
  "Archive",
  "Developer Tools",
  "Security & Cryptography",
  "Text Tools",
  "Encoding & Decoding",
  "Calculators",
  "Unit Converters",
  "CSV & Data Tools",
  "Time & Date Tools",
  "SEO Tools",
  "Networking Tools",
  "Web Utilities",
  "Career Tools",
];

function orderCategories(list) {
  const rank = (c) => {
    const idx = CATEGORY_ORDER.indexOf(c);
    return idx === -1 ? CATEGORY_ORDER.length : idx;
  };
  return [...list].sort((a, b) => rank(a) - rank(b));
}

export default function ToolGrid({ initialTools = [] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const t of initialTools) {
      if (t.category) counts[t.category] = (counts[t.category] || 0) + 1;
    }
    return counts;
  }, [initialTools]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(initialTools.map((t) => t.category))).filter(Boolean);
    return ["All", ...orderCategories(unique)];
  }, [initialTools]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const qParam = new URLSearchParams(window.location.search).get("q");
      if (qParam) setQuery(qParam);
      const cParam = new URLSearchParams(window.location.search).get("category");
      if (cParam && categories.includes(cParam)) setCategory(cParam);
    }
  }, [categories]);

  const filtered = useMemo(() => {
    const q = (query || "").trim().toLowerCase();
    return initialTools.filter((t) => {
      if (category !== "All" && t.category !== category) return false;
      if (!q) return true;
      const inTitle = t.title.toLowerCase().includes(q);
      const inKeywords = (t.keywords || []).some((k) => k.toLowerCase().includes(q));
      const inCategory = t.category && t.category.toLowerCase().includes(q);
      return inTitle || inKeywords || inCategory;
    });
  }, [initialTools, query, category]);

  const groupedSections = useMemo(() => {
    const buckets = new Map();
    for (const t of filtered) {
      const cat = t.category || "Other";
      if (!buckets.has(cat)) buckets.set(cat, []);
      buckets.get(cat).push(t);
    }
    return orderCategories(Array.from(buckets.keys())).map((cat) => ({
      category: cat,
      items: buckets.get(cat),
    }));
  }, [filtered]);

  return (
    <div>
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-sm mb-6 flex flex-col gap-4 animate-fade-in-up">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-sm text-slate-600">
            Showing <span className="font-bold text-slate-900">{filtered.length}</span> of{" "}
            {initialTools.length} tools
            {groupedSections.length > 0 && (
              <span className="text-slate-400">
                {" "}
                · {groupedSections.length} categor
                {groupedSections.length === 1 ? "y" : "ies"}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tools by name or keyword..."
                className="pl-9 pr-8 py-2 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white w-full text-sm focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 outline-none transition-all"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear filter"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {(query || category !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                }}
                className="text-xs font-semibold text-indigo-600 hover:underline whitespace-nowrap px-2"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const count = cat === "All" ? initialTools.length : categoryCounts[cat] || 0;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all active:scale-95 inline-flex items-center gap-1.5 ${
                  category === cat
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`text-[11px] font-semibold px-1.5 py-0.2 rounded-full ${
                    category === cat ? "bg-white/20 text-white" : "bg-white text-slate-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {groupedSections.length === 0 ? (
        <div className="text-center text-slate-500 py-14 bg-white rounded-2xl border border-slate-200/80 shadow-sm animate-fade-in">
          No tools match your search.
        </div>
      ) : (
        <div className="space-y-9">
          {groupedSections.map((group) => (
            <section key={group.category} aria-label={group.category} className="animate-fade-in">
              <div className="flex items-center justify-between gap-3 mb-4 pb-2 border-b border-slate-200/80">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    {group.category}
                  </h2>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                    {group.items.length}{" "}
                    {group.items.length === 1 ? "tool" : "tools"}
                  </span>
                </div>
                {category === "All" ? (
                  <button
                    type="button"
                    onClick={() => setCategory(group.category)}
                    className="text-xs font-semibold text-indigo-600 hover:underline whitespace-nowrap"
                  >
                    Filter category →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCategory("All")}
                    className="text-xs font-semibold text-slate-500 hover:text-indigo-600 hover:underline whitespace-nowrap"
                  >
                    ← View all categories
                  </button>
                )}
              </div>

              <div className="stagger-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {group.items.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
