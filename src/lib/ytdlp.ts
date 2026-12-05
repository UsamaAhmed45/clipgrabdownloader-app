import { spawn } from "node:child_process";

export interface YtDlpFormat {
  formatId: string;
  ext: string;
  quality: string;
  hasVideo: boolean;
  hasAudio: boolean;
  filesize?: number;
  url: string;
  headers?: Record<string, string>;
}

export interface YtDlpResult {
  title: string;
  thumbnail?: string;
  uploader?: string;
  formats: YtDlpFormat[];
}

// Override with the full path to the binary via YTDLP_PATH if it's not on
// the server's PATH (see README "Free built-in extraction (yt-dlp)").
const YTDLP_BIN = process.env.YTDLP_PATH || "yt-dlp";
const TIMEOUT_MS = 15_000;

interface RawFormat {
  format_id?: string;
  ext?: string;
  format_note?: string;
  resolution?: string;
  vcodec?: string;
  acodec?: string;
  filesize?: number;
  filesize_approx?: number;
  url?: string;
}

/**
 * Spawns the yt-dlp binary against a single, already-validated URL and
 * parses its JSON metadata output (`-j`). This shells out to the
 * well-established, actively maintained open-source yt-dlp project rather
 * than reimplementing any platform-specific extraction logic here.
 *
 * The URL is always passed as a discrete argv entry (never interpolated
 * into a shell string), so there's no command-injection surface even
 * though the input ultimately comes from the person using the site.
 */
export function extractWithYtDlp(url: string): Promise<YtDlpResult> {
  return new Promise((resolve, reject) => {
    const args = ["-j", "--no-warnings", "--no-playlist", "-f", "best[acodec!=none][vcodec!=none]/best", url];
    const child = spawn(/* turbopackIgnore: true */ YTDLP_BIN, args, { timeout: TIMEOUT_MS });

    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));

    child.on("error", (err) => {
      const code = (err as NodeJS.ErrnoException).code;
      if (code === "ENOENT") {
        reject(new Error("YTDLP_NOT_INSTALLED"));
      } else {
        reject(err);
      }
    });

    child.on("close", (code) => {
      if (code !== 0 || !stdout.trim()) {
        reject(new Error(stderr.trim() || "yt-dlp exited without output."));
        return;
      }
      try {
        const data = JSON.parse(stdout);
        const rawFormats: RawFormat[] = Array.isArray(data.formats) ? data.formats : [];

        const formats: YtDlpFormat[] = rawFormats
          // Only progressive formats (both video+audio in one file) or
          // audio-only formats — anything video-only would need an ffmpeg
          // mux step this scaffold deliberately doesn't add (see README).
          .filter((f) => f.url && (f.vcodec !== "none" || f.acodec !== "none"))
          .filter((f) => f.acodec && f.acodec !== "none" && f.vcodec && f.vcodec !== "none")
          .filter((f) => !/\.m3u8(\?|$)/i.test(f.url ?? ""))
          .map((f) => ({
            formatId: f.format_id ?? "unknown",
            ext: f.ext ?? "mp4",
            quality: f.format_note || f.resolution || (f.vcodec === "none" ? "audio" : "video"),
            hasVideo: f.vcodec !== "none" && !!f.vcodec,
            hasAudio: f.acodec !== "none" && !!f.acodec,
            filesize: f.filesize ?? f.filesize_approx,
            url: f.url as string,
          }));

        // The format yt-dlp itself selected (-f above) goes first.
        if (typeof data.url === "string" && !formats.some((f) => f.url === data.url)) {
          formats.unshift({
            formatId: "default",
            ext: data.ext ?? "mp4",
            quality: data.height ? `${data.height}p` : "default",
            hasVideo: true,
            hasAudio: true,
            url: data.url,
          });
        }

        resolve({
          title: typeof data.title === "string" ? data.title : "video",
          thumbnail: typeof data.thumbnail === "string" ? data.thumbnail : undefined,
          formats,
        });
      } catch {
        reject(new Error("Couldn't parse yt-dlp's output for this link."));
      }
    });
  });
}

/**
 * Calls the Vercel Python Function at /api/ytdlp-extract.py instead of
 * spawning a local yt-dlp binary — this is what actually works once
 * deployed, since a standard Node.js serverless function on Vercel can't
 * reliably shell out to a separate binary the way extractWithYtDlp above
 * does locally. See README "yt-dlp on Vercel" for the full context on
 * why there are two separate code paths for the same underlying tool.
 *
 * This is an internal call — same deployment, not a public API contract
 * — so it's fine for it to be a plain fetch with no auth: nothing outside
 * this app is meant to call it directly, and it does the exact same
 * validated extraction work the Node-side adapters already gate behind
 * validateLink.ts before ever reaching this point.
 */
export async function extractWithYtDlpApi(url: string): Promise<YtDlpResult> {
  const base = (process.env.SITE_URL || "").replace(/\/+$/, "");
  if (!base) throw new Error("SITE_URL not set");
  // Vercel serves api/ytdlp-extract.py at /api/ytdlp-extract (no ".py").
  const endpoint = `${base}/api/ytdlp-extract?url=${encodeURIComponent(url)}`;

  // Kept short so that if this fails, the adapter still has time left to
  // fall back to btch-downloader inside the 25s extraction budget.
  const res = await fetch(endpoint, { signal: AbortSignal.timeout(12_000) });
  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new Error(`yt-dlp API not available (HTTP ${res.status})`);
  }
  const data = await res.json();

  if (!res.ok) {
    throw new Error(typeof data?.error === "string" ? data.error : "yt-dlp API extraction failed.");
  }

  return {
    title: typeof data.title === "string" ? data.title : "video",
    thumbnail: typeof data.thumbnail === "string" ? data.thumbnail : undefined,
    uploader: typeof data.uploader === "string" ? data.uploader : undefined,
    formats: Array.isArray(data.formats) ? data.formats : [],
  };
}

/** Converts a yt-dlp result into the shape every adapter returns. */
export function ytDlpToMedia(r: YtDlpResult, fallbackTitle: string) {
  const formats = r.formats
    .filter((f) => f.hasVideo)
    .slice(0, 3)
    .map((f, i) => ({
      label: `${f.quality && !["original", "default", "unknown"].includes(f.quality) ? f.quality : i === 0 ? "Best quality" : "Alternate"} · ${(f.ext || "mp4").toUpperCase()}`,
      url: f.url,
      ext: f.ext || "mp4",
      headers: f.headers,
    }));
  return {
    title: r.title && r.title !== "video" ? r.title : fallbackTitle,
    thumbnail: r.thumbnail,
    author: r.uploader,
    formats,
  };
}

/**
 * Tries every available yt-dlp path in order, returning the first one
 * that actually finds a format — never throws itself, just resolves to
 * null when nothing worked, so callers can fall through to their own
 * original extraction method:
 *   1. A local yt-dlp binary (works when running locally with it
 *      installed — see README "Free built-in extraction (yt-dlp)")
 *   2. The Vercel Python Function at /api/ytdlp-extract.py (works once
 *      deployed — see README "yt-dlp on Vercel")
 * Both exist because they solve different deployment shapes for the
 * exact same underlying tool, not because one replaced the other.
 */
export async function tryYtDlp(url: string): Promise<YtDlpResult | null> {
  // On Vercel there is no local yt-dlp binary — skip straight to the API.
  if (!process.env.VERCEL) try {
    const result = await extractWithYtDlp(url);
    if (result.formats.length > 0) return result;
  } catch {
    // Binary not installed, or a genuine extraction failure — either
    // way, try the next method rather than giving up here.
  }

  try {
    const result = await extractWithYtDlpApi(url);
    if (result.formats.length > 0) return result;
  } catch {
    // The Python function isn't deployed (local dev without `vercel
    // dev`), or it genuinely failed — the caller's own fallback method
    // is what runs next.
  }

  return null;
}
