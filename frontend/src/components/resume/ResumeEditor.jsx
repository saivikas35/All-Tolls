"use client";


import { useState, useEffect, useRef } from "react";
import dynamic from 'next/dynamic';

// Import new High-Quality templates
import ResumeForm from "./ResumeForm";
import ATSScoreBadge from "./ATSScoreBadge";
import PageBalanceIndicator from "./PageBalanceIndicator";
import KeywordMatcher from "./KeywordMatcher";
import StylingControls from "./StylingControls";
import { parseResumeTextToProfile } from "@/lib/resumeParser";

import ATSClassicNew from "./templates/ATSClassicNew";
import ModernSidebarNew from "./templates/ModernSidebarNew";
import MinimalCleanNew from "./templates/MinimalCleanNew";
import TwoColumnSplit from "./templates/TwoColumnSplit";
import CompactProfessional from "./templates/CompactProfessional";
import BoldHeader from "./templates/BoldHeader";
import IvyLeague from "./templates/IvyLeague";
import MinimalistMono from "./templates/MinimalistMono";
import CorporateBlue from "./templates/CorporateBlue";

// Legacy templates (fallback)
import ATSClassic from "./templates/ATSClassic";
import ModernMinimal from "./templates/ModernMinimal";
import ProfessionalSidebar from "./templates/ProfessionalSidebar";
import TechFocused from "./templates/TechFocused";

const AVAILABLE_SECTIONS = [
  "summary",
  "skills",
  "experience",
  "education",
  "projects",
  "certifications",
  "languages",
  "awards"
];

export default function ResumeEditor({ template, data: initialData, setData: parentSetData }) {
  const [internalData, setInternalData] = useState({
    ...initialData,
    sectionsEnabled: initialData?.sectionsEnabled || {
      summary: true,
      skills: true,
      experience: true,
      education: true,
      projects: true,
      certifications: true,
      languages: true,
      awards: true
    }
  });

  // Sync internal state when initialData prop changes
  useEffect(() => {
    if (initialData) {
      setInternalData({
        ...initialData,
        sectionsEnabled: initialData.sectionsEnabled || {
          summary: true,
          skills: true,
          experience: true,
          education: true,
          projects: true,
          certifications: true,
          languages: true,
          awards: true
        }
      });
    }
  }, [initialData]);

  const data = parentSetData ? initialData : internalData;
  // If parent data doesn't have sectionsEnabled, use internal or default
  if (parentSetData && !data.sectionsEnabled) {
    data.sectionsEnabled = {
      summary: true,
      skills: true,
      experience: true,
      education: true,
      projects: true,
      certifications: true,
      languages: true,
      awards: true
    };
  }

  const setData = parentSetData || setInternalData;

  const [html2pdf, setHtml2pdf] = useState(null);
  const [showDesign, setShowDesign] = useState(false);
  const [fontFamily, setFontFamily] = useState("sans");
  const [fontSize, setFontSize] = useState("default");
  const [lineSpacing, setLineSpacing] = useState("normal");
  const [accentColor, setAccentColor] = useState("#2563EB");
  const [importBusy, setImportBusy] = useState(false);
  const [editorNote, setEditorNote] = useState("");
  const jsonUploadRef = useRef(null);
  const pdfUploadRef = useRef(null);

  // Restore draft from localStorage on mount when using internal state
  useEffect(() => {
    if (parentSetData || !template || typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem(`alltools_resume_draft_${template}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object" && parsed.header) {
          setInternalData(parsed);
        }
      }
    } catch {}
  }, [template, parentSetData]);

  // Auto-save to localStorage
  useEffect(() => {
    if (parentSetData || !template || typeof window === "undefined") return;
    try {
      localStorage.setItem(`alltools_resume_draft_${template}`, JSON.stringify(internalData));
    } catch {}
  }, [internalData, template, parentSetData]);

  // ✅ Dynamically load html2pdf only on client
  useEffect(() => {
    import("html2pdf.js").then((mod) => {
      setHtml2pdf(() => mod.default);
    });
  }, []);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(data.header?.name || "resume").replace(/\s+/g, "_")}_AllTools.json`;
    a.click();
    URL.revokeObjectURL(url);
    setEditorNote("Exported resume profile as JSON.");
  };

  const handleImportJson = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        if (!parsed || typeof parsed !== "object" || !parsed.header) {
          throw new Error("Invalid AllTools resume JSON format.");
        }
        setData(parsed);
        setEditorNote(`Imported JSON profile from ${f.name}.`);
      } catch (err) {
        alert(err.message);
      }
    };
    reader.readAsText(f);
    e.target.value = "";
  };

  const handleImportResumeFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setImportBusy(true);
    setEditorNote("");
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_BASE || "";
      const fd = new FormData();
      fd.append("file", f);
      const res = await fetch(`${apiBase}/api/convert/extract-text`, { method: "POST", body: fd });
      const payload = await res.json();
      if (!res.ok || !payload.text) throw new Error(payload.detail || "Could not extract text from resume.");
      const { profile, diagnostics } = parseResumeTextToProfile(payload.text);
      setData((prev) => ({
        ...prev,
        ...profile,
        header: { ...prev.header, ...profile.header },
      }));
      setEditorNote(`Imported ${f.name}: parsed ${diagnostics.detectedSections.length} section(s), ${diagnostics.skillCount} skill(s).`);
    } catch (err) {
      alert(err.message);
    } finally {
      setImportBusy(false);
      e.target.value = "";
    }
  };

  const handleResetDraft = () => {
    if (typeof window !== "undefined" && template) {
      localStorage.removeItem(`alltools_resume_draft_${template}`);
    }
    if (initialData) setData(initialData);
    setEditorNote("Reset resume back to template starter.");
  };

  const fontCssMap = {
    serif: "'Times New Roman', Georgia, serif",
    sans: "'Inter', 'Segoe UI', sans-serif",
    modern: "'Roboto', Arial, sans-serif",
  };
  const scaleMap = { small: "0.92rem", default: "1rem", large: "1.08rem" };
  const lineMap = { compact: 1.35, normal: 1.55, relaxed: 1.75 };

  if (!template || !data) {
    return <div className="text-center py-20">No resume data</div>;
  }

  const toggleSection = (section) => {
    setData(prev => ({
      ...prev,
      sectionsEnabled: {
        ...prev.sectionsEnabled,
        [section]: !prev.sectionsEnabled[section]
      }
    }));
  };

  const downloadPDF = () => {
    if (!html2pdf) return;

    const element = document.getElementById("resume-download");

    html2pdf()
      .set({
        margin: 0,
        filename: "My_Resume.pdf",
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          logging: false,
          letterRendering: true
        },
        jsPDF: { unit: "pt", format: "a4", orientation: "portrait" }
      })
      .from(element)
      .save()
      .catch(err => {
        console.error("PDF generation error:", err);
        alert("Error generating PDF. Please try a different template or check console for details.");
      });
  };

  const renderTemplate = () => {
    switch (template) {
      // New Purpose-Driven Templates (Synced with ResumeRenderer)
      case 'ats-classic-1': return <ATSClassicNew data={data} />;
      case 'ats-fresher': return <BoldHeader data={data} />;        // Pink Header
      case 'ats-elite': return <TwoColumnSplit data={data} />;      // Executive Serif
      case 'academic-cv': return <ModernSidebarNew data={data} />;  // Blue Sidebar
      case 'creative-portfolio': return <MinimalCleanNew data={data} />; // Cyan Accents
      case 'ivy-league': return <IvyLeague data={data} />;
      case 'minimalist-mono': return <MinimalistMono data={data} />;
      case 'corporate-blue': return <CorporateBlue data={data} />;

      // Fallback/Legacy Logic
      default:
        if (template.startsWith("ats")) return <ATSClassic data={data} />;
        if (template.startsWith("modern")) return <ModernMinimal data={data} />;
        if (template.startsWith("pro")) return <ProfessionalSidebar data={data} />;
        if (template.startsWith("tech")) return <TechFocused data={data} />;
        return <ATSClassicNew data={data} />; // Default to best one
    }
  };

  return (
    <div className="grid grid-cols-12 gap-6 max-w-[1920px] mx-auto px-6 py-6 h-[calc(100vh-64px)]">

      {/* LEFT: EDITOR FORM (4 Cols) */}
      <div className="col-span-12 lg:col-span-4 xl:col-span-3 h-full overflow-hidden">
        <ResumeForm data={data} setData={setData} />
      </div>

      {/* MIDDLE: RESUME PREVIEW (5 Cols) */}
      <div className="col-span-12 lg:col-span-5 xl:col-span-6 h-full overflow-y-auto bg-gray-100 p-8 rounded-xl shadow-inner border border-gray-200 flex flex-col items-center">
        <div className="w-full flex flex-wrap justify-between items-center gap-2 mb-4 px-2 max-w-[210mm]">
          <div className="text-sm text-gray-500 font-medium">Live Preview <span className="text-xs text-emerald-600 font-semibold">(Auto-saved)</span></div>
          <div className="flex flex-wrap items-center gap-2">
            <input ref={pdfUploadRef} type="file" accept=".pdf,.docx" className="hidden" onChange={handleImportResumeFile} />
            <input ref={jsonUploadRef} type="file" accept=".json,application/json" className="hidden" onChange={handleImportJson} />
            <button
              type="button"
              onClick={() => pdfUploadRef.current?.click()}
              disabled={importBusy}
              className="px-3 py-1.5 bg-white border border-gray-300 hover:border-indigo-400 text-gray-700 rounded-lg text-xs font-semibold shadow-sm"
            >
              {importBusy ? "Parsing..." : "Import PDF/DOCX"}
            </button>
            <button
              type="button"
              onClick={() => jsonUploadRef.current?.click()}
              className="px-3 py-1.5 bg-white border border-gray-300 hover:border-indigo-400 text-gray-700 rounded-lg text-xs font-semibold shadow-sm"
            >
              Import JSON
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="px-3 py-1.5 bg-white border border-gray-300 hover:border-indigo-400 text-gray-700 rounded-lg text-xs font-semibold shadow-sm"
            >
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => setShowDesign((d) => !d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border shadow-sm ${
                showDesign ? "bg-indigo-600 text-white border-indigo-600" : "bg-white border-gray-300 text-gray-700"
              }`}
            >
              Typography & Color
            </button>
            <button
              type="button"
              onClick={handleResetDraft}
              className="px-2.5 py-1.5 bg-white border border-gray-300 hover:text-red-600 text-gray-500 rounded-lg text-xs font-medium"
            >
              Reset
            </button>
            <button
              onClick={downloadPDF}
              disabled={!html2pdf}
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-xs shadow-sm transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              <span>Download PDF</span>
            </button>
          </div>
        </div>

        {editorNote && (
          <div className="w-full max-w-[210mm] mb-3 px-3 py-2 rounded-lg bg-indigo-50 border border-indigo-200 text-xs text-indigo-800 font-medium">
            {editorNote}
          </div>
        )}

        {showDesign && (
          <div className="w-full max-w-[210mm] mb-4 space-y-3">
            <StylingControls
              fontFamily={fontFamily}
              fontSize={fontSize}
              lineSpacing={lineSpacing}
              onFontFamilyChange={setFontFamily}
              onFontSizeChange={setFontSize}
              onLineSpacingChange={setLineSpacing}
            />
            <div className="bg-white rounded-xl border border-gray-200 p-3 flex items-center justify-between text-xs">
              <span className="font-semibold text-gray-700">Accent Color Override</span>
              <div className="flex items-center gap-2">
                {["#2563EB", "#4F46E5", "#0F766E", "#1E293B", "#B91C1C"].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setAccentColor(c)}
                    className={`w-6 h-6 rounded-full border-2 ${accentColor === c ? "border-gray-900 scale-110" : "border-white"}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
                <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-7 h-7 rounded cursor-pointer" />
              </div>
            </div>
          </div>
        )}

        <div
          id="resume-download"
          className="bg-white shadow-2xl rounded-sm origin-top text-left"
          style={{
            width: '210mm',
            minHeight: '297mm',
            fontFamily: fontCssMap[fontFamily],
            fontSize: scaleMap[fontSize],
            lineHeight: lineMap[lineSpacing],
            "--resume-accent": accentColor,
          }}
        >
          {renderTemplate()}
        </div>
      </div>

      {/* RIGHT: INTELLIGENCE HUB (3 Cols) */}
      <div className="col-span-12 lg:col-span-3 xl:col-span-3 h-full overflow-y-auto space-y-4 pr-1">
        {/* ATS Score */}
        <ATSScoreBadge resumeData={data} />

        {/* Page Density */}
        <PageBalanceIndicator resumeData={data} />

        {/* Keyword Matcher */}
        <KeywordMatcher
          currentText={JSON.stringify(data)}
          targetRole={data.header?.title || "General"}
        />
      </div>
    </div>
  );
}
