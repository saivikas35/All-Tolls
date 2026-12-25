"""
SSRF-hardened SEO & Networking Diagnostic Routes (Categories K, L, and Website Color Extractor).
All target URLs and hostnames are validated against private, loopback, and reserved IP ranges,
rate-limited per client IP, timeout-bounded, and response-size capped.
No port scanning or intrusive security scanning is included.
"""
from datetime import datetime, timezone
from html.parser import HTMLParser
import ipaddress
import re
import socket
import ssl
import xml.etree.ElementTree as ET
from urllib.parse import urljoin, urlparse

from fastapi import APIRouter, Form, HTTPException, Request
import dns.resolver

from app.security import (
    enforce_rate_limit,
    safe_fetch_url,
    validate_hostname_public,
    validate_public_url,
)

router = APIRouter()

COLOR_RE = re.compile(
    r"#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*[\d.]+)?\s*\)|hsla?\(\s*\d{1,3}\s*,\s*\d{1,3}%\s*,\s*\d{1,3}%(?:\s*,\s*[\d.]+)?\s*\)",
    re.I,
)


class _SeoHtmlParser(HTMLParser):
    def __init__(self, base_url: str):
        super().__init__()
        self.base_url = base_url
        self.in_title = False
        self.in_h1 = False
        self.in_style = False
        self.title_parts = []
        self.h1_parts = []
        self.h1_tags = []
        self.metas = []
        self.canonicals = []
        self.favicons = []
        self.links = []
        self.stylesheets = []
        self.inline_styles = []
        self._cur_href = None
        self._cur_anchor_text = []

    def handle_starttag(self, tag, attrs):
        t = tag.lower()
        attr = {k.lower(): (v or "") for k, v in attrs}
        if "style" in attr and attr["style"]:
            self.inline_styles.append(attr["style"])

        if t == "title":
            self.in_title = True
        elif t == "style":
            self.in_style = True
        elif t == "h1":
            self.in_h1 = True
            self.h1_parts = []
        elif t == "meta":
            name = attr.get("name") or attr.get("property") or attr.get("http-equiv") or ""
            content = attr.get("content", "")
            if name or content:
                self.metas.append({"name": name, "content": content})
        elif t == "link":
            rel = attr.get("rel", "").lower()
            href = attr.get("href", "")
            if href:
                abs_href = urljoin(self.base_url, href)
                rels = rel.split()
                if "canonical" in rels:
                    self.canonicals.append(abs_href)
                if "icon" in rels or rel == "shortcut icon" or "apple-touch-icon" in rels:
                    self.favicons.append({"rel": rel, "href": abs_href, "sizes": attr.get("sizes", "")})
                if "stylesheet" in rels:
                    self.stylesheets.append(abs_href)
        elif t == "a" and "href" in attr:
            href = attr["href"].strip()
            if href and not href.startswith(("#", "javascript:", "mailto:", "tel:")):
                self._cur_href = urljoin(self.base_url, href)
                self._cur_anchor_text = []

    def handle_data(self, data):
        if self.in_title:
            self.title_parts.append(data)
        if self.in_h1:
            self.h1_parts.append(data)
        if self.in_style:
            self.inline_styles.append(data)
        if self._cur_href is not None:
            self._cur_anchor_text.append(data)

    def handle_endtag(self, tag):
        t = tag.lower()
        if t == "title":
            self.in_title = False
        elif t == "style":
            self.in_style = False
        elif t == "h1" and self.in_h1:
            txt = " ".join("".join(self.h1_parts).split())
            if txt:
                self.h1_tags.append(txt)
            self.in_h1 = False
        elif t == "a" and self._cur_href is not None:
            txt = " ".join("".join(self._cur_anchor_text).split())
            self.links.append({"href": self._cur_href, "text": txt[:120]})
            self._cur_href = None


def _extract_domain(raw: str) -> str:
    s = (raw or "").strip()
    if not s:
        raise HTTPException(status_code=400, detail="Domain or URL is required.")
    if "://" in s:
        parsed = urlparse(s)
        host = parsed.hostname or ""
    else:
        host = s.split("/")[0].split(":")[0]
    host = host.strip().rstrip(".")
    if not host or len(host) > 253:
        raise HTTPException(status_code=400, detail="Invalid domain name.")
    return host


def _normalize_hex_color(c: str) -> str:
    c = c.strip()
    if c.startswith("#") and len(c) == 4:
        return "#" + "".join(ch * 2 for ch in c[1:]).upper()
    if c.startswith("#") and len(c) == 7:
        return c.upper()
    return c.lower()


# ─── 1. UNIFIED SEO & METADATA INSPECTOR ─────────────────────────────────────

@router.post("/seo-inspect")
def seo_inspect(request: Request, url: str = Form(...), extract_colors: bool = Form(default=False)):
    enforce_rate_limit(request)
    fetched = safe_fetch_url(url)
    html_text = fetched["bodyBytes"].decode("utf-8", errors="replace")

    parser = _SeoHtmlParser(fetched["finalUrl"])
    parser.feed(html_text)

    title = " ".join("".join(parser.title_parts).split())
    meta_desc = ""
    robots_meta = ""
    og_tags = {}
    for m in parser.metas:
        k = m["name"].lower()
        if k == "description" and not meta_desc:
            meta_desc = m["content"]
        elif k in ("robots", "googlebot") and not robots_meta:
            robots_meta = m["content"]
        elif k.startswith("og:") or k.startswith("twitter:"):
            og_tags[m["name"]] = m["content"]

    x_robots = fetched["headers"].get("x-robots-tag", "")
    combined_robots = f"{robots_meta} {x_robots}".lower()
    is_noindex = "noindex" in combined_robots
    is_nofollow = "nofollow" in combined_robots

    base_host = urlparse(fetched["finalUrl"]).netloc.lower()
    seen_links = set()
    unique_links = []
    internal_count = 0
    external_count = 0
    for lnk in parser.links:
        href = lnk["href"]
        if href in seen_links:
            continue
        seen_links.add(href)
        is_internal = urlparse(href).netloc.lower() == base_host
        if is_internal:
            internal_count += 1
        else:
            external_count += 1
        if len(unique_links) < 150:
            unique_links.append({**lnk, "type": "internal" if is_internal else "external"})

    colors = []
    if extract_colors:
        color_counts = {}
        css_blob = "\n".join(parser.inline_styles)
        # Fetch up to 2 external stylesheets safely (capped at 500 KB each)
        for css_url in parser.stylesheets[:2]:
            try:
                css_resp = safe_fetch_url(css_url, max_bytes=512 * 1024, timeout=4.0)
                css_blob += "\n" + css_resp["bodyBytes"].decode("utf-8", errors="ignore")
            except Exception:
                pass
        for match in COLOR_RE.findall(css_blob):
            norm = _normalize_hex_color(match)
            color_counts[norm] = color_counts.get(norm, 0) + 1
        colors = [
            {"color": k, "count": v}
            for k, v in sorted(color_counts.items(), key=lambda x: -x[1])[:40]
        ]

    # Fallback check for /favicon.ico if none declared in HTML
    favicons = list(parser.favicons)
    if not favicons:
        origin = f"{urlparse(fetched['finalUrl']).scheme}://{base_host}"
        try:
            fav_res = safe_fetch_url(f"{origin}/favicon.ico", method="HEAD", max_bytes=1024, timeout=4.0)
            if 200 <= fav_res["statusCode"] < 400:
                favicons.append({"rel": "default /favicon.ico", "href": fav_res["finalUrl"], "sizes": ""})
        except Exception:
            pass

    return {
        "success": True,
        "initialUrl": fetched["initialUrl"],
        "finalUrl": fetched["finalUrl"],
        "statusCode": fetched["statusCode"],
        "httpVersion": fetched["httpVersion"],
        "elapsedMs": fetched["elapsedMs"],
        "sizeBytes": fetched["sizeBytes"],
        "downloadedBytes": fetched["downloadedBytes"],
        "truncated": fetched["truncated"],
        "redirectChain": fetched["redirectChain"],
        "title": title,
        "titleLength": len(title),
        "metaDescription": meta_desc,
        "metaDescriptionLength": len(meta_desc),
        "metas": parser.metas[:100],
        "ogTags": og_tags,
        "h1Tags": parser.h1_tags,
        "canonicalUrl": parser.canonicals[0] if parser.canonicals else None,
        "allCanonicals": parser.canonicals,
        "robotsMeta": robots_meta,
        "xRobotsTag": x_robots,
        "isNoindex": is_noindex,
        "isNofollow": is_nofollow,
        "favicons": favicons,
        "linkStats": {
            "totalUnique": len(seen_links),
            "internal": internal_count,
            "external": external_count,
        },
        "links": unique_links,
        "colors": colors,
    }


# ─── 2. ROBOTS.TXT CHECKER ───────────────────────────────────────────────────

@router.post("/robots")
def check_robots(request: Request, url: str = Form(...)):
    enforce_rate_limit(request)
    normalized, host, _, _ = validate_public_url(url)
    parsed = urlparse(normalized)
    robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"
    fetched = safe_fetch_url(robots_url, max_bytes=512 * 1024)
    text = fetched["bodyBytes"].decode("utf-8", errors="replace")

    rules = []
    sitemaps = []
    current_agent = "*"
    for raw_line in text.splitlines():
        line = raw_line.split("#", 1)[0].strip()
        if not line or ":" not in line:
            continue
        k, v = [p.strip() for p in line.split(":", 1)]
        kl = k.lower()
        if kl == "user-agent":
            current_agent = v
        elif kl in ("allow", "disallow"):
            rules.append({"userAgent": current_agent, "directive": kl, "path": v})
        elif kl == "sitemap":
            sitemaps.append(v)

    return {
        "success": True,
        "robotsUrl": fetched["finalUrl"],
        "statusCode": fetched["statusCode"],
        "found": 200 <= fetched["statusCode"] < 400,
        "rawText": text[:50000],
        "rules": rules[:200],
        "sitemaps": sitemaps,
    }


# ─── 3. SITEMAP CHECKER ──────────────────────────────────────────────────────

@router.post("/sitemap")
def check_sitemap(request: Request, url: str = Form(...)):
    enforce_rate_limit(request)
    normalized, _, _, _ = validate_public_url(url)
    parsed = urlparse(normalized)
    target = normalized if parsed.path.endswith(".xml") else f"{parsed.scheme}://{parsed.netloc}/sitemap.xml"

    fetched = safe_fetch_url(target, max_bytes=2 * 1024 * 1024)
    xml_raw = fetched["bodyBytes"].decode("utf-8", errors="replace")
    # Strip any DOCTYPE before XML parsing
    safe_xml = re.sub(r"<!DOCTYPE[^>]*>", "", xml_raw, flags=re.I)

    urls = []
    child_sitemaps = []
    valid_xml = False
    parse_error = ""
    try:
        root = ET.fromstring(safe_xml)
        valid_xml = True
        for elem in root.iter():
            tag = elem.tag.split("}")[-1].lower()
            if tag == "url":
                loc = next((c.text.strip() for c in elem if c.tag.split("}")[-1].lower() == "loc" and c.text), "")
                lastmod = next((c.text.strip() for c in elem if c.tag.split("}")[-1].lower() == "lastmod" and c.text), "")
                if loc:
                    urls.append({"loc": loc, "lastmod": lastmod})
            elif tag == "sitemap":
                loc = next((c.text.strip() for c in elem if c.tag.split("}")[-1].lower() == "loc" and c.text), "")
                if loc:
                    child_sitemaps.append(loc)
    except ET.ParseError as e:
        parse_error = f"Invalid XML sitemap: {str(e)}"

    return {
        "success": True,
        "sitemapUrl": fetched["finalUrl"],
        "statusCode": fetched["statusCode"],
        "validXml": valid_xml,
        "parseError": parse_error,
        "urlCount": len(urls),
        "childSitemapCount": len(child_sitemaps),
        "urls": urls[:200],
        "childSitemaps": child_sitemaps[:50],
    }


# ─── 4. BROKEN LINK CHECKER ──────────────────────────────────────────────────

@router.post("/broken-links")
def check_broken_links(request: Request, url: str = Form(...), max_links: int = Form(default=15)):
    enforce_rate_limit(request)
    limit = max(1, min(25, max_links))
    fetched = safe_fetch_url(url)
    html_text = fetched["bodyBytes"].decode("utf-8", errors="replace")
    parser = _SeoHtmlParser(fetched["finalUrl"])
    parser.feed(html_text)

    seen = set()
    targets = []
    for lnk in parser.links:
        h = lnk["href"]
        if h.startswith(("http://", "https://")) and h not in seen:
            seen.add(h)
            targets.append(h)
        if len(targets) >= limit:
            break

    checked = []
    broken_count = 0
    for target in targets:
        try:
            res = safe_fetch_url(target, method="HEAD", max_bytes=1024, timeout=4.5)
            if res["statusCode"] == 405:
                res = safe_fetch_url(target, method="GET", max_bytes=4096, timeout=4.5)
            ok = res["statusCode"] < 400
            if not ok:
                broken_count += 1
            checked.append({
                "url": target,
                "finalUrl": res["finalUrl"],
                "statusCode": res["statusCode"],
                "ok": ok,
                "elapsedMs": res["elapsedMs"],
            })
        except HTTPException as he:
            broken_count += 1
            checked.append({
                "url": target,
                "finalUrl": target,
                "statusCode": he.status_code,
                "ok": False,
                "error": he.detail,
            })

    return {
        "success": True,
        "pageUrl": fetched["finalUrl"],
        "totalExtracted": len(seen),
        "checkedCount": len(checked),
        "brokenCount": broken_count,
        "links": checked,
    }


# ─── 5. DNS LOOKUP & RECORD CHECKERS ─────────────────────────────────────────

@router.post("/dns")
def dns_lookup(request: Request, domain: str = Form(...), record_type: str = Form(default="ALL")):
    enforce_rate_limit(request)
    host = _extract_domain(domain)
    if host.lower() in ("localhost", "localhost.localdomain") or host.lower().endswith(".local"):
        raise HTTPException(status_code=400, detail="Localhost / .local DNS lookups are blocked.")

    # Block private IP literal reverse lookups
    try:
        ip_lit = ipaddress.ip_address(host.strip("[]"))
        raise HTTPException(status_code=400, detail=f"Provide a domain name rather than an IP literal ({ip_lit}).")
    except ValueError:
        pass

    rtype = (record_type or "ALL").strip().upper()
    allowed_types = ["A", "AAAA", "MX", "CNAME", "NS", "TXT", "SOA"]
    types_to_query = allowed_types if rtype == "ALL" else ([rtype] if rtype in allowed_types else [])
    if not types_to_query:
        raise HTTPException(status_code=400, detail=f"Unsupported DNS record type '{rtype}'.")

    resolver = dns.resolver.Resolver()
    resolver.timeout = 4.0
    resolver = dns.resolver.Resolver()
    resolver.timeout = 2.0
    resolver.lifetime = 2.5

    fallback_resolver = dns.resolver.Resolver(configure=False)
    fallback_resolver.nameservers = ["1.1.1.1", "8.8.8.8", "9.9.9.9"]
    fallback_resolver.timeout = 2.5
    fallback_resolver.lifetime = 3.0

    records = {}
    timeouts = 0
    for rt in types_to_query:
        answers = None
        last_exc = None
        for rsv in (resolver, fallback_resolver):
            try:
                answers = rsv.resolve(host, rt)
                last_exc = None
                break
            except (dns.resolver.NoAnswer, dns.resolver.NXDOMAIN):
                answers = []
                last_exc = None
                break
            except Exception as exc:
                last_exc = exc

        if answers is None:
            if last_exc is not None:
                timeouts += 1
            records[rt] = []
            continue

        items = []
        for rdata in answers:
            val = rdata.to_text()
            if rt in ("A", "AAAA"):
                try:
                    ip_obj = ipaddress.ip_address(val)
                    if ip_obj.is_private or ip_obj.is_loopback or ip_obj.is_reserved:
                        val = "[REDACTED_PRIVATE_IP]"
                except ValueError:
                    pass
            items.append({"value": val, "ttl": answers.rrset.ttl if hasattr(answers, "rrset") and answers.rrset else None})
        records[rt] = items

    if timeouts == len(types_to_query) and timeouts > 0:
        raise HTTPException(status_code=504, detail=f"DNS resolution timed out for {host} across system and fallback resolvers.")

    return {
        "success": True,
        "domain": host,
        "recordType": rtype,
        "records": records,
    }


# ─── 6. SSL CERTIFICATE & EXPIRY CHECKER ─────────────────────────────────────

@router.post("/ssl")
def check_ssl(request: Request, domain: str = Form(...)):
    enforce_rate_limit(request)
    host = _extract_domain(domain)
    validate_hostname_public(host, 443)

    ctx = ssl.create_default_context()
    try:
        with socket.create_connection((host, 443), timeout=6.0) as sock:
            with ctx.wrap_socket(sock, server_hostname=host) as ssock:
                cert = ssock.getpeercert()
                cipher = ssock.cipher()
                protocol = ssock.version()
    except ssl.SSLError as e:
        raise HTTPException(status_code=400, detail=f"SSL handshake failed: {str(e)}")
    except (socket.timeout, OSError):
        raise HTTPException(status_code=504, detail=f"Could not establish TLS connection to {host}:443.")

    if not cert:
        raise HTTPException(status_code=400, detail="Server presented no SSL certificate.")

    subject = {k: v for tup in cert.get("subject", ()) for k, v in tup}
    issuer = {k: v for tup in cert.get("issuer", ()) for k, v in tup}
    not_before = cert.get("notBefore", "")
    not_after = cert.get("notAfter", "")
    sans = [val for typ, val in cert.get("subjectAltName", ()) if typ == "DNS"]

    days_remaining = None
    expired = False
    if not_after:
        try:
            exp_dt = datetime.strptime(not_after, "%b %d %H:%M:%S %Y %Z").replace(tzinfo=timezone.utc)
            delta = exp_dt - datetime.now(timezone.utc)
            days_remaining = delta.days
            expired = delta.total_seconds() < 0
        except Exception:
            pass

    return {
        "success": True,
        "domain": host,
        "valid": not expired,
        "expired": expired,
        "daysRemaining": days_remaining,
        "notBefore": not_before,
        "notAfter": not_after,
        "subject": subject,
        "issuer": issuer,
        "serialNumber": cert.get("serialNumber", ""),
        "protocol": protocol,
        "cipher": cipher[0] if cipher else "",
        "sanCount": len(sans),
        "subjectAltNames": sans[:50],
    }


# ─── 7. HTTP HEADERS, HTTP/2, UPTIME, RESPONSE TIME & REDIRECTS ──────────────

@router.post("/http")
def check_http(request: Request, url: str = Form(...)):
    enforce_rate_limit(request)
    fetched = safe_fetch_url(url, max_bytes=256 * 1024)
    hdrs = fetched["headers"]

    security_headers = {
        "strict-transport-security": hdrs.get("strict-transport-security"),
        "content-security-policy": hdrs.get("content-security-policy"),
        "x-frame-options": hdrs.get("x-frame-options"),
        "x-content-type-options": hdrs.get("x-content-type-options"),
        "referrer-policy": hdrs.get("referrer-policy"),
        "permissions-policy": hdrs.get("permissions-policy"),
    }

    return {
        "success": True,
        "initialUrl": fetched["initialUrl"],
        "finalUrl": fetched["finalUrl"],
        "statusCode": fetched["statusCode"],
        "isUp": 200 <= fetched["statusCode"] < 400,
        "httpVersion": fetched["httpVersion"],
        "http2Supported": str(fetched["httpVersion"]).upper().startswith("HTTP/2"),
        "elapsedMs": fetched["elapsedMs"],
        "headers": hdrs,
        "securityHeaders": security_headers,
        "redirectChain": fetched["redirectChain"],
    }


# ─── 8. DOMAIN TO IP & IPV4 TO IPV6 ──────────────────────────────────────────

@router.post("/domain-to-ip")
def domain_to_ip(request: Request, domain: str = Form(...)):
    enforce_rate_limit(request)
    host = _extract_domain(domain)
    ips = validate_hostname_public(host, 80)
    ipv4 = [ip for ip in ips if ":" not in ip]
    ipv6 = [ip for ip in ips if ":" in ip]
    return {
        "success": True,
        "domain": host,
        "ips": ips,
        "ipv4": ipv4,
        "ipv6": ipv6,
    }


@router.post("/ipv4-to-ipv6")
def ipv4_to_ipv6(ipv4: str = Form(...)):
    raw = (ipv4 or "").strip()
    try:
        v4 = ipaddress.IPv4Address(raw)
    except ValueError:
        raise HTTPException(status_code=400, detail=f"Invalid IPv4 address: '{raw}'")

    octets = v4.packed
    hextet1 = f"{octets[0]:02x}{octets[1]:02x}"
    hextet2 = f"{octets[2]:02x}{octets[3]:02x}"
    mapped_short = f"::ffff:{raw}"
    mapped_hex = f"::ffff:{hextet1}:{hextet2}"
    mapped_expanded = f"0000:0000:0000:0000:0000:ffff:{hextet1}:{hextet2}"
    six_to_four = f"2002:{hextet1}:{hextet2}::"

    return {
        "success": True,
        "ipv4": str(v4),
        "ipv4Mapped": mapped_short,
        "ipv4MappedHex": mapped_hex,
        "expanded": mapped_expanded,
        "sixToFour": six_to_four,
        "isPrivate": v4.is_private,
    }
