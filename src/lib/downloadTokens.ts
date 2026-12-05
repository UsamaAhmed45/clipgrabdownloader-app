import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

interface TokenEntry {
  url: string;
  filename: string;
  expiresAt: number;
  // Sent as the Referer header when the file is actually streamed (see
  // src/app/api/download/file/route.ts). Several platforms' CDNs —
  // YouTube's especially — reject a file request without a Referer that
  // matches the platform's own site.
  referer?: string;
  // Extra headers the CDN requires (cookies from the extraction session).
  headers?: Record<string, string>;
}

/**
 * STATELESS, ENCRYPTED download tokens.
 *
 * The previous version kept tokens in an in-memory Map. That works on a
 * single local server but breaks on Vercel: `/api/download` and
 * `/api/download/file` are separate serverless functions that run on
 * separate instances, so a token created by one was usually unknown to
 * the other — every download failed with "This download link expired".
 *
 * Now the token itself carries the data, encrypted with AES-256-GCM:
 *  - any instance can decode it (no shared store needed),
 *  - the client still never sees the raw upstream URL (it's encrypted),
 *  - it can't be forged or edited (GCM authentication tag), so the file
 *    route still can't be abused as an open proxy.
 *
 * Set DOWNLOAD_TOKEN_SECRET (any long random string) in Vercel's
 * environment variables. Without it a fallback key is derived from
 * stable project values, which works but is less secret.
 */
const TTL_MS = 30 * 60 * 1000;
<<<<<<< HEAD

function getKey(): Buffer {
  const secret =
    process.env.DOWNLOAD_TOKEN_SECRET ||
    `clipgrab-fallback:${process.env.VERCEL_PROJECT_ID ?? ""}:${process.env.SITE_URL ?? ""}`;
  return createHash("sha256").update(secret).digest();
}

const ALLOWED_HEADER_NAMES = new Set(["cookie", "user-agent", "referer", "origin", "accept", "accept-language"]);

export function createDownloadToken(
  url: string,
  filename: string,
  referer?: string,
  headers?: Record<string, string>
): string {
  const safeHeaders = headers
    ? Object.fromEntries(Object.entries(headers).filter(([k, v]) => ALLOWED_HEADER_NAMES.has(k.toLowerCase()) && typeof v === "string"))
    : undefined;
  const payload: TokenEntry = {
    url,
    filename,
    expiresAt: Date.now() + TTL_MS,
    referer,
    ...(safeHeaders && Object.keys(safeHeaders).length ? { headers: safeHeaders } : {}),
  };
=======

function getKey(): Buffer {
  const secret =
    process.env.DOWNLOAD_TOKEN_SECRET ||
    `clipgrab-fallback:${process.env.VERCEL_PROJECT_ID ?? ""}:${process.env.SITE_URL ?? ""}`;
  return createHash("sha256").update(secret).digest();
}

export function createDownloadToken(url: string, filename: string, referer?: string): string {
  const payload: TokenEntry = { url, filename, expiresAt: Date.now() + TTL_MS, referer };
>>>>>>> 9239d4af5d85b3d50262d8da4a694b1e0eb49d2b
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(payload), "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString("base64url");
}

export function resolveDownloadToken(token: string): TokenEntry | null {
  try {
    const raw = Buffer.from(token, "base64url");
    if (raw.length < 29) return null;
    const iv = raw.subarray(0, 12);
    const tag = raw.subarray(12, 28);
    const data = raw.subarray(28);
    const decipher = createDecipheriv("aes-256-gcm", getKey(), iv);
    decipher.setAuthTag(tag);
    const json = Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
    const entry = JSON.parse(json) as TokenEntry;
    if (typeof entry.url !== "string" || typeof entry.filename !== "string") return null;
    if (typeof entry.expiresAt !== "number" || entry.expiresAt < Date.now()) return null;
    return entry;
  } catch {
    // Tampered, truncated, or encrypted with a different key.
    return null;
  }
}
