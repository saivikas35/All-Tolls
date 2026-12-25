"use client";

import React, { useMemo, useRef, useState } from "react";
import { Globe, ShieldAlert, Upload } from "lucide-react";
import ToolWorkspace, { ClearButton, CopyButton, DownloadButton, StatCard } from "./ToolWorkspace";
import {
  buildIcoFromPngBuffers,
  convertIpv4ToIpv6Client,
  generateOpenGraphTags,
  generateRobotsTxt,
  generateSitemapXml,
  generateWebManifest,
} from "@/lib/tools/webSeoTools";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";

const TOOL_SPECS = {
  // Category K — SEO Generators (Client-side)
  "open-graph-generator": { title: "Open Graph Generator", description: "Generate Open Graph (og:) and Twitter Card meta tags for rich link previews.", category: "SEO Tools", kind: "og-gen" },
  "sitemap-xml-generator": { title: "Sitemap XML Generator", description: "Generate valid XML sitemaps from URL lists with changefreq and priority.", category: "SEO Tools", kind: "sitemap-gen" },
  "robots-txt-generator": { title: "Robots.txt Generator", description: "Create clean robots.txt directives for search engine crawlers and sitemaps.", category: "SEO Tools", kind: "robots-gen" },
  "web-manifest-generator": { title: "Web Manifest Generator", description: "Generate PWA site.webmanifest JSON configurations with theme colors and icons.", category: "SEO Tools", kind: "manifest-gen" },
  "favicon-generator": { title: "Favicon Generator", description: "Generate 16px, 32px, 48px, 180px, 192px, 512px PNGs plus a multi-size favicon.ico locally.", category: "SEO Tools", kind: "favicon-gen" },

  // Category K — SEO Checkers (SSRF-protected backend)
  "meta-tag-checker": { title: "Meta Tag Checker", description: "Inspect all HTML meta tags, Open Graph properties, and Twitter Card metadata on a live page.", category: "SEO Tools", kind: "seo", endpoint: "/api/diag/seo-inspect" },
  "sitemap-checker": { title: "Sitemap Checker", description: "Fetch and validate XML sitemaps or sitemap indexes and inspect listed URLs.", category: "SEO Tools", kind: "sitemap-check", endpoint: "/api/diag/sitemap" },
  "robots-txt-checker": { title: "Robots.txt Checker", description: "Fetch and parse a domain's robots.txt rules and declared sitemaps.", category: "SEO Tools", kind: "robots-check", endpoint: "/api/diag/robots" },
  "canonical-url-checker": { title: "Canonical URL Checker", description: "Check rel=\"canonical\" link tags and detect canonical mismatches.", category: "SEO Tools", kind: "seo", endpoint: "/api/diag/seo-inspect" },
  "broken-link-checker": { title: "Broken Link Checker", description: "Extract links from a webpage and safely test HTTP status codes (up to 25 links).", category: "SEO Tools", kind: "broken-links", endpoint: "/api/diag/broken-links" },
  "website-title-checker": { title: "Website Title Checker", description: "Inspect <title> tag text, character length, and SERP truncation preview.", category: "SEO Tools", kind: "seo", endpoint: "/api/diag/seo-inspect" },
  "h1-tag-checker": { title: "H1 Tag Checker", description: "Check H1 heading presence, count, and content structure on any public URL.", category: "SEO Tools", kind: "seo", endpoint: "/api/diag/seo-inspect" },
  "noindex-checker": { title: "Noindex Checker", description: "Inspect meta robots and X-Robots-Tag HTTP headers for noindex / nofollow directives.", category: "SEO Tools", kind: "seo", endpoint: "/api/diag/seo-inspect" },
  "favicon-checker": { title: "Favicon Checker", description: "Detect declared icon links, Apple Touch icons, and /favicon.ico availability.", category: "SEO Tools", kind: "seo", endpoint: "/api/diag/seo-inspect" },
  "page-size-checker": { title: "Page Size Checker", description: "Measure HTML document transfer size and load latency.", category: "SEO Tools", kind: "seo", endpoint: "/api/diag/seo-inspect" },
  "website-link-extractor": { title: "Website Link Extractor", description: "Extract internal and external hyperlinks from a public webpage.", category: "SEO Tools", kind: "seo", endpoint: "/api/diag/seo-inspect" },
  "meta-description-checker": { title: "Meta Description Checker", description: "Check meta description content and recommended 120–160 character length.", category: "SEO Tools", kind: "seo", endpoint: "/api/diag/seo-inspect" },
  "redirect-checker": { title: "Redirect Checker", description: "Trace HTTP 301/302/307/308 redirect hops and final destination URL safely.", category: "SEO Tools", kind: "http", endpoint: "/api/diag/http" },

  // Category L — Networking Tools
  "dns-lookup": { title: "DNS Lookup", description: "Query A, AAAA, MX, CNAME, NS, TXT, and SOA DNS records for any public domain.", category: "Networking Tools", kind: "dns", rtype: "ALL" },
  "mx-record-checker": { title: "MX Record Checker", description: "Inspect Mail Exchange (MX) records for a domain.", category: "Networking Tools", kind: "dns", rtype: "MX" },
  "cname-record-checker": { title: "CNAME Record Checker", description: "Inspect Canonical Name (CNAME) alias records for a domain or subdomain.", category: "Networking Tools", kind: "dns", rtype: "CNAME" },
  "ns-record-checker": { title: "NS Record Checker", description: "Inspect authoritative Name Server (NS) records for a domain.", category: "Networking Tools", kind: "dns", rtype: "NS" },
  "txt-record-checker": { title: "TXT Record Checker", description: "Inspect TXT records (SPF, DKIM, domain verification) for a domain.", category: "Networking Tools", kind: "dns", rtype: "TXT" },
  "ssl-certificate-checker": { title: "SSL Certificate Checker", description: "Inspect TLS certificate subject, issuer, SANs, protocol, and cipher suite.", category: "Networking Tools", kind: "ssl" },
  "ssl-expiry-checker": { title: "SSL Expiry Checker", description: "Check SSL/TLS certificate expiration date and remaining validity days.", category: "Networking Tools", kind: "ssl" },
  "http-header-checker": { title: "HTTP Header Checker", description: "Inspect HTTP response headers and security header posture (HSTS, CSP, X-Frame-Options).", category: "Networking Tools", kind: "http", endpoint: "/api/diag/http" },
  "http2-checker": { title: "HTTP/2 Checker", description: "Check whether a website negotiates HTTP/2 over TLS ALPN.", category: "Networking Tools", kind: "http", endpoint: "/api/diag/http" },
  "website-uptime-checker": { title: "Website Uptime Checker", description: "Verify whether a public website responds with a healthy HTTP status code.", category: "Networking Tools", kind: "http", endpoint: "/api/diag/http" },
  "website-response-time-checker": { title: "Website Response Time Checker", description: "Measure HTTP connection and response latency in milliseconds.", category: "Networking Tools", kind: "http", endpoint: "/api/diag/http" },
  "domain-to-ip-converter": { title: "Domain to IP Converter", description: "Resolve public domain names into IPv4 and IPv6 addresses.", category: "Networking Tools", kind: "domain-ip" },
  "ipv4-to-ipv6-converter": { title: "IPv4 to IPv6 Converter", description: "Convert IPv4 addresses into IPv4-mapped IPv6, expanded, and 6to4 notation.", category: "Networking Tools", kind: "ipv4-ipv6" },
  "website-metadata-extractor": { title: "Website Metadata Extractor", description: "Extract title, meta description, canonical, and social tags from any public URL.", category: "Networking Tools", kind: "seo", endpoint: "/api/diag/seo-inspect" },
  "website-redirect-checker": { title: "Website Redirect Checker", description: "Trace multi-hop HTTP redirects and verify destination status codes.", category: "Networking Tools", kind: "http", endpoint: "/api/diag/http" },

  // Category M — Website Color Extractor
  "website-color-extractor": { title: "Website Color Extractor", description: "Extract HEX, RGB, and HSL colors used in a website's inline and linked CSS styles.", category: "Web Utilities", kind: "colors", endpoint: "/api/diag/seo-inspect" },
};

export default function SeoNetClient({ toolId }) {
  const spec = TOOL_SPECS[toolId] || { title: toolId, description: "", category: "SEO Tools", kind: "seo" };
  const [urlInput, setUrlInput] = useState(
    ["dns", "ssl", "domain-ip"].includes(spec.kind) ? "example.com" : "https://example.com"
  );
  const [dnsType, setDnsType] = useState(spec.rtype || "ALL");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);

  // Client-side generator states
  const [og, setOg] = useState({ title: "AllTools — Free Digital Utilities", description: "Fast, private online utilities for developers and creators.", url: "https://alltools.org", image: "https://alltools.org/og.png", type: "website", siteName: "AllTools", twitterCard: "summary_large_image" });
  const [sitemapUrls, setSitemapUrls] = useState("https://alltools.org/\nhttps://alltools.org/all-tools\nhttps://alltools.org/resume-builder");
  const [sitemapFreq, setSitemapFreq] = useState("weekly");
  const [sitemapPri, setSitemapPri] = useState("0.8");
  const [robotsCfg, setRobotsCfg] = useState({ userAgent: "*", allowPaths: "/", disallowPaths: "/admin/\n/api/", crawlDelay: "", sitemapUrl: "https://alltools.org/sitemap.xml" });
  const [manifestCfg, setManifestCfg] = useState({ name: "AllTools Platform", shortName: "AllTools", startUrl: "/", display: "standalone", backgroundColor: "#F9FAFB", themeColor: "#4F46E5", orientation: "any", description: "Digital utility platform" });
  const [ipv4Input, setIpv4Input] = useState("192.0.2.1");

  // Favicon generator state
  const favRef = useRef(null);
  const [favPngs, setFavPngs] = useState([]);
  const [icoUrl, setIcoUrl] = useState("");
  const [favMode, setFavMode] = useState("image");
  const [favText, setFavText] = useState("AT");
  const [favBgColor, setFavBgColor] = useState("#4F46E5");
  const [favFgColor, setFavFgColor] = useState("#FFFFFF");
  const [favRadiusPct, setFavRadiusPct] = useState(20);

  const genResult = useMemo(() => {
    try {
      if (spec.kind === "og-gen") return { output: generateOpenGraphTags(og), error: "" };
      if (spec.kind === "sitemap-gen") return { output: generateSitemapXml(sitemapUrls, { changefreq: sitemapFreq, priority: sitemapPri }), error: "" };
      if (spec.kind === "robots-gen") return { output: generateRobotsTxt(robotsCfg), error: "" };
      if (spec.kind === "manifest-gen") return { output: generateWebManifest(manifestCfg), error: "" };
      if (spec.kind === "ipv4-ipv6") return { ipv6: convertIpv4ToIpv6Client(ipv4Input), error: "" };
      return { output: "", error: "" };
    } catch (err) {
      return { output: "", error: err.message };
    }
  }, [spec.kind, og, sitemapUrls, sitemapFreq, sitemapPri, robotsCfg, manifestCfg, ipv4Input]);

  async function generateFaviconsFromSource(drawFn) {
    const sizes = [16, 32, 48, 180, 192, 512];
    const generated = [];
    const icoEntries = [];
    for (const sz of sizes) {
      const c = document.createElement("canvas");
      c.width = sz;
      c.height = sz;
      const ctx = c.getContext("2d");
      drawFn(ctx, sz);
      const dataUrl = c.toDataURL("image/png");
      const blob = await new Promise((res) => c.toBlob(res, "image/png"));
      const bytes = new Uint8Array(await blob.arrayBuffer());
      generated.push({ size: sz, dataUrl });
      if ([16, 32, 48].includes(sz)) icoEntries.push({ size: sz, bytes });
    }
    const icoBytes = buildIcoFromPngBuffers(icoEntries);
    const icoBlob = new Blob([icoBytes], { type: "image/x-icon" });
    setFavPngs(generated);
    setIcoUrl(URL.createObjectURL(icoBlob));
  }

  async function handleGenerateTextFavicon() {
    setError("");
    const text = (favText || "AT").trim().slice(0, 3);
    await generateFaviconsFromSource((ctx, sz) => {
      const r = (sz * (Number(favRadiusPct) || 0)) / 100;
      ctx.clearRect(0, 0, sz, sz);
      ctx.fillStyle = favBgColor || "#4F46E5";
      ctx.beginPath();
      ctx.roundRect(0, 0, sz, sz, r);
      ctx.fill();
      ctx.fillStyle = favFgColor || "#FFFFFF";
      ctx.font = `bold ${Math.round(sz * (text.length >= 3 ? 0.38 : text.length === 2 ? 0.48 : 0.62))}px Inter, Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, sz / 2, sz * 0.54);
    });
  }

  async function handleFaviconUpload(file) {
    if (!file) return;
    setError("");
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = async () => {
        await generateFaviconsFromSource((ctx, sz) => {
          ctx.drawImage(img, 0, 0, sz, sz);
        });
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  }

  async function runDiagnostic(e) {
    e?.preventDefault();
    setError("");
    setData(null);
    if (!urlInput.trim()) {
      setError("Please enter a valid domain or URL.");
      return;
    }

    setBusy(true);
    try {
      const fd = new FormData();
      let endpoint = spec.endpoint || "/api/diag/seo-inspect";
      if (spec.kind === "dns") {
        endpoint = "/api/diag/dns";
        fd.append("domain", urlInput.trim());
        fd.append("record_type", dnsType);
      } else if (spec.kind === "ssl") {
        endpoint = "/api/diag/ssl";
        fd.append("domain", urlInput.trim());
      } else if (spec.kind === "domain-ip") {
        endpoint = "/api/diag/domain-to-ip";
        fd.append("domain", urlInput.trim());
      } else {
        fd.append("url", urlInput.trim());
        if (spec.kind === "colors") fd.append("extract_colors", "true");
      }

      const res = await fetch(`${API_BASE}${endpoint}`, { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.detail || "Diagnostic check failed.");
      setData(json);
    } catch (err) {
      setError(err.message || "Request failed.");
    } finally {
      setBusy(false);
    }
  }

  /* ── Client-Side Generators ── */
  if (spec.kind === "og-gen") {
    return (
      <ToolWorkspace title={spec.title} description={spec.description} category={spec.category} error={genResult.error}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3 text-sm">
            {[["title", "OG Title"], ["description", "OG Description"], ["url", "Canonical URL"], ["image", "Preview Image URL"], ["siteName", "Site Name"]].map(([k, lbl]) => (
              <div key={k}>
                <label className="block text-xs font-semibold text-gray-600 mb-1">{lbl}</label>
                <input value={og[k]} onChange={(e) => setOg((p) => ({ ...p, [k]: e.target.value }))} className="w-full rounded-xl border border-gray-300 px-3 py-2" />
              </div>
            ))}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">og:type</label>
                <select value={og.type} onChange={(e) => setOg((p) => ({ ...p, type: e.target.value }))} className="w-full rounded-xl border border-gray-300 px-3 py-2 bg-white">
                  {["website", "article", "product", "profile"].map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">twitter:card</label>
                <select value={og.twitterCard} onChange={(e) => setOg((p) => ({ ...p, twitterCard: e.target.value }))} className="w-full rounded-xl border border-gray-300 px-3 py-2 bg-white">
                  {["summary_large_image", "summary"].map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold uppercase text-gray-500">Generated Meta Tags</span>
              <CopyButton text={genResult.output} />
            </div>
            <textarea readOnly value={genResult.output} rows={13} className="w-full rounded-xl border border-gray-200 bg-gray-900 text-gray-100 p-4 font-mono text-xs" />
          </div>
        </div>
      </ToolWorkspace>
    );
  }

  if (spec.kind === "sitemap-gen") {
    return (
      <ToolWorkspace title={spec.title} description={spec.description} category={spec.category} error={genResult.error}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Change Frequency</label>
              <select value={sitemapFreq} onChange={(e) => setSitemapFreq(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 bg-white">
                {["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"].map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Default Priority (0.0–1.0)</label>
              <input value={sitemapPri} onChange={(e) => setSitemapPri(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2" />
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">URLs (one per line)</label>
              <textarea value={sitemapUrls} onChange={(e) => setSitemapUrls(e.target.value)} rows={10} className="w-full rounded-xl border border-gray-300 p-3 font-mono text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">sitemap.xml</label>
              <textarea readOnly value={genResult.output} rows={10} className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 font-mono text-xs" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <CopyButton text={genResult.output} />
            <DownloadButton content={genResult.output} filename="sitemap.xml" mimeType="application/xml;charset=utf-8" />
          </div>
        </div>
      </ToolWorkspace>
    );
  }

  if (spec.kind === "robots-gen") {
    return (
      <ToolWorkspace title={spec.title} description={spec.description} category={spec.category}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">User-Agent</label>
              <input value={robotsCfg.userAgent} onChange={(e) => setRobotsCfg((p) => ({ ...p, userAgent: e.target.value }))} className="w-full rounded-xl border border-gray-300 px-3 py-2 font-mono" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Allow Paths (one per line)</label>
              <textarea value={robotsCfg.allowPaths} onChange={(e) => setRobotsCfg((p) => ({ ...p, allowPaths: e.target.value }))} rows={3} className="w-full rounded-xl border border-gray-300 p-2.5 font-mono text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Disallow Paths (one per line)</label>
              <textarea value={robotsCfg.disallowPaths} onChange={(e) => setRobotsCfg((p) => ({ ...p, disallowPaths: e.target.value }))} rows={3} className="w-full rounded-xl border border-gray-300 p-2.5 font-mono text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Sitemap URL (optional)</label>
              <input value={robotsCfg.sitemapUrl} onChange={(e) => setRobotsCfg((p) => ({ ...p, sitemapUrl: e.target.value }))} className="w-full rounded-xl border border-gray-300 px-3 py-2 font-mono text-xs" />
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold uppercase text-gray-500">robots.txt</span>
              <div className="flex gap-2">
                <CopyButton text={genResult.output} />
                <DownloadButton content={genResult.output} filename="robots.txt" />
              </div>
            </div>
            <textarea readOnly value={genResult.output} rows={12} className="w-full rounded-xl border border-gray-200 bg-gray-900 text-gray-100 p-4 font-mono text-xs" />
          </div>
        </div>
      </ToolWorkspace>
    );
  }

  if (spec.kind === "manifest-gen") {
    return (
      <ToolWorkspace title={spec.title} description={spec.description} category={spec.category}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3 text-sm">
            {[["name", "App Name"], ["shortName", "Short Name"], ["description", "Description"], ["startUrl", "Start URL"]].map(([k, lbl]) => (
              <div key={k}>
                <label className="block text-xs font-semibold text-gray-600 mb-1">{lbl}</label>
                <input value={manifestCfg[k]} onChange={(e) => setManifestCfg((p) => ({ ...p, [k]: e.target.value }))} className="w-full rounded-xl border border-gray-300 px-3 py-2" />
              </div>
            ))}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Display Mode</label>
                <select value={manifestCfg.display} onChange={(e) => setManifestCfg((p) => ({ ...p, display: e.target.value }))} className="w-full rounded-xl border border-gray-300 px-3 py-2 bg-white">
                  {["standalone", "fullscreen", "minimal-ui", "browser"].map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Theme / Bg Color</label>
                <div className="flex gap-2">
                  <input type="color" value={manifestCfg.themeColor} onChange={(e) => setManifestCfg((p) => ({ ...p, themeColor: e.target.value }))} className="w-10 h-9 rounded border" />
                  <input type="color" value={manifestCfg.backgroundColor} onChange={(e) => setManifestCfg((p) => ({ ...p, backgroundColor: e.target.value }))} className="w-10 h-9 rounded border" />
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold uppercase text-gray-500">site.webmanifest</span>
              <div className="flex gap-2">
                <CopyButton text={genResult.output} />
                <DownloadButton content={genResult.output} filename="site.webmanifest" mimeType="application/manifest+json;charset=utf-8" />
              </div>
            </div>
            <textarea readOnly value={genResult.output} rows={14} className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4 font-mono text-xs" />
          </div>
        </div>
      </ToolWorkspace>
    );
  }

  if (spec.kind === "favicon-gen") {
    const htmlTags = `<link rel="icon" href="/favicon.ico" sizes="any">\n<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">`;
    return (
      <ToolWorkspace title={spec.title} description={spec.description} category={spec.category} error={error}>
        <div className="space-y-5">
          <div className="flex gap-2">
            <button type="button" onClick={() => setFavMode("image")} className={`px-4 py-2 rounded-xl text-sm font-semibold border ${favMode === "image" ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-700"}`}>
              Upload Image
            </button>
            <button type="button" onClick={() => setFavMode("text")} className={`px-4 py-2 rounded-xl text-sm font-semibold border ${favMode === "text" ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-700"}`}>
              Text / Initials Icon
            </button>
          </div>

          {favMode === "image" ? (
            <div onClick={() => favRef.current?.click()} className="border-2 border-dashed border-gray-300 hover:border-indigo-400 rounded-2xl p-8 text-center cursor-pointer transition">
              <Upload className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
              <div className="font-semibold text-gray-800">Upload a square logo or image (PNG, JPG, SVG, WEBP)</div>
              <div className="text-xs text-gray-500 mt-1">Generates multi-resolution PNGs + favicon.ico locally in your browser</div>
              <input ref={favRef} type="file" accept="image/*" onChange={(e) => handleFaviconUpload(e.target.files?.[0])} className="hidden" />
            </div>
          ) : (
            <div className="border border-gray-200 rounded-2xl p-5 bg-gray-50/70 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Initials (1-3 chars)</label>
                  <input type="text" maxLength={3} value={favText} onChange={(e) => setFavText(e.target.value)} className="w-full px-3 py-2 border rounded-xl bg-white font-bold" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Background Color</label>
                  <input type="color" value={favBgColor} onChange={(e) => setFavBgColor(e.target.value)} className="w-12 h-9 rounded border" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Text Color</label>
                  <input type="color" value={favFgColor} onChange={(e) => setFavFgColor(e.target.value)} className="w-12 h-9 rounded border" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Corner Radius ({favRadiusPct}%)</label>
                  <input type="range" min={0} max={50} value={favRadiusPct} onChange={(e) => setFavRadiusPct(Number(e.target.value))} className="w-full mt-2" />
                </div>
              </div>
              <button type="button" onClick={handleGenerateTextFavicon} className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700">
                Generate Favicons &amp; .ICO
              </button>
            </div>
          )}

          {favPngs.length > 0 && (
            <div className="space-y-4">
              {icoUrl && (
                <div className="flex flex-wrap items-center justify-between gap-3 bg-indigo-50 border border-indigo-200 rounded-xl p-4">
                  <div className="text-sm font-semibold text-indigo-950">Multi-size favicon.ico (16px + 32px + 48px) ready!</div>
                  <a href={icoUrl} download="favicon.ico" className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700">⬇️ Download favicon.ico</a>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {favPngs.map((f) => (
                  <div key={f.size} className="border border-gray-200 rounded-xl p-3 text-center bg-gray-50">
                    <img src={f.dataUrl} alt={`${f.size}x${f.size}`} className="w-12 h-12 mx-auto object-contain bg-white rounded border mb-2" />
                    <div className="text-xs font-bold text-gray-700 mb-2">{f.size}×{f.size}</div>
                    <a href={f.dataUrl} download={`favicon-${f.size}x${f.size}.png`} className="text-xs font-semibold text-indigo-600 hover:underline">Download PNG</a>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold uppercase text-gray-500">HTML Link Tags</span>
                  <CopyButton text={htmlTags} />
                </div>
                <pre className="rounded-xl bg-gray-900 text-gray-100 p-3 font-mono text-xs overflow-x-auto">{htmlTags}</pre>
              </div>
            </div>
          )}
        </div>
      </ToolWorkspace>
    );
  }

  if (spec.kind === "ipv4-ipv6") {
    return (
      <ToolWorkspace title={spec.title} description={spec.description} category={spec.category} error={genResult.error}>
        <div className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">IPv4 Address</label>
            <input value={ipv4Input} onChange={(e) => setIpv4Input(e.target.value)} placeholder="e.g. 192.0.2.1" className="w-full max-w-md rounded-xl border border-gray-300 px-4 py-2.5 font-mono text-sm" />
          </div>
          {genResult.ipv6 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <StatCard label="IPv4-Mapped IPv6" value={genResult.ipv6.ipv4Mapped} highlight />
              <StatCard label="IPv4-Mapped (Hex)" value={genResult.ipv6.ipv4MappedHex} />
              <StatCard label="Full Expanded IPv6" value={genResult.ipv6.expanded} />
              <StatCard label="6to4 Prefix" value={genResult.ipv6.sixToFour} />
            </div>
          )}
        </div>
      </ToolWorkspace>
    );
  }

  /* ── Backend SSRF-Hardened Diagnostic Tools ── */
  return (
    <ToolWorkspace title={spec.title} description={spec.description} category={spec.category} error={error}>
      <form onSubmit={runDiagnostic} className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Globe className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
            <input
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder={["dns", "ssl", "domain-ip"].includes(spec.kind) ? "example.com" : "https://example.com"}
              className="w-full rounded-xl border border-gray-300 pl-10 pr-4 py-2.5 text-sm font-mono focus:ring-2 focus:ring-indigo-400 outline-none"
            />
          </div>
          {toolId === "dns-lookup" && (
            <select value={dnsType} onChange={(e) => setDnsType(e.target.value)} className="rounded-xl border border-gray-300 px-3 py-2.5 text-sm bg-white">
              {["ALL", "A", "AAAA", "MX", "CNAME", "NS", "TXT", "SOA"].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          )}
          <button
            type="submit"
            disabled={busy}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 disabled:bg-gray-300 transition shadow-sm"
          >
            {busy ? "Checking…" : "Run Check"}
          </button>
          <ClearButton onClick={() => { setData(null); setError(""); }} />
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-500">
          <ShieldAlert className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
          Protected by SSRF validation (blocks private/loopback/reserved IP ranges), strict timeouts, redirect validation, and rate limits.
        </div>
      </form>

      {/* Diagnostic Output Renderers */}
      {data && (
        <div className="mt-6 space-y-4">
          {spec.kind === "seo" && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <StatCard label="HTTP Status" value={data.statusCode} highlight />
                <StatCard label="Title Length" value={`${data.titleLength} chars`} />
                <StatCard label="Meta Desc Length" value={`${data.metaDescriptionLength} chars`} />
                <StatCard label="Page Size" value={`${(data.sizeBytes / 1024).toFixed(2)} KB`} sub={`${data.elapsedMs} ms`} />
              </div>

              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-2 text-sm">
                <div><strong>Title:</strong> {data.title || "(none)"}</div>
                <div><strong>Meta Description:</strong> {data.metaDescription || "(none)"}</div>
                <div><strong>Canonical URL:</strong> <span className="font-mono text-xs">{data.canonicalUrl || "(not declared)"}</span></div>
                <div><strong>Robots / Noindex:</strong> {data.isNoindex ? <span className="text-red-600 font-semibold">NOINDEX detected</span> : <span className="text-green-700 font-semibold">Indexable</span>} {data.robotsMeta && `(${data.robotsMeta})`}</div>
                <div><strong>H1 Tags ({data.h1Tags?.length || 0}):</strong> {(data.h1Tags || []).join(" | ") || "(none)"}</div>
              </div>

              {toolId === "favicon-checker" && (
                <div className="rounded-xl border border-gray-200 p-4 text-sm space-y-2">
                  <div className="font-semibold">Detected Favicons ({data.favicons?.length || 0})</div>
                  {(data.favicons || []).map((f, i) => (
                    <div key={i} className="font-mono text-xs flex justify-between gap-2 bg-gray-50 p-2 rounded">
                      <span>{f.rel} {f.sizes}</span>
                      <span className="text-indigo-700 break-all">{f.href}</span>
                    </div>
                  ))}
                </div>
              )}

              {toolId === "website-link-extractor" && (
                <div className="rounded-xl border border-gray-200 p-4 space-y-2">
                  <div className="text-xs font-semibold uppercase text-gray-500">
                    Links: {data.linkStats?.totalUnique} total ({data.linkStats?.internal} internal · {data.linkStats?.external} external)
                  </div>
                  <div className="max-h-72 overflow-auto divide-y divide-gray-100 text-xs">
                    {(data.links || []).map((l, i) => (
                      <div key={i} className="py-1.5 flex justify-between gap-2">
                        <span className="truncate font-mono text-indigo-700">{l.href}</span>
                        <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-600 shrink-0">{l.type}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(toolId === "meta-tag-checker" || toolId === "website-metadata-extractor") && data.metas?.length > 0 && (
                <div className="rounded-xl border border-gray-200 p-4">
                  <div className="text-xs font-semibold uppercase text-gray-500 mb-2">All Meta Tags ({data.metas.length})</div>
                  <div className="max-h-72 overflow-auto divide-y divide-gray-100 text-xs">
                    {data.metas.map((m, i) => (
                      <div key={i} className="py-1.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                        <span className="font-semibold text-gray-700">{m.name}</span>
                        <span className="font-mono text-gray-600 break-all">{m.content}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {spec.kind === "colors" && (
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase text-gray-500">Extracted CSS Colors ({data.colors?.length || 0})</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {(data.colors || []).map((c) => (
                  <div key={c.color} className="rounded-xl border border-gray-200 p-3 flex items-center gap-3 bg-white">
                    <div className="w-9 h-9 rounded-lg border border-gray-200 shrink-0" style={{ backgroundColor: c.color }} />
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-xs font-bold text-gray-900 truncate">{c.color}</div>
                      <div className="text-[11px] text-gray-500">Used {c.count}×</div>
                    </div>
                    <CopyButton text={c.color} label="Copy" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {spec.kind === "robots-check" && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <StatCard label="Status" value={data.found ? `Found (${data.statusCode})` : `Missing (${data.statusCode})`} highlight />
                <StatCard label="Parsed Rules" value={data.rules?.length || 0} />
                <StatCard label="Declared Sitemaps" value={data.sitemaps?.length || 0} />
              </div>
              <pre className="rounded-xl bg-gray-900 text-gray-100 p-4 font-mono text-xs overflow-auto max-h-80">{data.rawText || "(empty)"}</pre>
            </div>
          )}

          {spec.kind === "sitemap-check" && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <StatCard label="Valid XML" value={data.validXml ? "Yes" : "No"} highlight />
                <StatCard label="URLs Listed" value={data.urlCount} />
                <StatCard label="Child Sitemaps" value={data.childSitemapCount} />
              </div>
              {data.parseError && <div className="text-sm text-red-600 font-medium">{data.parseError}</div>}
              <div className="max-h-72 overflow-auto rounded-xl border border-gray-200 divide-y divide-gray-100 text-xs font-mono p-3">
                {(data.urls || []).map((u, i) => <div key={i} className="py-1 text-indigo-700 break-all">{u.loc}</div>)}
                {(data.childSitemaps || []).map((s, i) => <div key={i} className="py-1 text-violet-700 break-all">[Index] {s}</div>)}
              </div>
            </div>
          )}

          {spec.kind === "broken-links" && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <StatCard label="Links Checked" value={data.checkedCount} />
                <StatCard label="Healthy Links" value={data.checkedCount - data.brokenCount} highlight />
                <StatCard label="Broken / Error Links" value={data.brokenCount} />
              </div>
              <div className="max-h-80 overflow-auto rounded-xl border border-gray-200 divide-y divide-gray-100 text-xs">
                {(data.links || []).map((l, i) => (
                  <div key={i} className="p-2.5 flex items-center justify-between gap-3">
                    <span className="font-mono break-all text-gray-800">{l.url}</span>
                    <span className={`px-2.5 py-0.5 rounded-full font-bold shrink-0 ${l.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                      {l.statusCode}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {spec.kind === "dns" && (
            <div className="space-y-3">
              {Object.entries(data.records || {}).map(([rt, items]) => (
                <div key={rt} className="rounded-xl border border-gray-200 bg-gray-50 p-3.5">
                  <div className="text-xs font-bold uppercase text-indigo-700 mb-1.5">{rt} Records ({items.length})</div>
                  {items.length === 0 ? (
                    <div className="text-xs text-gray-400">No {rt} records found</div>
                  ) : (
                    <div className="space-y-1 font-mono text-xs text-gray-800">
                      {items.map((item, idx) => (
                        <div key={idx} className="flex justify-between gap-2 bg-white px-2.5 py-1.5 rounded border border-gray-200">
                          <span className="break-all">{item.value}</span>
                          {item.ttl !== null && <span className="text-gray-400 shrink-0">TTL {item.ttl}s</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {spec.kind === "ssl" && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <StatCard label="Certificate Status" value={data.expired ? "Expired" : "Valid"} highlight />
                <StatCard label="Days Remaining" value={data.daysRemaining ?? "—"} />
                <StatCard label="TLS Protocol" value={data.protocol || "—"} />
                <StatCard label="Cipher" value={data.cipher || "—"} />
              </div>
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm space-y-1.5">
                <div><strong>Common Name:</strong> {data.subject?.commonName || "—"}</div>
                <div><strong>Issuer:</strong> {data.issuer?.organizationName || data.issuer?.commonName || "—"}</div>
                <div><strong>Valid From:</strong> {data.notBefore}</div>
                <div><strong>Expires On:</strong> {data.notAfter}</div>
                <div><strong>SANs ({data.sanCount}):</strong> <span className="font-mono text-xs">{(data.subjectAltNames || []).join(", ")}</span></div>
              </div>
            </div>
          )}

          {spec.kind === "http" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <StatCard label="Status Code" value={data.statusCode} highlight />
                <StatCard label="Protocol" value={data.httpVersion} sub={data.http2Supported ? "HTTP/2 Enabled" : "HTTP/1.x"} />
                <StatCard label="Response Time" value={`${data.elapsedMs} ms`} />
                <StatCard label="Redirect Hops" value={data.redirectChain?.length || 0} />
              </div>

              {data.redirectChain?.length > 0 && (
                <div className="rounded-xl border border-gray-200 p-4 space-y-1.5 text-xs font-mono">
                  <div className="font-sans font-semibold text-gray-500 uppercase mb-1">Redirect Chain</div>
                  {data.redirectChain.map((h) => (
                    <div key={h.hop} className="flex justify-between gap-2 bg-gray-50 p-2 rounded">
                      <span>#{h.hop} [{h.status}] {h.url}</span>
                      <span className="text-gray-400 shrink-0">{h.elapsedMs} ms</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="rounded-xl border border-gray-200 p-4 text-xs">
                <div className="font-semibold uppercase text-gray-500 mb-2">Response Headers</div>
                <div className="max-h-72 overflow-auto divide-y divide-gray-100 font-mono">
                  {Object.entries(data.headers || {}).map(([k, v]) => (
                    <div key={k} className="py-1.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <span className="font-semibold text-indigo-700">{k}</span>
                      <span className="text-gray-700 break-all">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {spec.kind === "domain-ip" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StatCard label="IPv4 Addresses" value={(data.ipv4 || []).join(", ") || "None"} highlight />
              <StatCard label="IPv6 Addresses" value={(data.ipv6 || []).join(", ") || "None"} />
            </div>
          )}
        </div>
      )}
    </ToolWorkspace>
  );
}
