/**
 * Lightweight, client-safe link helpers (no platform content imported, so
 * it adds almost nothing to the browser bundle). The server still does the
 * authoritative check in validateLink.ts.
 */

/**
 * People paste all sorts of things: "instagram.com/reel/x" with no scheme,
 * or TikTok's share text ("Check out this video! https://vm.tiktok.com/…").
 * Pull the first link out and make sure it has a scheme.
 */
export function extractLinkFromText(raw: string): string {
  const text = raw.trim();
  const match = text.match(/https?:\/\/[^\s<>"']+/i);
  if (match) return match[0].replace(/[),.!?]+$/, "");
  const bare = text.match(/(?:[a-z0-9-]+\.)+[a-z]{2,}\/[^\s<>"']*/i);
  if (bare) return `https://${bare[0].replace(/[),.!?]+$/, "")}`;
  return text;
}

const PLATFORM_HOSTS: Array<[RegExp, string]> = [
  [/(^|\.)instagram\.com$|^instagr\.am$/, "Instagram"],
  [/(^|\.)tiktok\.com$/, "TikTok"],
  [/(^|\.)facebook\.com$|^fb\.watch$/, "Facebook"],
  [/(^|\.)youtube\.com$|^youtu\.be$/, "YouTube"],
  [/(^|\.)(x|twitter)\.com$/, "X"],
  [/(^|\.)pinterest\.[a-z.]+$|^pin\.it$/, "Pinterest"],
  [/(^|\.)threads\.(net|com)$/, "Threads"],
  [/(^|\.)reddit\.com$|(^|\.)redd\.it$/, "Reddit"],
];

/** Returns { url, platform } if the text contains a supported video link. */
export function detectSupportedLink(raw: string | null | undefined): { url: string; platform: string } | null {
  if (!raw || raw.length > 2000) return null;
  const candidate = extractLinkFromText(raw);
  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    const host = url.hostname.toLowerCase();
    const hit = PLATFORM_HOSTS.find(([re]) => re.test(host));
    if (!hit) return null;
    // A bare homepage/profile root isn't a video.
    if (url.pathname.replace(/\/+$/, "") === "" && !/^(youtu\.be|fb\.watch|pin\.it|redd\.it)$/.test(host)) return null;
    return { url: url.toString(), platform: hit[1] };
  } catch {
    return null;
  }
}
