// frontend/src/components/SearchHero.jsx
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import tools from "@/lib/tools";
import ToolIcon from "@/components/ToolIcon";

const QUICK_SEARCHES = [
  { label: "PDF to Word", href: "/convert/pdf-to-word" },
  { label: "JSON Formatter", href: "/tools/json-formatter" },
  { label: "Compress PDF", href: "/convert/pdf-compress" },
  { label: "Diff Checker", href: "/tools/text-diff-checker" },
  { label: "Password Generator", href: "/tools/password-generator" },
];

function scoreQuery(tool, q) {
  if (!q) return 0;
  const s = q.trim().toLowerCase();
  let sc = 0;
  const title = (tool.title || "").toLowerCase();
  if (title === s) sc += 100;
  if (title.startsWith(s)) sc += 50;
  if (title.includes(s)) sc += 20;
  for (const kw of tool.keywords || []) {
    const k = kw.toLowerCase();
    if (k === s) sc += 60;
    else if (k.includes(s)) sc += 15;
  }
  if (tool.category && tool.category.toLowerCase().includes(s)) sc += 8;
  return sc;
}

export default function SearchHero({ initialQuery = "" }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [focused, setFocused] = useState(false);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(-1);
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const suggestionsRef = useRef(null);

  const openRef = useRef(open);
  const suggestionsLenRef = useRef(0);
  const selectedRef = useRef(selected);

  const suggestions = useMemo(() => {
    const q = (query || "").trim();
    if (!q) return [];
    const scored = tools.map((t) => ({ t, s: scoreQuery(t, q) }));
    return scored
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 8)
      .map((x) => x.t);
  }, [query]);

  useEffect(() => {
    openRef.current = open;
  }, [open]);
  useEffect(() => {
    suggestionsLenRef.current = suggestions.length;
  }, [suggestions.length]);
  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);

  useEffect(() => {
    function onDocClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setSelected(-1);
      }
    }

    function onKey(e) {
      const suggestionsCount = suggestionsLenRef.current;
      if (!openRef.current && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        if (suggestionsCount > 0) {
          setOpen(true);
          setSelected(0);
          e.preventDefault();
        }
        return;
      }

      if (e.key === "Escape") {
        setOpen(false);
        setSelected(-1);
        inputRef.current?.blur();
      } else if (e.key === "ArrowDown") {
        if (suggestionsCount === 0) return;
        e.preventDefault();
        setOpen(true);
        setSelected((s) => {
          const next = Math.min(s + 1, suggestionsCount - 1);
          return s === -1 ? 0 : next;
        });
      } else if (e.key === "ArrowUp") {
        if (suggestionsCount === 0) return;
        e.preventDefault();
        setSelected((s) => {
          if (s === -1) return suggestionsCount - 1;
          return Math.max(s - 1, 0);
        });
      }
    }

    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    setSelected(-1);
  }, [suggestions.length]);

  useEffect(() => {
    if (!suggestionsRef.current) return;
    const idx = selected;
    if (idx >= 0) {
      setOpen(true);
      const el = suggestionsRef.current.querySelector(`[data-index="${idx}"]`);
      if (el && typeof el.scrollIntoView === "function") {
        el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
        el.classList.add("highlight-animate");
        const t = setTimeout(() => el.classList.remove("highlight-animate"), 380);
        return () => clearTimeout(t);
      }
    }
  }, [selected]);

  const displayValue =
    selected >= 0 && suggestions[selected] ? suggestions[selected].title : query;

  function navigateToTool(tool) {
    setOpen(false);
    setSelected(-1);
    if (tool.path) router.push(tool.path);
    else if (tool.href) router.push(tool.href);
    else router.push(`/tools/${tool.id}`);
  }

  function handleFocus() {
    setFocused(true);
    setOpen(Boolean(query.trim()));
  }

  function handleBlur() {
    setFocused(false);
    setTimeout(() => {
      if (
        !document.activeElement ||
        !containerRef.current?.contains(document.activeElement)
      ) {
        setOpen(false);
        setSelected(-1);
      }
    }, 150);
  }

  const isLifted =
    focused || Boolean(displayValue && displayValue.toString().trim().length > 0);
  const wrapperClass = `search-wrapper ${isLifted ? "lifted" : ""}`;

  return (
    <div ref={containerRef} className="max-w-5xl mx-auto px-2 sm:px-4 py-4 sm:py-6">
      <div className="text-center mb-7 animate-fade-in-up">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-semibold mb-4 shadow-sm">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{tools.length}+ Built-in Tools · Fast, Free &amp; Private</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-slate-900 leading-tight">
          Type what you need —{" "}
          <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            we&apos;ll suggest the right tool
          </span>
        </h1>
        <p className="text-slate-500 mt-3 text-sm sm:text-base max-w-2xl mx-auto">
          PDF editing, image processing, developer formatters, math, converters, CSV, SEO, and networking utilities in one workspace.
        </p>
      </div>

      <div className="flex justify-center relative z-40">
        <div
          className={`${wrapperClass} ${
            query.trim().length > 0 ? "has-value" : ""
          } w-full max-w-3xl relative`}
        >
          <div className="search-base" role="search" aria-label="Site search">
            <div className="search-icon" aria-hidden>
              <Search className="w-4 h-4" />
            </div>

            <div className="relative flex-1 min-w-0">
              <label className="search-label" htmlFor="siteSearchPremium">
                E.g. &ldquo;convert pdf to word&rdquo; or &ldquo;json formatter&rdquo;
              </label>

              <input
                id="siteSearchPremium"
                ref={inputRef}
                className="search-input"
                value={displayValue}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelected(-1);
                  setOpen(Boolean(e.target.value.trim()));
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (selected >= 0 && suggestions[selected]) {
                      navigateToTool(suggestions[selected]);
                    } else if (query.trim()) {
                      router.push(`/all-tools?q=${encodeURIComponent(query.trim())}`);
                      setOpen(false);
                      setSelected(-1);
                    }
                  } else if (e.key === "Escape") {
                    setOpen(false);
                    setSelected(-1);
                    inputRef.current?.blur();
                  }
                }}
                onFocus={handleFocus}
                onBlur={handleBlur}
                placeholder=""
                aria-label="Search tools"
                autoComplete="off"
              />
            </div>

            <div className="flex-shrink-0">
              <button
                className="search-btn cursor-pointer"
                onClick={() => {
                  if (query.trim()) {
                    router.push(`/all-tools?q=${encodeURIComponent(query.trim())}`);
                  } else {
                    inputRef.current?.focus();
                  }
                }}
                aria-label="Search"
                type="button"
              >
                Search
              </button>
            </div>
          </div>

          {open && suggestions.length > 0 && (
            <div
              ref={suggestionsRef}
              className="suggestion-container"
              role="listbox"
              aria-label="Search suggestions"
              tabIndex={-1}
            >
              {suggestions.map((tool, i) => {
                const isSelected = i === selected;
                return (
                  <div
                    key={tool.id}
                    data-index={i}
                    role="option"
                    aria-selected={isSelected}
                    className={`suggestion-row cursor-pointer ${
                      isSelected ? "selected" : ""
                    }`}
                    onMouseEnter={() => setSelected(i)}
                    onMouseLeave={() => setSelected(-1)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => navigateToTool(tool)}
                  >
                    <div className="suggestion-ico" aria-hidden>
                      <ToolIcon tool={tool} size={20} className="text-indigo-600" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="suggestion-title truncate">{tool.title}</div>
                      <div className="suggestion-sub truncate">{tool.category}</div>
                    </div>

                    <ArrowRight className="w-4 h-4 text-indigo-500 shrink-0" />
                  </div>
                );
              })}

              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  router.push(`/all-tools?q=${encodeURIComponent(query.trim())}`);
                  setOpen(false);
                }}
                className="mt-1.5 w-full flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50/70 rounded-xl transition-colors"
              >
                <span>See all results for &ldquo;{query.trim()}&rdquo;</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Quick jump chips */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs animate-fade-in">
        <span className="text-slate-400 font-medium mr-1">Popular:</span>
        {QUICK_SEARCHES.map((item) => (
          <button
            key={item.href}
            type="button"
            onClick={() => router.push(item.href)}
            className="px-3 py-1 rounded-full bg-slate-100/90 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 border border-slate-200/80 hover:border-indigo-200 font-medium transition-all duration-150 active:scale-95"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
