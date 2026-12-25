"""
Shared SSRF protection, public URL/IP validation, safe redirect-hopping HTTP fetcher,
and sliding-window rate limiter for SEO & Networking diagnostics.
"""
import ipaddress
import socket
import threading
import time
from collections import defaultdict, deque
from typing import Dict, List, Optional, Tuple
from urllib.parse import urljoin, urlparse

import httpx
from fastapi import HTTPException, Request

MAX_REDIRECTS = 5
REQUEST_TIMEOUT_SEC = 8.0
MAX_RESPONSE_BYTES = 2 * 1024 * 1024  # 2 MB
USER_AGENT = "AllToolsBot/2.0 (+https://www.alltools.org; diagnostics)"

_CGNAT_NET = ipaddress.ip_network("100.64.0.0/10")


class SlidingWindowRateLimiter:
    def __init__(self, max_requests: int = 30, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: Dict[str, deque] = defaultdict(deque)
        self._lock = threading.Lock()

    def check(self, client_key: str):
        now = time.monotonic()
        cutoff = now - self.window_seconds
        with self._lock:
            q = self._hits[client_key]
            while q and q[0] < cutoff:
                q.popleft()
            if len(q) >= self.max_requests:
                raise HTTPException(
                    status_code=429,
                    detail="Rate limit exceeded. Please wait a moment before making more diagnostic requests.",
                )
            q.append(now)


rate_limiter = SlidingWindowRateLimiter(max_requests=40, window_seconds=60)


def enforce_rate_limit(request: Optional[Request]):
    if request is None:
        return
    ip = request.client.host if request.client else "unknown"
    rate_limiter.check(ip)


def _is_blocked_ip(ip_obj) -> bool:
    # Unwrap IPv4-mapped IPv6 addresses (e.g. ::ffff:127.0.0.1)
    if isinstance(ip_obj, ipaddress.IPv6Address) and ip_obj.ipv4_mapped is not None:
        ip_obj = ip_obj.ipv4_mapped

    if (
        ip_obj.is_private
        or ip_obj.is_loopback
        or ip_obj.is_link_local
        or ip_obj.is_multicast
        or ip_obj.is_reserved
        or ip_obj.is_unspecified
    ):
        return True
    if isinstance(ip_obj, ipaddress.IPv4Address) and ip_obj in _CGNAT_NET:
        return True
    return False


def validate_hostname_public(hostname: str, port: Optional[int] = None) -> List[str]:
    clean = (hostname or "").strip().rstrip(".")
    if not clean or len(clean) > 253:
        raise HTTPException(status_code=400, detail="Invalid hostname.")
    if clean.lower() in ("localhost", "localhost.localdomain") or clean.lower().endswith(".local"):
        raise HTTPException(status_code=400, detail="Localhost and .local hostnames are blocked for security.")

    # Direct IP literal check
    try:
        ip_lit = ipaddress.ip_address(clean.strip("[]"))
        if _is_blocked_ip(ip_lit):
            raise HTTPException(status_code=400, detail="Private, loopback, or reserved IP addresses are disallowed.")
        return [str(ip_lit)]
    except ValueError:
        pass

    try:
        infos = socket.getaddrinfo(clean, port or 443, type=socket.SOCK_STREAM)
    except socket.gaierror:
        raise HTTPException(status_code=400, detail=f"Could not resolve hostname '{clean}'.")

    resolved_ips: List[str] = []
    for info in infos:
        ip_str = info[4][0].split("%")[0]
        try:
            ip_obj = ipaddress.ip_address(ip_str)
        except ValueError:
            continue
        if _is_blocked_ip(ip_obj):
            raise HTTPException(
                status_code=400,
                detail="Target resolves to a private, loopback, or reserved IP address and was blocked.",
            )
        if ip_str not in resolved_ips:
            resolved_ips.append(ip_str)

    if not resolved_ips:
        raise HTTPException(status_code=400, detail=f"No public IP addresses found for '{clean}'.")
    return resolved_ips


def validate_public_url(raw_url: str, *, allow_custom_ports: bool = False) -> Tuple[str, str, int, List[str]]:
    url = (raw_url or "").strip()
    if not url:
        raise HTTPException(status_code=400, detail="URL is required.")
    if not url.startswith(("http://", "https://")):
        url = "https://" + url

    parsed = urlparse(url)
    if parsed.scheme.lower() not in ("http", "https"):
        raise HTTPException(status_code=400, detail="Only http:// and https:// URLs are allowed.")
    if parsed.username or parsed.password:
        raise HTTPException(status_code=400, detail="URLs containing credentials are not permitted.")
    if not parsed.hostname:
        raise HTTPException(status_code=400, detail="Invalid URL: missing hostname.")

    port = parsed.port or (443 if parsed.scheme.lower() == "https" else 80)
    if not allow_custom_ports and port not in (80, 443):
        raise HTTPException(status_code=400, detail="Only standard HTTP (80) and HTTPS (443) ports are allowed.")

    ips = validate_hostname_public(parsed.hostname, port)
    return parsed.geturl(), parsed.hostname, port, ips


def safe_fetch_url(
    raw_url: str,
    *,
    method: str = "GET",
    max_bytes: int = MAX_RESPONSE_BYTES,
    timeout: float = REQUEST_TIMEOUT_SEC,
    allow_redirects: bool = True,
) -> dict:
    """
    SSRF-safe HTTP fetcher with manual redirect validation, strict timeout,
    and streaming byte size enforcement.
    """
    current_url, hostname, _, _ = validate_public_url(raw_url)
    redirect_chain = []
    start_ts = time.perf_counter()

    try:
        with httpx.Client(
            timeout=httpx.Timeout(timeout),
            follow_redirects=False,
            http2=True,
            headers={"User-Agent": USER_AGENT, "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"},
        ) as client:
            for hop in range(MAX_REDIRECTS + 1):
                validate_public_url(current_url)
                t0 = time.perf_counter()
                with client.stream(method, current_url) as resp:
                    hop_ms = round((time.perf_counter() - t0) * 1000, 1)
                    headers_dict = {k.lower(): v for k, v in resp.headers.items()}
                    http_version = getattr(resp, "http_version", "HTTP/1.1")

                    is_redirect = resp.status_code in (301, 302, 303, 307, 308) and "location" in headers_dict
                    redirect_chain.append({
                        "hop": hop + 1,
                        "url": current_url,
                        "status": resp.status_code,
                        "httpVersion": http_version,
                        "elapsedMs": hop_ms,
                        "location": headers_dict.get("location"),
                    })

                    if is_redirect and allow_redirects:
                        if hop == MAX_REDIRECTS:
                            raise HTTPException(status_code=400, detail=f"Exceeded maximum redirects ({MAX_REDIRECTS}).")
                        next_url = urljoin(current_url, headers_dict["location"])
                        current_url, _, _, _ = validate_public_url(next_url)
                        continue

                    chunks = []
                    total_bytes = 0
                    truncated = False
                    if method.upper() != "HEAD":
                        for chunk in resp.iter_bytes():
                            if total_bytes + len(chunk) > max_bytes:
                                remain = max_bytes - total_bytes
                                if remain > 0:
                                    chunks.append(chunk[:remain])
                                    total_bytes += remain
                                truncated = True
                                break
                            chunks.append(chunk)
                            total_bytes += len(chunk)

                    raw_bytes = b"".join(chunks)
                    content_length_hdr = headers_dict.get("content-length")
                    total_elapsed_ms = round((time.perf_counter() - start_ts) * 1000, 1)

                    return {
                        "initialUrl": raw_url,
                        "finalUrl": current_url,
                        "statusCode": resp.status_code,
                        "httpVersion": http_version,
                        "headers": headers_dict,
                        "bodyBytes": raw_bytes,
                        "sizeBytes": int(content_length_hdr) if content_length_hdr and content_length_hdr.isdigit() else total_bytes,
                        "downloadedBytes": total_bytes,
                        "truncated": truncated,
                        "elapsedMs": total_elapsed_ms,
                        "redirectChain": redirect_chain,
                    }
    except HTTPException:
        raise
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="Target website timed out.")
    except httpx.HTTPError as e:
        raise HTTPException(status_code=502, detail=f"Connection error while fetching URL: {type(e).__name__}")
