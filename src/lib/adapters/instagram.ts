import { igdl } from "btch-downloader";
import type { ExtractedMedia } from "./types";
import { guessExt } from "./types";
import { tryYtDlp, ytDlpToMedia } from "../ytdlp";

/**
 * Live test from Vercel's network: yt-dlp answered in ~2s with a direct
 * Instagram CDN file; btch-downloader took 17-30s and sometimes timed out.
 * So yt-dlp goes first, btch-downloader is the fallback.
 */
export async function extractInstagram(url: string): Promise<ExtractedMedia> {
  const yt = await tryYtDlp(url);
  if (yt) {
    const media = ytDlpToMedia(yt, "Instagram video");
    if (media.formats.length > 0) return media;
  }

  const res = await igdl(url);
  const items = res.result ?? [];
  if (items.length === 0) throw new Error("NOT_FOUND");

  const formats = items.map((item, i) => ({
    label: items.length > 1 ? `Item ${i + 1}` : "Original quality",
    url: item.url,
    ext: guessExt(item.url, "mp4"),
  }));
  return { title: "Instagram media", formats, thumbnail: items[0]?.thumbnail || undefined };
}
