import { twitter } from "btch-downloader";
import type { ExtractedFormat, ExtractedMedia } from "./types";
import { tryYtDlp, ytDlpToMedia } from "../ytdlp";

/**
 * Live test from Vercel's network: btch-downloader returned the 1080p and
 * 720p MP4s from video.twimg.com in under a second, so it goes first;
 * yt-dlp (also working) is the fallback.
 */
export async function extractX(url: string): Promise<ExtractedMedia> {
  try {
    const res = await twitter(url);
    const raw = res as unknown as { title?: string; url?: unknown };
    const urls: string[] = [];
    if (typeof raw.url === "string") urls.push(raw.url);
    else if (Array.isArray(raw.url)) {
      for (const item of raw.url) {
        if (typeof item === "string") urls.push(item);
        else if (item && typeof item === "object") {
          const o = item as { hd?: string; sd?: string; url?: string };
          [o.hd, o.sd, o.url].forEach((u) => u && urls.push(u));
        }
      }
    }
    const formats: ExtractedFormat[] = [...new Set(urls)]
      .filter((u) => !/\.m3u8(\?|$)/i.test(u))
      .slice(0, 3)
      .map((u) => {
        const res = u.match(/\/(\d{3,4})x(\d{3,4})\//);
        const height = res ? Math.min(Number(res[1]), Number(res[2])) : null;
        return { label: height ? `${height}p · MP4` : "Video · MP4", url: u, ext: "mp4" };
      });
    if (formats.length > 0) return { title: raw.title || "X video", formats };
  } catch {
    // fall through
  }

  const yt = await tryYtDlp(url);
  if (yt) {
    const media = ytDlpToMedia(yt, "X video");
    if (media.formats.length > 0) return media;
  }
  throw new Error("NOT_FOUND");
}
