import { ttdl } from "btch-downloader";
import type { ExtractedFormat, ExtractedMedia } from "./types";
import { tryYtDlp, ytDlpToMedia } from "../ytdlp";

interface TikwmResponse {
  code?: number;
  data?: {
    title?: string;
    cover?: string;
    play?: string;
    hdplay?: string;
    wmplay?: string;
    music?: string;
    images?: string[];
    author?: { nickname?: string; unique_id?: string };
  };
}

/**
 * Live test from Vercel's network (Dec 2026):
 *  - btch-downloader's TikTok endpoint returned an empty result,
 *  - yt-dlp found the video but TikTok's CDN refused the file (403),
 *  - tikwm.com's public API returned working no-watermark HD video + MP3.
 * So tikwm goes first.
 */
async function fromTikwm(url: string): Promise<ExtractedMedia | null> {
  try {
    const res = await fetch(`https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`, {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36" },
      signal: AbortSignal.timeout(12_000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as TikwmResponse;
    const d = json.data;
    if (json.code !== 0 || !d) return null;

    const abs = (u?: string) => (u ? (u.startsWith("http") ? u : `https://www.tikwm.com${u}`) : undefined);
    const formats: ExtractedFormat[] = [];
    const hd = abs(d.hdplay);
    const sd = abs(d.play);
    if (hd) formats.push({ label: "HD · No watermark", url: hd, ext: "mp4" });
    if (sd && sd !== hd) formats.push({ label: "SD · No watermark", url: sd, ext: "mp4" });
    // Photo slideshows: offer the images.
    if (formats.length === 0 && d.images?.length) {
      d.images.slice(0, 4).forEach((img, i) => formats.push({ label: `Photo ${i + 1}`, url: img, ext: "jpg" }));
    }
    const music = abs(d.music);
    if (music) formats.push({ label: "Audio only · MP3", url: music, ext: "mp3" });
    if (formats.length === 0) return null;

    return {
      title: d.title?.trim() || "TikTok video",
      formats,
      thumbnail: abs(d.cover),
      author: d.author?.nickname || (d.author?.unique_id ? `@${d.author.unique_id}` : undefined),
    };
  } catch {
    return null;
  }
}

export async function extractTikTok(url: string): Promise<ExtractedMedia> {
  const tikwm = await fromTikwm(url);
  if (tikwm) return tikwm;

  try {
    const res = await ttdl(url);
    const formats: ExtractedFormat[] = [];
    (res.video ?? []).forEach((u, i) =>
      formats.push({ label: (res.video?.length ?? 0) > 1 ? `Video ${i + 1} (no watermark)` : "Video (no watermark)", url: u, ext: "mp4" })
    );
    (res.audio ?? []).forEach((u, i) =>
      formats.push({ label: (res.audio?.length ?? 0) > 1 ? `Audio ${i + 1}` : "Audio only", url: u, ext: "mp3" })
    );
    if (formats.length > 0) return { title: res.title ?? "TikTok video", formats, thumbnail: res.thumbnail || undefined };
  } catch {
    // fall through to yt-dlp
  }

  // yt-dlp result includes the cookies TikTok's CDN wants with the file request.
  const yt = await tryYtDlp(url);
  if (yt) {
    const media = ytDlpToMedia(yt, "TikTok video");
    if (media.formats.length > 0) return media;
  }
  throw new Error("NOT_FOUND");
}
