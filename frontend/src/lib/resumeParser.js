/**
 * Deterministic client-side resume parser inspired by OpenResume (MIT).
 * Extracts structured header info, links, sections, bullets, experience & education
 * from raw text extracted out of PDF/DOCX/TXT resumes — 100% non-AI & local.
 */

const SECTION_PATTERNS = {
  summary: /^(?:summary|professional\s+summary|profile|about\s+me|objective|career\s+summary)\b[:\s-]*$/i,
  experience: /^(?:experience|work\s+experience|professional\s+experience|employment(?:\s+history)?|work\s+history)\b[:\s-]*$/i,
  education: /^(?:education|academic\s+background|qualifications|degrees?)\b[:\s-]*$/i,
  skills: /^(?:skills|technical\s+skills|core\s+competencies|technologies|tech\s+stack|tools)\b[:\s-]*$/i,
  projects: /^(?:projects|personal\s+projects|key\s+projects|portfolio)\b[:\s-]*$/i,
  certifications: /^(?:certifications|certificates|licenses?)\b[:\s-]*$/i,
  languages: /^(?:languages)\b[:\s-]*$/i,
  awards: /^(?:awards|honors|achievements)\b[:\s-]*$/i,
};

export function parseResumeTextToProfile(rawText) {
  const text = String(rawText || "").replace(/\r\n?/g, "\n");
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  // Extract contact primitives
  const emailMatch = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  const phoneMatch = text.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}/);
  const urlMatches = text.match(/(?:https?:\/\/|www\.|linkedin\.com\/in\/|github\.com\/)[^\s|,)]+/gi) || [];

  const email = emailMatch ? emailMatch[0] : "";
  const phone = phoneMatch ? phoneMatch[0].trim() : "";
  const links = Array.from(new Set(urlMatches));

  // Header heuristic (top 5 non-empty lines that are not section titles, email, phone, or URLs)
  const headerCandidates = [];
  for (const line of lines.slice(0, 8)) {
    const isSection = Object.values(SECTION_PATTERNS).some((rx) => rx.test(line));
    if (isSection) break;
    if (line === email || line === phone) continue;
    if (line.includes("@") || /^https?:\/\//i.test(line)) continue;
    if (line.length > 2 && line.length < 75) {
      headerCandidates.push(line);
    }
  }

  const name = headerCandidates[0] || "Candidate Name";
  const title = headerCandidates[1] && !/\d{4}/.test(headerCandidates[1]) ? headerCandidates[1] : "";

  // Segment lines by section headers
  const buckets = {
    summary: [],
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
    awards: [],
  };
  const detectedSections = [];
  let current = null;

  for (const line of lines) {
    let matchedSection = null;
    const cleanHeading = line.replace(/[:\-–—_]+$/, "").trim();
    for (const [sec, rx] of Object.entries(SECTION_PATTERNS)) {
      if (rx.test(cleanHeading)) {
        matchedSection = sec;
        break;
      }
    }
    if (matchedSection) {
      current = matchedSection;
      if (!detectedSections.includes(matchedSection)) detectedSections.push(matchedSection);
      continue;
    }
    if (current) {
      buckets[current].push(line);
    }
  }

  // Parse skills
  const skillTokens = buckets.skills
    .join(", ")
    .split(/[,|•·;]+/)
    .map((s) => s.replace(/^[-*]\s*/, "").trim())
    .filter((s) => s.length >= 2 && s.length <= 45);

  const skills = skillTokens.length > 0 ? [{ category: "Extracted Skills", items: Array.from(new Set(skillTokens)).slice(0, 35) }] : [];

  // Parse experience blocks heuristically via date patterns or bullets
  const dateLineRx = /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|20\d{2}|19\d{2}|present|current)\b/i;
  const experience = [];
  let curExp = null;

  for (const line of buckets.experience) {
    const isBullet = /^[•\-*▪◦]/.test(line);
    if (!isBullet && (dateLineRx.test(line) || line.includes("|") || line.includes("—") || line.includes(" - "))) {
      if (curExp) experience.push(curExp);
      const parts = line.split(/\s+[|—-]\s+/);
      curExp = {
        role: (parts[0] || line).trim(),
        company: (parts[1] || "").trim(),
        start: "",
        end: parts[2] ? parts[2].trim() : "",
        points: [],
      };
    } else {
      const cleaned = line.replace(/^[•\-*▪◦]\s*/, "").trim();
      if (!curExp) {
        curExp = { role: cleaned, company: "", start: "", end: "", points: [] };
      } else {
        curExp.points.push(cleaned);
      }
    }
  }
  if (curExp) experience.push(curExp);

  // Parse education
  const education = buckets.education.slice(0, 8).map((line) => {
    const parts = line.split(/\s+[|,—-]\s+/);
    const yr = line.match(/\b(19|20)\d{2}\b/)?.[0] || "";
    return {
      degree: (parts[0] || line).trim(),
      school: (parts[1] || "").trim(),
      year: yr,
    };
  });

  // Parse projects
  const projects = [];
  for (let i = 0; i < buckets.projects.length; i += 2) {
    const projName = buckets.projects[i].replace(/^[•\-*▪◦]\s*/, "").trim();
    const projDesc = (buckets.projects[i + 1] || "").replace(/^[•\-*▪◦]\s*/, "").trim();
    if (projName) projects.push({ name: projName, description: projDesc || projName });
  }

  const bulletCount = lines.filter((l) => /^[•\-*▪◦]/.test(l)).length;
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  return {
    profile: {
      header: {
        name,
        title,
        email,
        phone,
        location: "",
        links: links.slice(0, 4),
      },
      summary: buckets.summary.join(" ").slice(0, 1200),
      skills,
      experience: experience.length > 0 ? experience : [{ role: "", company: "", start: "", end: "", points: [] }],
      education: education.length > 0 ? education : [],
      projects,
      certifications: buckets.certifications,
      languages: buckets.languages,
      awards: buckets.awards,
      sectionsEnabled: {
        summary: true,
        skills: true,
        experience: true,
        education: true,
        projects: true,
        certifications: buckets.certifications.length > 0,
        languages: buckets.languages.length > 0,
        awards: buckets.awards.length > 0,
      },
    },
    diagnostics: {
      name,
      title,
      email,
      phone,
      links,
      detectedSections,
      bulletCount,
      wordCount,
      lineCount: lines.length,
      skillCount: skillTokens.length,
    },
  };
}
