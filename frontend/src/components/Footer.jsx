// frontend/src/components/Footer.jsx
import Link from "next/link";
import { Sparkles } from "lucide-react";

const POPULAR_CATEGORIES = [
  { label: "PDF Tools", href: "/category/pdf-tools" },
  { label: "Image Tools", href: "/category/image-tools" },
  { label: "Developer Tools", href: "/category/developer-tools" },
  { label: "Text Tools", href: "/category/text-tools" },
  { label: "Calculators", href: "/category/calculators" },
  { label: "Unit Converters", href: "/category/unit-converters" },
];

const MORE_CATEGORIES = [
  { label: "CSV & Data Tools", href: "/category/csv-data-tools" },
  { label: "SEO Tools", href: "/category/seo-tools" },
  { label: "Encoding & Decoding", href: "/category/encoding-decoding" },
  { label: "Networking Tools", href: "/category/networking-tools" },
  { label: "Time & Date Tools", href: "/category/time-date-tools" },
  { label: "Security & Crypto", href: "/category/security-cryptography" },
];

const PLATFORM_LINKS = [
  { label: "All Categories", href: "/all-tools" },
  { label: "PDF Editor", href: "/convert/pdf-editor" },
  { label: "Merge PDF", href: "/convert/pdf-merge" },
  { label: "File Converters", href: "/convert" },
  { label: "Resume Builder", href: "/resume" },
  { label: "ATS Score Checker", href: "/ats-score" },
  { label: "Send Feedback", href: "/feedback" },
];

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200/80 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Brand column */}
          <div className="md:col-span-4 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white grid place-items-center shadow-sm group-hover:scale-105 transition-transform">
                <Sparkles className="w-4 h-4" />
              </span>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                AllTools
              </span>
            </Link>
            <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
              A fast, private digital utility suite built for students, engineers,
              and everyday productivity — no registration required.
            </p>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
              265+ Utilities · 15 Categories
            </div>
          </div>

          {/* Popular Categories */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Popular Categories
            </h3>
            <ul className="space-y-2 text-sm">
              {POPULAR_CATEGORIES.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-600 hover:text-indigo-600 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* More Categories */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Engineering & Web
            </h3>
            <ul className="space-y-2 text-sm">
              {MORE_CATEGORIES.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-600 hover:text-indigo-600 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Platform
            </h3>
            <ul className="space-y-2 text-sm">
              {PLATFORM_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-600 hover:text-indigo-600 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} AllTools — Built for students &amp; engineers.
          </div>
          <div className="flex items-center gap-4">
            <Link href="/all-tools" className="hover:text-indigo-600 transition-colors">
              Directory
            </Link>
            <Link href="/convert" className="hover:text-indigo-600 transition-colors">
              Converters
            </Link>
            <Link href="/feedback" className="hover:text-indigo-600 transition-colors">
              Feedback
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
