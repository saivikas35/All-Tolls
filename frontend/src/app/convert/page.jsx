// frontend/src/app/convert/page.jsx
import Link from "next/link";
import { Archive, ArrowRight, FilePlus2, FileText, Image as ImageIcon } from "lucide-react";

const tools = [
  {
    id: "pdf",
    title: "Merge PDF",
    href: "/convert/pdf-merge",
    desc: "Combine, split, rotate, watermark, compress, and inspect PDFs.",
    icon: FilePlus2,
    accent: "bg-red-50 text-red-600",
  },
  {
    id: "archives",
    title: "Archive Tools",
    href: "/convert/archives",
    desc: "ZIP ↔ RAR, inspect contents, extract, pack and convert archives.",
    icon: Archive,
    accent: "bg-slate-100 text-slate-700",
  },
  {
    id: "word",
    title: "Word to PDF",
    href: "/convert/word-to-pdf",
    desc: "Convert DOCX and DOC documents cleanly into PDF.",
    icon: FileText,
    accent: "bg-blue-50 text-blue-600",
  },
  {
    id: "images",
    title: "Image Resizer & Editor",
    href: "/convert/image-resizer",
    desc: "Resize, crop, rotate, convert, and inspect images quickly.",
    icon: ImageIcon,
    accent: "bg-amber-50 text-amber-600",
  },
];

export default function ConvertIndex() {
  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-5xl mx-auto px-4 animate-fade-in-up">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-2">
          Convert
        </h1>
        <p className="text-slate-600 mb-8 max-w-2xl">
          Select a conversion tool to open a focused workspace with clean options and instant downloads.
        </p>

        <div className="stagger-grid grid grid-cols-1 sm:grid-cols-2 gap-6">
          {tools.map((t) => {
            const Icon = t.icon;
            return (
              <Link
                key={t.id}
                href={t.href}
                className="toolcard-hover group relative overflow-hidden block p-6 bg-white rounded-2xl border border-slate-200/80 shadow-sm"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-indigo-500 to-violet-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                />
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-11 h-11 rounded-xl ${t.accent} grid place-items-center shrink-0 group-hover:scale-110 transition-transform duration-300`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                      {t.title}
                    </h2>
                  </div>
                  <ArrowRight className="w-4 h-4 text-indigo-500 group-hover:translate-x-1 transition-transform mt-1" />
                </div>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">{t.desc}</p>
                <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-semibold text-indigo-600 inline-flex items-center gap-1">
                  <span>Open tool</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
