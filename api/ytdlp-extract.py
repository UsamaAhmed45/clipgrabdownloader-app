"""
Vercel Python Function: runs yt-dlp as a library and returns the direct
media URL(s) for one public video link, plus any HTTP headers/cookies the
CDN needs to serve the file. Served by Vercel at /api/ytdlp-extract.

In live tests from Vercel's network (Dec 2026) yt-dlp was the fastest and
most reliable extractor for Instagram (~2s), Facebook (~1s) and X (~1s).
YouTube blocks datacenter IPs ("Sign in to confirm you're not a bot"), so
it is not expected to work for YouTube from here.
"""

import json
import re
from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

import yt_dlp

# Only real platform hosts — this endpoint is publicly reachable, so it must
# not become a general-purpose fetcher for arbitrary URLs.
ALLOWED_HOST = re.compile(
    r"(^|\.)(instagram\.com|instagr\.am|facebook\.com|fb\.watch|tiktok\.com|"
    r"youtube\.com|youtu\.be|x\.com|twitter\.com|pinterest\.[a-z.]+|pin\.it|"
    r"threads\.net|threads\.com|reddit\.com|redd\.it)$"
)

PASS_HEADERS = {"user-agent", "referer", "origin", "accept", "accept-language", "cookie"}


def _headers_for(fmt: dict, info: dict) -> dict:
    headers = dict(fmt.get("http_headers") or info.get("http_headers") or {})
    cookies = fmt.get("cookies") or info.get("cookies")
    if cookies:
        headers["Cookie"] = cookies
    return {k: v for k, v in headers.items() if k.lower() in PASS_HEADERS and isinstance(v, str)}


def extract_info(url: str) -> dict:
    ydl_opts = {
        "quiet": True,
        "no_warnings": True,
        "noplaylist": True,
        "socket_timeout": 10,
        # Only formats that are already one complete file (video+audio) —
        # nothing here merges separate streams with ffmpeg.
        "format": "best[acodec!=none][vcodec!=none]/best",
    }
    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(url, download=False)

    if info.get("_type") == "playlist" and info.get("entries"):
        info = next((e for e in info["entries"] if e), info)

    formats = []
    seen = set()
    candidates = [info] + list(reversed(info.get("formats") or []))
    for f in candidates:
        u = f.get("url")
        if not u or u in seen or ".m3u8" in u or f.get("protocol", "https").startswith("m3u8"):
            continue
        has_v = f.get("vcodec") not in (None, "none")
        has_a = f.get("acodec") not in (None, "none")
        # Keep only complete files; if codecs are unknown (some extractors
        # don't report them) trust the selected top-level entry.
        if f is not info and not (has_v and has_a):
            continue
        seen.add(u)
        height = f.get("height")
        formats.append(
            {
                "formatId": f.get("format_id", "default"),
                "ext": f.get("ext") or "mp4",
                "quality": f"{height}p" if height else (f.get("format_note") or "original"),
                "hasVideo": has_v or f is info,
                "hasAudio": has_a or f is info,
                "url": u,
                "headers": _headers_for(f, info),
            }
        )
        if len(formats) >= 3:
            break

    return {
        "title": info.get("title") or info.get("description") or "video",
        "thumbnail": info.get("thumbnail"),
        "uploader": info.get("uploader"),
        "formats": formats,
    }


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        query = parse_qs(urlparse(self.path).query)
        url = query.get("url", [None])[0]

        if not url:
            self._send_json({"error": "Missing url parameter."}, status=400)
            return
        host = (urlparse(url).hostname or "").lower()
        if not ALLOWED_HOST.search(host):
            self._send_json({"error": "Unsupported host."}, status=400)
            return

        try:
            self._send_json(extract_info(url), status=200)
        except Exception as err:  # noqa: BLE001 — never leak a traceback
            self._send_json({"error": f"yt-dlp extraction failed: {str(err)[:300]}"}, status=502)

    def _send_json(self, payload: dict, status: int):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)
