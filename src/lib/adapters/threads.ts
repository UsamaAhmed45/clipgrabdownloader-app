import { threads } from "btch-downloader";
import type { ExtractedMedia } from "./types";

export async function extractThreads(url: string): Promise<ExtractedMedia> {
  let post: Awaited<ReturnType<typeof threads>>["result"] | undefined;
  try {
    const res = await threads(url);
    post = res.result;
  } catch {
    post = undefined;
  }
  if (!post || (!post.video && !post.image)) {
    // btch-downloader's Threads backend returned "Failed request!" in the
    // live test; fall back to reading the public post page directly.
    const fromPage = await fromThreadsPage(url);
    if (fromPage) return fromPage;
    throw new Error("NOT_FOUND");
  }

  if (post.type === "video" && post.video) {
    return {
      title: "Threads post",
      formats: [{ label: "Video · MP4", url: post.video, ext: "mp4" }],
      thumbnail: post.image || undefined,
    };
  }
  if (post.image) {
    return { title: "Threads post", formats: [{ label: "Image · JPG", url: post.image, ext: "jpg" }] };
  }

  throw new Error("NOT_FOUND");
}

/**
 * Reads the public Threads post page and pulls out the video (or image)
 * the page itself embeds for viewers. Public posts only — the page is the
 * same one anyone sees without logging in.
 */
async function fromThreadsPage(url: string): Promise<ExtractedMedia | null> {
  try {
    const pageUrl = url.replace("threads.net", "threads.com");
    const res = await fetch(pageUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const unescape = (s: string) => s.replace(/\\\//g, "/").replace(/\\u0026/g, "&").replace(/&amp;/g, "&");
    const video = html.match(/"video_versions":\[\{[^\]]*?"url":"([^"]+)"/)?.[1] ?? html.match(/https:\\?\/\\?\/[^"\s]+?\.mp4[^"\s]*/)?.[0];
    const ogImage = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
    const title = html.match(/<meta property="og:title" content="([^"]+)"/)?.[1];
    if (video) {
      return {
        title: title ? unescape(title) : "Threads post",
        formats: [{ label: "Video · MP4", url: unescape(video), ext: "mp4" }],
        thumbnail: ogImage ? unescape(ogImage) : undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}
