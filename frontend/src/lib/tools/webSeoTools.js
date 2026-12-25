/**
 * Pure JavaScript SEO Generators, IPv4->IPv6 converter, and ICO binary packager
 * (Categories K, L, M). Zero external APIs.
 */

function escapeXml(s = "") {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/* ── Open Graph Generator ────────────────────────────────────────────────── */
export function generateOpenGraphTags({
  title = "",
  description = "",
  url = "",
  image = "",
  type = "website",
  siteName = "",
  twitterCard = "summary_large_image",
} = {}) {
  const tags = [];
  if (title) tags.push(`<meta property="og:title" content="${escapeXml(title)}" />`);
  if (description) tags.push(`<meta property="og:description" content="${escapeXml(description)}" />`);
  if (type) tags.push(`<meta property="og:type" content="${escapeXml(type)}" />`);
  if (url) tags.push(`<meta property="og:url" content="${escapeXml(url)}" />`);
  if (image) tags.push(`<meta property="og:image" content="${escapeXml(image)}" />`);
  if (siteName) tags.push(`<meta property="og:site_name" content="${escapeXml(siteName)}" />`);

  if (twitterCard) tags.push(`<meta name="twitter:card" content="${escapeXml(twitterCard)}" />`);
  if (title) tags.push(`<meta name="twitter:title" content="${escapeXml(title)}" />`);
  if (description) tags.push(`<meta name="twitter:description" content="${escapeXml(description)}" />`);
  if (image) tags.push(`<meta name="twitter:image" content="${escapeXml(image)}" />`);
  return tags.join("\n");
}

/* ── Sitemap XML Generator ───────────────────────────────────────────────── */
export function generateSitemapXml(
  urlsText = "",
  { changefreq = "weekly", priority = "0.8", lastmod = "" } = {}
) {
  const lines = String(urlsText)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) throw new Error("Enter at least one URL.");

  const entries = lines.map((raw) => {
    let parsed;
    try {
      parsed = new URL(raw);
    } catch {
      throw new Error(`Invalid URL: "${raw}"`);
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error(`URL must use http:// or https://: "${raw}"`);
    }
    const parts = [`    <loc>${escapeXml(parsed.toString())}</loc>`];
    if (lastmod) parts.push(`    <lastmod>${escapeXml(lastmod)}</lastmod>`);
    if (changefreq) parts.push(`    <changefreq>${escapeXml(changefreq)}</changefreq>`);
    if (priority !== "" && priority !== null) parts.push(`    <priority>${escapeXml(priority)}</priority>`);
    return `  <url>\n${parts.join("\n")}\n  </url>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>`;
}

/* ── Robots.txt Generator ────────────────────────────────────────────────── */
export function generateRobotsTxt({
  userAgent = "*",
  allowPaths = "",
  disallowPaths = "/admin/\n/private/",
  crawlDelay = "",
  sitemapUrl = "",
} = {}) {
  const lines = [`User-agent: ${userAgent || "*"}`];
  for (const p of String(allowPaths).split(/\r?\n/).map((x) => x.trim()).filter(Boolean)) {
    lines.push(`Allow: ${p}`);
  }
  const disallows = String(disallowPaths).split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  if (disallows.length === 0 && !String(allowPaths).trim()) {
    lines.push("Disallow:");
  } else {
    for (const p of disallows) lines.push(`Disallow: ${p}`);
  }
  if (crawlDelay && Number(crawlDelay) > 0) {
    lines.push(`Crawl-delay: ${Number(crawlDelay)}`);
  }
  if (sitemapUrl && sitemapUrl.trim()) {
    lines.push("", `Sitemap: ${sitemapUrl.trim()}`);
  }
  return lines.join("\n") + "\n";
}

/* ── Web Manifest Generator ──────────────────────────────────────────────── */
export function generateWebManifest({
  name = "AllTools App",
  shortName = "AllTools",
  startUrl = "/",
  display = "standalone",
  backgroundColor = "#F9FAFB",
  themeColor = "#4F46E5",
  orientation = "any",
  description = "All-in-one digital utility platform",
} = {}) {
  const manifest = {
    name,
    short_name: shortName,
    description,
    start_url: startUrl || "/",
    display,
    orientation,
    background_color: backgroundColor,
    theme_color: themeColor,
    icons: [
      { src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
  };
  return JSON.stringify(manifest, null, 2);
}

/* ── Pure-JS Multi-Resolution ICO Binary Packager (PNG-in-ICO) ───────────── */
export function buildIcoFromPngBuffers(entries = []) {
  if (!entries.length) throw new Error("Provide at least one PNG entry.");
  const count = entries.length;
  const headerSize = 6;
  const dirSize = 16 * count;
  let dataOffset = headerSize + dirSize;
  const totalBytes = dataOffset + entries.reduce((sum, e) => sum + e.bytes.byteLength, 0);

  const out = new Uint8Array(totalBytes);
  const dv = new DataView(out.buffer);
  dv.setUint16(0, 0, true); // reserved
  dv.setUint16(2, 1, true); // type 1 = ICO
  dv.setUint16(4, count, true);

  entries.forEach((entry, idx) => {
    const dirPos = headerSize + idx * 16;
    const sizeDim = entry.size >= 256 ? 0 : entry.size;
    out[dirPos + 0] = sizeDim;
    out[dirPos + 1] = sizeDim;
    out[dirPos + 2] = 0;
    out[dirPos + 3] = 0;
    dv.setUint16(dirPos + 4, 1, true); // color planes
    dv.setUint16(dirPos + 6, 32, true); // bits per pixel
    dv.setUint32(dirPos + 8, entry.bytes.byteLength, true);
    dv.setUint32(dirPos + 12, dataOffset, true);
    out.set(entry.bytes, dataOffset);
    dataOffset += entry.bytes.byteLength;
  });

  return out;
}

/* ── Pure-JS IPv4 -> IPv6 Converter ──────────────────────────────────────── */
export function convertIpv4ToIpv6Client(ipv4 = "") {
  const raw = String(ipv4).trim();
  const parts = raw.split(".");
  if (parts.length !== 4 || parts.some((p) => !/^\d+$/.test(p) || Number(p) < 0 || Number(p) > 255)) {
    throw new Error(`Invalid IPv4 address: "${raw}"`);
  }
  const nums = parts.map(Number);
  const h1 = ((nums[0] << 8) | nums[1]).toString(16).padStart(4, "0");
  const h2 = ((nums[2] << 8) | nums[3]).toString(16).padStart(4, "0");
  return {
    ipv4: nums.join("."),
    ipv4Mapped: `::ffff:${nums.join(".")}`,
    ipv4MappedHex: `::ffff:${h1}:${h2}`,
    expanded: `0000:0000:0000:0000:0000:ffff:${h1}:${h2}`,
    sixToFour: `2002:${h1}:${h2}::`,
  };
}
