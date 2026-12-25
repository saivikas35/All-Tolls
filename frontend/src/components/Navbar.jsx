// frontend/src/components/Navbar.jsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, Sparkles, X } from "lucide-react";

/* Minimal crisp format icons for dropdowns */
const Icon = {
  jpg: (props = {}) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="2" y="3" width="20" height="18" rx="3" fill="#FFB300" />
      <circle cx="9" cy="10" r="2.5" fill="#fff" />
    </svg>
  ),
  word: (props = {}) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="3" fill="#2B6CB0" />
    </svg>
  ),
  ppt: (props = {}) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="3" fill="#E35D3D" />
    </svg>
  ),
  zip: (props = {}) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="3" fill="#64748B" />
    </svg>
  ),
  rar: (props = {}) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="3" fill="#8B5CF6" />
    </svg>
  ),
  settings: (props = {}) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="4" fill="#6366F1" />
    </svg>
  ),
};

export default function Navbar() {
  const pathname = usePathname();
  const [convertOpen, setConvertOpen] = useState(false);
  const [archiverOpen, setArchiverOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const convertRef = useRef(null);
  const convertPanelRef = useRef(null);
  const convertBufferRef = useRef(null);
  const convertTimer = useRef(null);

  const archiverRef = useRef(null);
  const archiverPanelRef = useRef(null);
  const archiverBufferRef = useRef(null);
  const archiverTimer = useRef(null);

  const CLOSE_DELAY = 150;

  function clearConvertTimer() {
    if (convertTimer.current) {
      clearTimeout(convertTimer.current);
      convertTimer.current = null;
    }
  }
  function clearArchiverTimer() {
    if (archiverTimer.current) {
      clearTimeout(archiverTimer.current);
      archiverTimer.current = null;
    }
  }

  // Close menus whenever route changes
  useEffect(() => {
    setConvertOpen(false);
    setArchiverOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onDocClick(e) {
      if (convertRef.current && !convertRef.current.contains(e.target)) {
        setConvertOpen(false);
        clearConvertTimer();
      }
      if (archiverRef.current && !archiverRef.current.contains(e.target)) {
        setArchiverOpen(false);
        clearArchiverTimer();
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  function openConvert() {
    clearConvertTimer();
    setConvertOpen(true);
    setArchiverOpen(false);
  }
  function scheduleCloseConvert() {
    clearConvertTimer();
    convertTimer.current = setTimeout(() => setConvertOpen(false), CLOSE_DELAY);
  }

  function openArchiver() {
    clearArchiverTimer();
    setArchiverOpen(true);
    setConvertOpen(false);
  }
  function scheduleCloseArchiver() {
    clearArchiverTimer();
    archiverTimer.current = setTimeout(() => setArchiverOpen(false), CLOSE_DELAY);
  }

  useEffect(() => {
    if (!convertOpen) return;
    const trigger = convertRef.current?.querySelector("button");
    const panel = convertPanelRef.current;
    const buffer = convertBufferRef.current;
    if (!trigger || !panel || !buffer) return;

    const tRect = trigger.getBoundingClientRect();
    const pRect = panel.getBoundingClientRect();
    const left = Math.min(tRect.left, pRect.left);
    const right = Math.max(tRect.right, pRect.right);
    const width = Math.max(24, right - left);
    const top = Math.min(tRect.bottom, pRect.top) - 6;
    const height = Math.max(24, Math.abs(pRect.top - tRect.bottom) + 12);

    Object.assign(buffer.style, {
      position: "fixed",
      left: `${left}px`,
      top: `${top}px`,
      width: `${width}px`,
      height: `${height}px`,
      pointerEvents: "auto",
      zIndex: 9999,
    });
  }, [convertOpen]);

  useEffect(() => {
    if (!archiverOpen) return;
    const trigger = archiverRef.current?.querySelector("button");
    const panel = archiverPanelRef.current;
    const buffer = archiverBufferRef.current;
    if (!trigger || !panel || !buffer) return;

    const tRect = trigger.getBoundingClientRect();
    const pRect = panel.getBoundingClientRect();
    const left = Math.min(tRect.left, pRect.left);
    const right = Math.max(tRect.right, pRect.right);
    const width = Math.max(24, right - left);
    const top = Math.min(tRect.bottom, pRect.top) - 6;
    const height = Math.max(24, Math.abs(pRect.top - tRect.bottom) + 12);

    Object.assign(buffer.style, {
      position: "fixed",
      left: `${left}px`,
      top: `${top}px`,
      width: `${width}px`,
      height: `${height}px`,
      pointerEvents: "auto",
      zIndex: 9999,
    });
  }, [archiverOpen]);

  useEffect(() => {
    if (!convertOpen && convertBufferRef.current) {
      convertBufferRef.current.style.pointerEvents = "none";
    }
  }, [convertOpen]);

  useEffect(() => {
    if (!archiverOpen && archiverBufferRef.current) {
      archiverBufferRef.current.style.pointerEvents = "none";
    }
  }, [archiverOpen]);

  const navLinkClass = (href, highlight = false) => {
    const active = pathname === href || (href !== "/" && pathname?.startsWith(href));
    if (active) {
      return "px-3 py-1.5 rounded-lg text-sm font-semibold bg-indigo-50 text-indigo-700 transition-all";
    }
    return `px-3 py-1.5 rounded-lg text-sm transition-all ${
      highlight
        ? "font-semibold text-indigo-600 hover:bg-indigo-50/80"
        : "font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100/80"
    }`;
  };

  return (
    <>
      <div
        ref={convertBufferRef}
        onMouseEnter={() => {
          clearConvertTimer();
          openConvert();
        }}
        onMouseLeave={() => scheduleCloseConvert()}
        style={{ pointerEvents: "none" }}
      />
      <div
        ref={archiverBufferRef}
        onMouseEnter={() => {
          clearArchiverTimer();
          openArchiver();
        }}
        onMouseLeave={() => scheduleCloseArchiver()}
        style={{ pointerEvents: "none" }}
      />

      <nav className="bg-white/85 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_1px_12px_rgba(15,23,42,0.03)] sticky top-0 z-40 transition-colors">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Brand + Desktop links */}
            <div className="flex items-center gap-3 lg:gap-4">
              <Link href="/" className="inline-flex items-center gap-2.5 group shrink-0">
                <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white grid place-items-center shadow-sm group-hover:scale-105 transition-transform duration-200">
                  <Sparkles className="w-4 h-4" />
                </span>
                <span className="text-xl font-extrabold tracking-tight text-slate-900">
                  AllTools
                </span>
              </Link>

              <div className="hidden lg:flex items-center gap-1 ml-2">
                {/* Convert dropdown */}
                <div
                  ref={convertRef}
                  className="relative"
                  onMouseEnter={() => {
                    clearConvertTimer();
                    openConvert();
                  }}
                  onMouseLeave={() => scheduleCloseConvert()}
                >
                  <button
                    type="button"
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-all focus:outline-none ${
                      convertOpen
                        ? "bg-slate-100 text-slate-900"
                        : "text-slate-700 hover:bg-slate-100/80 hover:text-slate-900"
                    }`}
                    onClick={() => {
                      clearConvertTimer();
                      setConvertOpen((v) => !v);
                    }}
                    aria-expanded={convertOpen}
                  >
                    <span>Convert</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${
                        convertOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <div
                    ref={convertPanelRef}
                    onMouseEnter={() => {
                      clearConvertTimer();
                      openConvert();
                    }}
                    onMouseLeave={() => scheduleCloseConvert()}
                    className={`absolute left-0 mt-2.5 w-[720px] bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-200/80 transform origin-top-left transition-all duration-200 ease-out ${
                      convertOpen
                        ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
                        : "opacity-0 -translate-y-2 scale-95 pointer-events-none"
                    }`}
                  >
                    <div className="p-5 grid grid-cols-2 gap-6">
                      <div>
                        <h4 className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-3">
                          Convert to PDF
                        </h4>
                        <ul className="space-y-1.5">
                          <li>
                            <Link
                              href="/convert/jpg-to-pdf"
                              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-indigo-50/70 hover:translate-x-0.5 transition-all"
                            >
                              <Icon.jpg className="w-6 h-6 shrink-0" />
                              <div>
                                <div className="font-semibold text-sm text-slate-900">JPG → PDF</div>
                                <div className="text-xs text-slate-500">Image to PDF</div>
                              </div>
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/convert/word-to-pdf"
                              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-indigo-50/70 hover:translate-x-0.5 transition-all"
                            >
                              <Icon.word className="w-6 h-6 shrink-0" />
                              <div>
                                <div className="font-semibold text-sm text-slate-900">DOCX → PDF</div>
                                <div className="text-xs text-slate-500">Word to PDF</div>
                              </div>
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/convert/ppt-to-pdf"
                              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-indigo-50/70 hover:translate-x-0.5 transition-all"
                            >
                              <Icon.ppt className="w-6 h-6 shrink-0" />
                              <div>
                                <div className="font-semibold text-sm text-slate-900">PPTX → PDF</div>
                                <div className="text-xs text-slate-500">PowerPoint to PDF</div>
                              </div>
                            </Link>
                          </li>
                        </ul>
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-3">
                          Convert from PDF
                        </h4>
                        <ul className="space-y-1.5">
                          <li>
                            <Link
                              href="/convert/pdf-to-jpg"
                              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-indigo-50/70 hover:translate-x-0.5 transition-all"
                            >
                              <Icon.jpg className="w-6 h-6 shrink-0" />
                              <div>
                                <div className="font-semibold text-sm text-slate-900">PDF → JPG</div>
                                <div className="text-xs text-slate-500">Extract images</div>
                              </div>
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/convert/pdf-to-word"
                              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-indigo-50/70 hover:translate-x-0.5 transition-all"
                            >
                              <Icon.word className="w-6 h-6 shrink-0" />
                              <div>
                                <div className="font-semibold text-sm text-slate-900">PDF → DOCX</div>
                                <div className="text-xs text-slate-500">PDF to Word</div>
                              </div>
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/convert/pdf-to-png"
                              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-indigo-50/70 hover:translate-x-0.5 transition-all"
                            >
                              <Icon.ppt className="w-6 h-6 shrink-0" />
                              <div>
                                <div className="font-semibold text-sm text-slate-900">PDF → PNG</div>
                                <div className="text-xs text-slate-500">Render PDF to PNG</div>
                              </div>
                            </Link>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>

                <Link href="/convert/pdf-editor" className={navLinkClass("/convert/pdf-editor", true)}>
                  PDF Editor
                </Link>
                <Link href="/convert/pdf-merge" className={navLinkClass("/convert/pdf-merge")}>
                  Merge
                </Link>
                <Link href="/resume" className={navLinkClass("/resume")}>
                  Resume Builder
                </Link>
                <Link href="/ats-score" className={navLinkClass("/ats-score")}>
                  ATS Score
                </Link>
                <Link href="/feedback" className={navLinkClass("/feedback", true)}>
                  Feedback
                </Link>

                {/* Archiver dropdown */}
                <div
                  ref={archiverRef}
                  className="relative"
                  onMouseEnter={() => {
                    clearArchiverTimer();
                    openArchiver();
                  }}
                  onMouseLeave={() => scheduleCloseArchiver()}
                >
                  <button
                    type="button"
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-all focus:outline-none ${
                      archiverOpen
                        ? "bg-slate-100 text-slate-900"
                        : "text-slate-700 hover:bg-slate-100/80 hover:text-slate-900"
                    }`}
                    onClick={() => {
                      clearArchiverTimer();
                      setArchiverOpen((v) => !v);
                    }}
                    aria-expanded={archiverOpen}
                  >
                    <span>Archiver</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${
                        archiverOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <div
                    ref={archiverPanelRef}
                    onMouseEnter={() => {
                      clearArchiverTimer();
                      openArchiver();
                    }}
                    onMouseLeave={() => scheduleCloseArchiver()}
                    className={`absolute left-0 mt-2.5 w-64 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-200/80 transform origin-top transition-all duration-200 ease-out ${
                      archiverOpen
                        ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
                        : "opacity-0 -translate-y-2 scale-95 pointer-events-none"
                    }`}
                  >
                    <ul className="p-2.5 space-y-1 text-sm">
                      <li>
                        <Link
                          href="/convert/zip-create"
                          className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-indigo-50/70 transition-colors"
                        >
                          <Icon.zip className="w-5 h-5 shrink-0" />
                          <span className="font-medium text-slate-800">Create Encrypted ZIP</span>
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/convert/archive-viewer"
                          className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-indigo-50/70 transition-colors"
                        >
                          <Icon.zip className="w-5 h-5 shrink-0" />
                          <span className="font-medium text-slate-800">Archive Viewer</span>
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/convert/archive-converter"
                          className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-indigo-50/70 transition-colors"
                        >
                          <Icon.rar className="w-5 h-5 shrink-0" />
                          <span className="font-medium text-slate-800">7Z / TAR / ZIP Converter</span>
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/convert/zip-to-rar"
                          className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-indigo-50/70 transition-colors"
                        >
                          <Icon.zip className="w-5 h-5 shrink-0" />
                          <span className="font-medium text-slate-800">ZIP → RAR</span>
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/convert/rar-to-zip"
                          className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-indigo-50/70 transition-colors"
                        >
                          <Icon.rar className="w-5 h-5 shrink-0" />
                          <span className="font-medium text-slate-800">RAR → ZIP</span>
                        </Link>
                      </li>
                      <li className="pt-1 border-t border-slate-100">
                        <Link
                          href="/all-tools"
                          className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-indigo-50/70 transition-colors"
                        >
                          <Icon.settings className="w-5 h-5 shrink-0" />
                          <span className="font-semibold text-indigo-700">All Categories</span>
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: quick directory actions + mobile toggle */}
            <div className="flex items-center gap-2.5">
              <Link
                href="/convert"
                className="hidden sm:inline-flex px-3.5 py-1.5 text-sm font-medium border border-slate-200 bg-white text-slate-700 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-all"
              >
                Convert
              </Link>
              <Link
                href="/all-tools"
                className="px-4 py-1.5 text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-lg shadow-sm hover:shadow-md hover:brightness-105 active:scale-[0.98] transition-all whitespace-nowrap"
              >
                All Tools
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Animated Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200/80 bg-white/95 backdrop-blur-xl px-4 py-4 space-y-2 animate-fade-in">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <Link href="/category/pdf-tools" className="px-3 py-2 rounded-lg bg-slate-50 font-medium text-slate-800 hover:bg-indigo-50">
                PDF Tools
              </Link>
              <Link href="/category/developer-tools" className="px-3 py-2 rounded-lg bg-slate-50 font-medium text-slate-800 hover:bg-indigo-50">
                Developer Tools
              </Link>
              <Link href="/category/image-tools" className="px-3 py-2 rounded-lg bg-slate-50 font-medium text-slate-800 hover:bg-indigo-50">
                Image Tools
              </Link>
              <Link href="/category/calculators" className="px-3 py-2 rounded-lg bg-slate-50 font-medium text-slate-800 hover:bg-indigo-50">
                Calculators
              </Link>
              <Link href="/convert/pdf-editor" className="px-3 py-2 rounded-lg bg-indigo-50 font-semibold text-indigo-700">
                PDF Editor
              </Link>
              <Link href="/convert/pdf-merge" className="px-3 py-2 rounded-lg bg-slate-50 font-medium text-slate-800">
                Merge PDF
              </Link>
              <Link href="/resume" className="px-3 py-2 rounded-lg bg-slate-50 font-medium text-slate-800">
                Resume Builder
              </Link>
              <Link href="/ats-score" className="px-3 py-2 rounded-lg bg-slate-50 font-medium text-slate-800">
                ATS Score
              </Link>
              <Link href="/convert/archives" className="px-3 py-2 rounded-lg bg-slate-50 font-medium text-slate-800">
                Archiver
              </Link>
              <Link href="/feedback" className="px-3 py-2 rounded-lg bg-slate-50 font-medium text-indigo-600">
                Feedback
              </Link>
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
