// frontend/src/lib/categories.js
// Unified category hub definitions grouping all tools in src/lib/tools.js into
// clean top-level hubs (e.g., "PDF Tools" groups all 5 PDF sub-categories).

export const CATEGORY_HUBS = [
  {
    slug: "pdf-tools",
    title: "PDF Tools",
    shortTitle: "PDF",
    description:
      "Edit, annotate, merge, split, rotate, compress, OCR, protect, unlock, and convert PDFs to and from Word, Excel, PowerPoint, HTML, and images.",
    subCategories: [
      "Edit PDF",
      "Organize PDF",
      "Optimize PDF",
      "Convert to PDF",
      "Convert from PDF",
    ],
    iconName: "FileText",
    accentBg: "bg-red-50",
    accentText: "text-red-600",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
  },
  {
    slug: "image-tools",
    title: "Image Tools",
    shortTitle: "Images",
    description:
      "Convert JPG, PNG, and WEBP, resize, crop, compress, blur, pixelate, watermark, remove backgrounds, and inspect EXIF metadata.",
    subCategories: ["Convert Images", "Optimize Images"],
    iconName: "Image",
    accentBg: "bg-amber-50",
    accentText: "text-amber-600",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    slug: "developer-tools",
    title: "Developer Tools",
    shortTitle: "Developer",
    description:
      "Format, beautify, minify, and validate JSON, XML, HTML, CSS, JavaScript, and SQL; test regex, generate UUIDs & cron expressions, and preview Markdown.",
    subCategories: ["Developer Tools"],
    iconName: "Code2",
    accentBg: "bg-indigo-50",
    accentText: "text-indigo-600",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  {
    slug: "text-tools",
    title: "Text Tools",
    shortTitle: "Text",
    description:
      "Count words and characters, convert case, diff text, sort or deduplicate lines, clean spaces/tabs, search patterns, and generate ASCII art.",
    subCategories: ["Text Tools"],
    iconName: "Type",
    accentBg: "bg-blue-50",
    accentText: "text-blue-600",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    slug: "calculators",
    title: "Calculators",
    shortTitle: "Calculators",
    description:
      "Scientific math, percentages, statistics (mean, median, mode, standard deviation), matrices, prime factorization, quadratics, and numerical integration.",
    subCategories: ["Calculators"],
    iconName: "Calculator",
    accentBg: "bg-emerald-50",
    accentText: "text-emerald-600",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    slug: "csv-data-tools",
    title: "CSV & Data Tools",
    shortTitle: "CSV & Data",
    description:
      "Convert CSV, JSON, and XML; clean, merge, split, format, and deduplicate CSV datasets; extract columns or emails; and generate test data.",
    subCategories: ["CSV & Data Tools"],
    iconName: "Table",
    accentBg: "bg-teal-50",
    accentText: "text-teal-600",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200",
  },
  {
    slug: "seo-tools",
    title: "SEO Tools",
    shortTitle: "SEO",
    description:
      "Inspect meta tags, canonicals, sitemaps, robots.txt, broken links, H1 headings, Open Graph tags, redirects, favicons, and page weights.",
    subCategories: ["SEO Tools"],
    iconName: "Search",
    accentBg: "bg-purple-50",
    accentText: "text-purple-600",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    slug: "encoding-decoding",
    title: "Encoding & Decoding",
    shortTitle: "Encoding",
    description:
      "Encode and decode Base64, URLs, HTML entities, Unicode, Hexadecimal, Binary, Decimal, and ASCII values locally in your browser.",
    subCategories: ["Encoding & Decoding"],
    iconName: "Binary",
    accentBg: "bg-cyan-50",
    accentText: "text-cyan-600",
    badgeClass: "bg-cyan-50 text-cyan-700 border-cyan-200",
  },
  {
    slug: "unit-converters",
    title: "Unit Converters",
    shortTitle: "Converters",
    description:
      "Convert length, weight, temperature, digital storage, speed, area, volume, energy, pressure, time, angle, frequency, power, and electrical units.",
    subCategories: ["Unit Converters"],
    iconName: "Scale",
    accentBg: "bg-lime-50",
    accentText: "text-lime-700",
    badgeClass: "bg-lime-50 text-lime-700 border-lime-200",
  },
  {
    slug: "networking-tools",
    title: "Networking Tools",
    shortTitle: "Networking",
    description:
      "Run SSRF-safe DNS, MX, CNAME, NS, and TXT lookups, inspect SSL certificates & expiry, check HTTP headers & uptime, and convert IPv4/IPv6.",
    subCategories: ["Networking Tools"],
    iconName: "Globe",
    accentBg: "bg-sky-50",
    accentText: "text-sky-600",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    slug: "time-date-tools",
    title: "Time & Date Tools",
    shortTitle: "Time & Date",
    description:
      "Digital and millisecond clocks, countdowns, stopwatch, world clock, timezone converter, Unix timestamps, age, and working-days calculators.",
    subCategories: ["Time & Date Tools"],
    iconName: "Clock",
    accentBg: "bg-orange-50",
    accentText: "text-orange-600",
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
  },
  {
    slug: "security-cryptography",
    title: "Security & Cryptography",
    shortTitle: "Security",
    description:
      "Generate cryptographically secure passwords, random tokens, and numbers; audit password strength; compute SHA-256/SHA-512 hashes; verify file integrity.",
    subCategories: ["Security & Cryptography"],
    iconName: "ShieldCheck",
    accentBg: "bg-rose-50",
    accentText: "text-rose-600",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
  {
    slug: "web-utilities",
    title: "Web Utilities",
    shortTitle: "Web Utilities",
    description:
      "Generate and scan QR codes and barcodes, live-preview HTML, extract website color palettes, and build web manifests & favicons.",
    subCategories: ["Web Utilities"],
    iconName: "Wrench",
    accentBg: "bg-violet-50",
    accentText: "text-violet-600",
    badgeClass: "bg-violet-50 text-violet-700 border-violet-200",
  },
  {
    slug: "archive-tools",
    title: "Archive Tools",
    shortTitle: "Archive",
    description:
      "Inspect archive contents, extract ZIP and RAR files, repair damaged ZIP archives, and convert archives cleanly.",
    subCategories: ["Archive"],
    iconName: "Archive",
    accentBg: "bg-slate-100",
    accentText: "text-slate-700",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
  {
    slug: "career-tools",
    title: "Career Tools",
    shortTitle: "Career",
    description:
      "Create structured multi-template resumes with PDF export and run local ATS keyword compatibility checks against job descriptions.",
    subCategories: ["Career Tools"],
    iconName: "Briefcase",
    accentBg: "bg-fuchsia-50",
    accentText: "text-fuchsia-600",
    badgeClass: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200",
  },
];

const HUB_BY_SLUG = new Map(CATEGORY_HUBS.map((hub) => [hub.slug, hub]));

const SUBCATEGORY_TO_HUB = new Map();
for (const hub of CATEGORY_HUBS) {
  for (const sub of hub.subCategories) {
    SUBCATEGORY_TO_HUB.set(sub, hub);
  }
}

/**
 * Look up a top-level category hub by its URL slug.
 */
export function getCategoryHub(slug) {
  return HUB_BY_SLUG.get(slug) || null;
}

/**
 * Map a granular tool.category (e.g. "Edit PDF") back to its top-level Category Hub ("pdf-tools").
 */
export function getCategoryHubForSubCategory(subCategory) {
  return SUBCATEGORY_TO_HUB.get(subCategory) || null;
}

/**
 * Return all tools from `allTools` belonging to a given Category Hub slug.
 */
export function getToolsForCategoryHub(slug, allTools = []) {
  const hub = getCategoryHub(slug);
  if (!hub) return [];
  const allowed = new Set(hub.subCategories);
  return allTools.filter((tool) => allowed.has(tool.category));
}

/**
 * Enrich every Category Hub with its matching tools and counts.
 */
export function getCategorySummaries(allTools = []) {
  return CATEGORY_HUBS.map((hub) => {
    const allowed = new Set(hub.subCategories);
    const matchingTools = allTools.filter((tool) => allowed.has(tool.category));
    const subCounts = {};
    for (const sub of hub.subCategories) {
      subCounts[sub] = matchingTools.filter((t) => t.category === sub).length;
    }
    return {
      ...hub,
      tools: matchingTools,
      count: matchingTools.length,
      subCounts,
    };
  });
}
