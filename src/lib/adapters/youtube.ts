import { youtube } from "btch-downloader";
import type { ExtractedFormat, ExtractedMedia } from "./types";
import { tryYtDlp, ytDlpToMedia } from "../ytdlp";

export async function extractYouTube(url: string): Promise<ExtractedMedia> {
  const formats: ExtractedFormat[] = [];
  let res: Awaited<ReturnType<typeof youtube>> | null = null;
  try {
    res = await youtube(url);
    if (res?.mp4) formats.push({ label: "Video · MP4", url: res.mp4, ext: "mp4" });
    if (res?.mp3) formats.push({ label: "Audio only · MP3", url: res.mp3, ext: "mp3" });
  } catch {
    // fall through
  }

  if (formats.length === 0) {
    const yt = await tryYtDlp(url);
    if (yt) {
      const media = ytDlpToMedia(yt, "YouTube video");
      if (media.formats.length > 0) return media;
    }
    // Live test (Dec 2026): YouTube answers every request from Vercel's
    // datacenter IPs with "Sign in to confirm you're not a bot", and the
    // btch-downloader backend returns nothing. Surface that clearly.
    throw new Error("YOUTUBE_BLOCKED");
  }
  if (!res) throw new Error("NOT_FOUND");
  return {
    title: res.title ?? "YouTube video",
    formats,
    author: res.author || undefined,
    thumbnail: res.thumbnail || undefined,
  };
}
