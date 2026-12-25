// frontend/src/app/page.jsx
import SearchHero from "@/components/SearchHero";
import CategoryCardsGrid from "@/components/CategoryCardsGrid";
import { CATEGORY_HUBS } from "@/lib/categories";
import tools from "@/lib/tools";
import Link from "next/link";
import { ArrowRight, Layers, ShieldCheck, Zap, Sparkles } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* HERO WITH AMBIENT RADIAL GLOW */}
      <section className="hero-ambient-bg relative z-30 pt-8 pb-14 border-b border-slate-200/70">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-indigo-200/35 blur-3xl animate-float-slow" />
          <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-violet-200/30 blur-3xl animate-float-slow" />
        </div>

        <div className="max-w-7xl mx-auto px-4 relative z-20">
          <div className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.08)] p-5 sm:p-8 lg:p-10">
            <SearchHero />
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="max-w-6xl mx-auto px-4 -mt-7 relative z-20">
        <div className="stagger-grid grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="toolcard-hover bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 grid place-items-center shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Fast &amp; Accurate</h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                High-speed client &amp; server processing that preserves document formatting and image clarity.
              </p>
            </div>
          </div>

          <div className="toolcard-hover bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 grid place-items-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Private &amp; Secure</h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Local browser execution wherever possible, and temporary uploads cleaned up after conversion.
              </p>
            </div>
          </div>

          <div className="toolcard-hover bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 grid place-items-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Organized by Category</h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Every utility grouped into focused workspaces — batch PDFs, code, math, converters, and more.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* TOOL CATEGORIES */}
      <section id="categories" className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7 animate-fade-in-up">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Browse Tools by Category
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Select a category to open all {tools.length} tools neatly organized on dedicated pages.
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              {CATEGORY_HUBS.length} Categories · {tools.length} Tools
            </span>
            <Link
              href="/all-tools"
              className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700 hover:underline group"
            >
              <span>All Tools Directory</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        <CategoryCardsGrid tools={tools} />
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 pb-14">
        <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 text-white rounded-3xl p-8 sm:p-10 shadow-xl flex flex-col md:flex-row items-center gap-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-12 w-72 h-72 rounded-full bg-white/10 blur-2xl"
          />

          <div className="flex-1 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold text-indigo-50 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Always Free · No Account Needed</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Explore {tools.length}+ built-in utilities in seconds
            </h3>
            <p className="mt-2 text-indigo-100 max-w-2xl">
              Text, encoding, cryptography, calculators, unit converters, PDF editing, image optimization, CSV, time, SEO, and networking diagnostics.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/all-tools"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-indigo-700 rounded-xl font-semibold shadow-sm hover:bg-indigo-50 hover:-translate-y-0.5 transition-all"
              >
                <span>Browse All Tools</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/resume-builder"
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-white/30 bg-white/10 hover:bg-white/20 rounded-xl font-medium text-white transition-all"
              >
                <span>Resume Builder</span>
              </Link>
            </div>
          </div>

          <div className="w-full md:w-56 h-36 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl flex flex-col items-center justify-center p-4 shrink-0 relative z-10 animate-float-slow">
            <div className="flex items-center gap-2 text-white mb-2">
              <span className="w-9 h-9 rounded-lg bg-white/15 grid place-items-center">
                <Zap className="w-4 h-4" />
              </span>
              <span className="w-9 h-9 rounded-lg bg-white/20 grid place-items-center">
                <Layers className="w-4 h-4" />
              </span>
              <span className="w-9 h-9 rounded-lg bg-white/15 grid place-items-center">
                <ShieldCheck className="w-4 h-4" />
              </span>
            </div>
            <div className="text-sm font-bold text-white">Batch Ready</div>
            <div className="text-xs text-indigo-100 mt-0.5">Instant Browser &amp; Cloud Tools</div>
          </div>
        </div>
      </section>
    </div>
  );
}
