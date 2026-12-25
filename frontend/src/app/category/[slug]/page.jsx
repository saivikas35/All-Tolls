// frontend/src/app/category/[slug]/page.jsx
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import tools from "@/lib/tools";
import {
  CATEGORY_HUBS,
  getCategoryHub,
  getToolsForCategoryHub,
} from "@/lib/categories";
import ToolGrid from "@/components/ToolGrid";

export function generateStaticParams() {
  return CATEGORY_HUBS.map((hub) => ({ slug: hub.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const hub = getCategoryHub(slug);
  if (!hub) {
    return { title: "Category Not Found — AllTools" };
  }
  const hubTools = getToolsForCategoryHub(slug, tools);
  return {
    title: `${hub.title} (${hubTools.length} Tools) — AllTools`,
    description: hub.description,
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const hub = getCategoryHub(slug);

  if (!hub) {
    notFound();
  }

  const hubTools = getToolsForCategoryHub(slug, tools);
  const subCategoryCounts = hub.subCategories.map((sub) => ({
    name: sub,
    count: hubTools.filter((t) => t.category === sub).length,
  }));

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5 animate-fade-in">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 hover:underline font-semibold group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              All Categories
            </Link>
            <span>/</span>
            <span className="text-slate-800 font-semibold">{hub.title}</span>
          </div>

          <Link
            href="/all-tools"
            className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
          >
            All Categories Directory
          </Link>
        </div>

        {/* Category Header */}
        <div className="relative overflow-hidden bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-7 mb-6 animate-fade-in-up">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-500"
          />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
                  {hub.title}
                </h1>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${hub.badgeClass}`}
                >
                  {hubTools.length} {hubTools.length === 1 ? "tool" : "tools"}
                </span>
              </div>
              <p className="text-slate-600 mt-2 max-w-3xl leading-relaxed">
                {hub.description}
              </p>
            </div>
          </div>

          {subCategoryCounts.length > 1 && (
            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
              {subCategoryCounts.map((sub) => (
                <span
                  key={sub.name}
                  className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium"
                >
                  {sub.name} ({sub.count})
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Interactive filtered ToolGrid for this category */}
        <ToolGrid initialTools={hubTools} />

        {/* Other Categories Navigation */}
        <div className="mt-10 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-3">
            Explore Other Categories
          </h2>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_HUBS.filter((other) => other.slug !== hub.slug).map((other) => (
              <Link
                key={other.slug}
                href={`/category/${other.slug}`}
                className="px-3.5 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-slate-50/80 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 hover:-translate-y-0.5 transition-all"
              >
                {other.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
