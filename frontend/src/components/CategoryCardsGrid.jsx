// frontend/src/components/CategoryCardsGrid.jsx
"use client";

import Link from "next/link";
import {
  Archive,
  ArrowRight,
  Binary,
  Briefcase,
  Calculator,
  Clock,
  Code2,
  FileText,
  Globe,
  Image as ImageIcon,
  Scale,
  Search,
  ShieldCheck,
  Table,
  Type,
  Wrench,
} from "lucide-react";
import { getCategorySummaries } from "@/lib/categories";

const ICON_MAP = {
  FileText,
  Image: ImageIcon,
  Code2,
  Type,
  Calculator,
  Table,
  Search,
  Binary,
  Scale,
  Globe,
  Clock,
  ShieldCheck,
  Wrench,
  Archive,
  Briefcase,
};

export default function CategoryCardsGrid({ tools = [] }) {
  const categories = getCategorySummaries(tools);

  return (
    <div className="stagger-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {categories.map((cat) => {
        const Icon = ICON_MAP[cat.iconName] || Wrench;
        const previewItems =
          cat.subCategories.length > 1
            ? cat.subCategories.map((sub) => `${sub} (${cat.subCounts[sub] || 0})`)
            : cat.tools.slice(0, 3).map((t) => t.title);
        const remainingCount =
          cat.subCategories.length > 1
            ? 0
            : Math.max(0, cat.count - previewItems.length);

        return (
          <Link
            key={cat.slug}
            href={`/category/${cat.slug}`}
            className="toolcard-hover group relative overflow-hidden flex flex-col justify-between bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm"
          >
            {/* Top accent hairline revealed cleanly on hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            />

            <div>
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`w-11 h-11 rounded-xl ${cat.accentBg} ${cat.accentText} flex items-center justify-center shrink-0 ring-1 ring-inset ring-black/5 group-hover:scale-110 transition-transform duration-300`}
                >
                  <Icon className="w-5 h-5" strokeWidth={2} />
                </div>

                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${cat.badgeClass}`}
                >
                  {cat.count} {cat.count === 1 ? "tool" : "tools"}
                </span>
              </div>

              <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                {cat.title}
              </h3>

              <p className="mt-1.5 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                {cat.description}
              </p>

              {previewItems.length > 0 && (
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {previewItems.map((label) => (
                    <span
                      key={label}
                      className="text-[11.5px] font-medium px-2 py-0.5 rounded-md bg-slate-100/90 text-slate-700 group-hover:bg-slate-100 transition-colors"
                    >
                      {label}
                    </span>
                  ))}
                  {remainingCount > 0 && (
                    <span className="text-[11.5px] px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-semibold">
                      +{remainingCount} more
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-indigo-600">
              <span>Explore {cat.title}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
            </div>
          </Link>
        );
      })}
    </div>
  );
}
