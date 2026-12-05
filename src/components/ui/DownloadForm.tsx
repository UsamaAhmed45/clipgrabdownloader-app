"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type DragEvent, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { isInsideAndroidApp } from "@/lib/androidBridge";
import { normalizeSubmittedUrl } from "@/lib/urlNormalize";
import { detectSupportedLink } from "@/lib/detectLink";
import {
  MAX_CONCURRENT_DOWNLOADS,
  MAX_HISTORY_ENTRIES,
  createJobId,
  findDuplicateJob,
  nextWaitingJob,
  canStartDownload,
  type Job,
  type JobFormat,
} from "@/lib/downloadQueue";

interface DownloadFormProps {
  placeholder?: string;
}

interface HistoryEntry {
  title: string;
  platform: string;
  filename: string;
  timestamp: number;
  status: "completed" | "failed" | "cancelled";
}

const LOADING_MESSAGES = ["Reading the link…", "Talking to the source…", "Finding available formats…", "Almost there…"];
const MAX_AUTO_RETRIES = 2;
const HISTORY_STORAGE_KEY = "clipgrab-download-history";

function loadHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// History lives in localStorage and is read through useSyncExternalStore,
// so the server render (empty) and the client agree without a
// setState-in-effect re-render.
const EMPTY_HISTORY: HistoryEntry[] = [];
let historyCache: HistoryEntry[] | null = null;
const historyListeners = new Set<() => void>();

function getHistorySnapshot(): HistoryEntry[] {
  if (historyCache === null) historyCache = loadHistory();
  return historyCache;
}

function subscribeHistory(listener: () => void) {
  historyListeners.add(listener);
  return () => historyListeners.delete(listener);
}

function saveHistory(entries: HistoryEntry[]) {
  historyCache = entries.slice(0, MAX_HISTORY_ENTRIES);
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(historyCache));
  } catch {
    // Storage full or unavailable (private browsing, etc.) — history is a
    // nice-to-have, not worth surfacing an error for.
  }
  historyListeners.forEach((l) => l());
}

function detectCanShareFiles(): boolean {
  try {
    return (
      "canShare" in navigator &&
      navigator.canShare({ files: [new File([""], "test.mp4", { type: "video/mp4" })] })
    );
  } catch {
    return false;
  }
}
const noopSubscribe = () => () => {};

// Display-only, derived purely from the URL the person actually typed —
// not fetched, not fabricated, just the hostname reformatted for
// readability in the history list.
function guessPlatformLabel(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "").replace(/^m\./, "");
    const primary = host.split(".").slice(0, -1).join(".") || host;
    return primary.charAt(0).toUpperCase() + primary.slice(1);
  } catch {
    return "Link";
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function DownloadForm({ placeholder = "Paste your video link here" }: DownloadFormProps) {
  const [value, setValue] = useState("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [duplicateNotice, setDuplicateNotice] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [now, setNow] = useState(0);
<<<<<<< HEAD
  // A supported link found on the clipboard, offered as a one-tap download.
  const [clipboardSuggestion, setClipboardSuggestion] = useState<{ url: string; platform: string } | null>(null);
  const [pasteHint, setPasteHint] = useState<string | null>(null);
  const handledClipboardRef = useRef<Set<string>>(new Set());
=======
>>>>>>> 9239d4af5d85b3d50262d8da4a694b1e0eb49d2b
  const canShareFiles = useSyncExternalStore(noopSubscribe, detectCanShareFiles, () => false);
  const history = useSyncExternalStore(subscribeHistory, getHistorySnapshot, () => EMPTY_HISTORY);
  const lastBlobRef = useRef<{ blob: Blob; filename: string } | null>(null);
  const analyzeControllersRef = useRef<Map<string, AbortController>>(new Map());
  const downloadControllersRef = useRef<Map<string, AbortController>>(new Map());
  const jobsRef = useRef<Job[]>([]);
  jobsRef.current = jobs;

  // Loading copy advances with how long each job has been analyzing.
  const anyAnalyzing = jobs.some((j) => j.status === "analyzing");
  useEffect(() => {
    if (!anyAnalyzing) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [anyAnalyzing]);

  function loadingMessageFor(job: Job): string {
    const elapsed = now ? Math.max(0, now - job.createdAt) : 0;
    return LOADING_MESSAGES[Math.min(Math.floor(elapsed / 2200), LOADING_MESSAGES.length - 1)];
  }

  function updateJob(id: string, patch: Partial<Job>) {
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, ...patch } : j)));
  }

  function removeJob(id: string) {
    analyzeControllersRef.current.get(id)?.abort();
    setJobs((prev) => prev.filter((j) => j.id !== id));
  }

  /**
   * One tap: read the clipboard and, if it holds a supported video link,
   * start the download immediately. Anything else just fills the box.
   */
  async function handlePaste() {
    setPasteHint(null);
    try {
      const text = await navigator.clipboard.readText();
      const found = detectSupportedLink(text);
      if (found) {
        handledClipboardRef.current.add(found.url);
        setClipboardSuggestion(null);
        submitUrl(found.url);
        return;
      }
      if (text) {
        setValue(text.trim());
        setPasteHint("That doesn't look like a video link from a supported site.");
      } else {
        setPasteHint("Your clipboard is empty — copy a video link first.");
      }
    } catch {
      // Permission denied or unsupported (e.g. some in-app browsers).
      setPasteHint("Tap and hold the box, then choose Paste.");
      document.getElementById("video-link")?.focus();
    }
  }

  /** Paste from the keyboard / long-press menu: a valid link starts right away. */
  function handleInputPaste(event: React.ClipboardEvent<HTMLInputElement>) {
    const text = event.clipboardData.getData("text");
    const found = detectSupportedLink(text);
    if (!found) return; // let the normal paste happen
    event.preventDefault();
    handledClipboardRef.current.add(found.url);
    setClipboardSuggestion(null);
    submitUrl(found.url);
  }

  // Auto-detect: when the person returns to the page (or opens it) and the
  // browser has ALREADY granted clipboard access, peek at the clipboard and
  // offer any copied video link as a one-tap download. Browsers don't allow
  // reading the clipboard silently without that permission, so nothing
  // happens (no prompt, no error) until it's been granted once.
  useEffect(() => {
    let cancelled = false;
    async function check() {
      if (document.visibilityState !== "visible") return;
      try {
        const perm = await navigator.permissions?.query({ name: "clipboard-read" as PermissionName });
        if (!perm || perm.state !== "granted") return;
        const text = await navigator.clipboard.readText();
        const found = detectSupportedLink(text);
        if (cancelled || !found || handledClipboardRef.current.has(found.url)) return;
        if (jobsRef.current.some((j) => j.originalUrl === found.url)) return;
        setClipboardSuggestion(found);
      } catch {
        // Not supported (Firefox/Safari) or denied — the Paste button still works.
      }
    }
    void check();
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);

  function acceptSuggestion() {
    if (!clipboardSuggestion) return;
    handledClipboardRef.current.add(clipboardSuggestion.url);
    submitUrl(clipboardSuggestion.url);
    setClipboardSuggestion(null);
  }

  function dismissSuggestion() {
    if (clipboardSuggestion) handledClipboardRef.current.add(clipboardSuggestion.url);
    setClipboardSuggestion(null);
  }

  function handleClear() {
    setValue("");
    setDuplicateNotice(null);
  }

  function submitUrl(rawUrl: string) {
    const trimmed = rawUrl.trim();
    if (!trimmed) return;

    const duplicate = findDuplicateJob(jobsRef.current, trimmed);
    if (duplicate) {
      setDuplicateNotice(`This link is already in your queue (${duplicate.title ?? "analyzing…"}).`);
      return;
    }
    setDuplicateNotice(null);

    const id = createJobId();
    const newJob: Job = {
      id,
      originalUrl: trimmed,
      normalizedUrl: normalizeSubmittedUrl(trimmed),
      status: "analyzing",
      title: null,
      formats: [],
      selectedFormatToken: null,
      error: null,
      createdAt: Date.now(),
      completedAt: null,
      retryCount: 0,
      downloadProgress: null,
    };
    setJobs((prev) => [newJob, ...prev]);
    setValue("");
    void runAnalysis(id, trimmed);
  }

  async function runAnalysis(jobId: string, url: string) {
    const controller = new AbortController();
    analyzeControllersRef.current.set(jobId, controller);

    try {
      const res = await fetch("/api/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
        signal: controller.signal,
      });
      const data = await res.json();

      if (!res.ok) {
        updateJob(jobId, { status: "failed", error: data.error ?? "Something went wrong. Try again." });
        return;
      }
      if (data.status === "provider_not_configured" || data.status === "extraction_failed") {
        updateJob(jobId, { status: "failed", error: data.message });
        return;
      }
      if (data.status === "ready") {
        updateJob(jobId, {
          status: "ready",
          title: data.title ?? null,
          author: data.author ?? undefined,
          thumbnail: data.thumbnail ?? undefined,
          formats: data.formats ?? [],
        });
        return;
      }
      updateJob(jobId, { status: "failed", error: "Unexpected response. Try again." });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      updateJob(jobId, {
        status: "failed",
        error:
          err instanceof DOMException && err.name === "TimeoutError"
            ? "That took too long. The source may be slow right now — try again."
            : "Couldn't reach the server. Check your connection and try again.",
      });
    } finally {
      analyzeControllersRef.current.delete(jobId);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    submitUrl(value);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActive(false);
    const dropped = event.dataTransfer.getData("text/plain") || event.dataTransfer.getData("text/uri-list");
    if (dropped) setValue(dropped.trim());
  }

  // Supports a ?url= query param so a shared link (e.g. from the Android
  // app's share-sheet handler) pre-fills and auto-starts a job.
  const sharedUrlParam = useSearchParams().get("url");
  const autoSubmittedRef = useRef(false);
  useEffect(() => {
    if (!sharedUrlParam || autoSubmittedRef.current) return;
    autoSubmittedRef.current = true;
    submitUrl(decodeURIComponent(sharedUrlParam));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sharedUrlParam]);

  function maybeStartNext() {
    setJobs((prev) => {
      if (!canStartDownload(prev, MAX_CONCURRENT_DOWNLOADS)) return prev;
      const next = nextWaitingJob(prev);
      if (!next) return prev;
      void beginDownload(next.id, next.selectedFormatToken as string, next.formats);
      return prev.map((j) => (j.id === next.id ? { ...j, status: "downloading", downloadProgress: 0 } : j));
    });
  }

  function handleDownloadClick(job: Job, format: JobFormat) {
    if (job.status === "downloading") return;

    if (isInsideAndroidApp()) {
      // Plain navigation (not router.push) so Android DownloadManager catches it.
      window.location.assign(new URL(`/api/download/file?token=${encodeURIComponent(format.token)}`, window.location.origin).href);
      updateJob(job.id, { status: "completed", completedAt: Date.now(), selectedFormatToken: format.token });
      return;
    }

    // The concurrency check and the resulting state transition must
    // happen inside the SAME setJobs updater — reading jobsRef.current
    // and calling setJobs as two separate steps is a real race: several
    // clicks can fire in the same tick (e.g. starting every queued job's
    // download at once), and each would read the same stale "before any
    // of them started" snapshot, all conclude a slot is free, and all
    // start — exactly the bug this atomic version fixes (verified with a
    // real 3-clicks-at-once browser test).
    setJobs((prev) => {
      const canStart = canStartDownload(prev, MAX_CONCURRENT_DOWNLOADS);
      const updated = prev.map((j) =>
        j.id === job.id
          ? { ...j, selectedFormatToken: format.token, status: canStart ? ("downloading" as const) : ("ready" as const), downloadProgress: canStart ? 0 : null }
          : j
      );
      if (canStart) void beginDownload(job.id, format.token, job.formats);
      return updated;
    });
  }

  function handleCancelDownload(jobId: string) {
    downloadControllersRef.current.get(jobId)?.abort();
  }

  async function beginDownload(jobId: string, token: string, formats: JobFormat[], attempt = 0) {
    const controller = new AbortController();
    downloadControllersRef.current.set(jobId, controller);

    try {
      const res = await fetch(`/api/download/file?token=${encodeURIComponent(token)}`, { signal: controller.signal });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        if (res.status === 502 && attempt < MAX_AUTO_RETRIES) {
          await delay(600 * (attempt + 1));
          downloadControllersRef.current.delete(jobId);
          return beginDownload(jobId, token, formats, attempt + 1);
        }
        updateJob(jobId, {
          status: "failed",
          error: data?.error ?? "This link stopped working. Try again.",
          retryCount: attempt,
        });
        recordHistory(jobId, "failed");
        return;
      }

      const disposition = res.headers.get("content-disposition") ?? "";
      const filename = disposition.match(/filename="([^"]+)"/)?.[1] ?? "download";
      const contentType = res.headers.get("content-type") ?? "application/octet-stream";
      const totalStr = res.headers.get("content-length");
      const total = totalStr ? parseInt(totalStr, 10) : 0;

      let blob: Blob;
      if (res.body && total > 0) {
        const reader = res.body.getReader();
        const chunks: BlobPart[] = [];
        let received = 0;
        for (;;) {
          const { done, value: chunk } = await reader.read();
          if (done) break;
          chunks.push(chunk);
          received += chunk.length;
          updateJob(jobId, { downloadProgress: Math.min(99, Math.round((received / total) * 100)) });
        }
        blob = new Blob(chunks, { type: contentType });
      } else {
        blob = await res.blob();
      }

      lastBlobRef.current = { blob, filename };
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);

      updateJob(jobId, { status: "completed", downloadProgress: 100, completedAt: Date.now() });
      recordHistory(jobId, "completed", filename);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        updateJob(jobId, { status: "cancelled" });
        recordHistory(jobId, "cancelled");
      } else if (attempt < MAX_AUTO_RETRIES) {
        await delay(600 * (attempt + 1));
        downloadControllersRef.current.delete(jobId);
        return beginDownload(jobId, token, formats, attempt + 1);
      } else {
        updateJob(jobId, { status: "failed", error: "Couldn't download that file. Try again.", retryCount: attempt });
        recordHistory(jobId, "failed");
      }
    } finally {
      downloadControllersRef.current.delete(jobId);
      maybeStartNext();
    }
  }

  function recordHistory(jobId: string, status: HistoryEntry["status"], filename?: string) {
    const job = jobsRef.current.find((j) => j.id === jobId);
    if (!job) return;
    const entry: HistoryEntry = {
      title: job.title ?? "Untitled",
      platform: guessPlatformLabel(job.originalUrl),
      filename: filename ?? "—",
      timestamp: Date.now(),
      status,
    };
    saveHistory([entry, ...getHistorySnapshot()]);
  }

  function retryJob(job: Job) {
    if (job.formats.length === 0) {
      updateJob(job.id, { status: "analyzing", error: null, createdAt: Date.now() });
      void runAnalysis(job.id, job.originalUrl);
      return;
    }
    const token = job.selectedFormatToken ?? job.formats[0].token;
    if (!canStartDownload(jobsRef.current, MAX_CONCURRENT_DOWNLOADS)) {
      updateJob(job.id, { status: "ready", selectedFormatToken: token, error: null });
      return;
    }
    updateJob(job.id, { status: "downloading", downloadProgress: 0, error: null, selectedFormatToken: token });
    void beginDownload(job.id, token, job.formats);
  }

  async function handleSaveToGallery() {
    if (!lastBlobRef.current) return;
    const { blob, filename } = lastBlobRef.current;
    try {
      const file = new File([blob], filename, { type: blob.type });
      await navigator.share({ files: [file] });
    } catch {
      // Share sheet cancelled or unsupported — file's already saved via
      // the direct download, so this is a soft failure.
    }
  }

  function clearCompleted() {
    setJobs((prev) => prev.filter((j) => j.status !== "completed"));
  }

  function clearHistory() {
    saveHistory([]);
  }

  const hasAnyJobs = jobs.length > 0;
  const hasCompleted = jobs.some((j) => j.status === "completed");

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="w-full">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`dl-bar flex items-stretch ${focused || dragActive ? "dl-bar-focus" : ""}`}
        >
          <label htmlFor="video-link" className="sr-only">
            Video link
          </label>
          <div className="relative flex min-w-0 flex-1 items-center bg-paper-raised">
            <input
              id="video-link"
              name="video-link"
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              placeholder={dragActive ? "Drop the video link here" : placeholder}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (pasteHint) setPasteHint(null);
              }}
              onPaste={handleInputPaste}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
<<<<<<< HEAD
              className="h-14 w-full border-0 bg-transparent pl-3.5 pr-[88px] text-base sm:pr-24 text-ink outline-none placeholder:text-muted sm:h-[60px] sm:text-[17px]"
=======
              className="h-14 w-full border-0 bg-transparent pl-3.5 pr-12 text-base sm:pr-24 text-ink outline-none placeholder:text-muted sm:h-[60px] sm:text-[17px]"
>>>>>>> 9239d4af5d85b3d50262d8da4a694b1e0eb49d2b
            />
            <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
              {value ? (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Clear input"
                  title="Clear"
                  className="flex h-9 w-9 items-center justify-center rounded-md text-muted hover:bg-paper hover:text-ink"
                >
                  <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden>
                    <path d="M6 6l8 8M14 6l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePaste}
                  aria-label="Paste from clipboard"
<<<<<<< HEAD
                  className="flex h-9 items-center gap-1.5 rounded-md border border-accent/40 bg-accent/5 px-2.5 text-sm font-semibold text-accent hover:bg-accent/10"
=======
                  className="flex h-9 items-center gap-1.5 rounded-md px-2 text-sm font-medium text-muted hover:text-accent sm:border sm:border-line sm:px-2.5 sm:hover:border-accent"
>>>>>>> 9239d4af5d85b3d50262d8da4a694b1e0eb49d2b
                >
                  <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
                    <path d="M8 3a1 1 0 00-1 1v1H5.5A1.5 1.5 0 004 6.5v10A1.5 1.5 0 005.5 18h9a1.5 1.5 0 001.5-1.5v-10A1.5 1.5 0 0014.5 5H13V4a1 1 0 00-1-1H8zm0 2h4v1H8V5zM6 8h8v1.5H6V8zm0 3h8v1.5H6V11zm0 3h5v1.5H6V14z" />
                  </svg>
<<<<<<< HEAD
                  <span>Paste</span>
=======
                  <span className="hidden sm:inline">Paste</span>
>>>>>>> 9239d4af5d85b3d50262d8da4a694b1e0eb49d2b
                </button>
              )}
            </div>
          </div>
          <button
            type="submit"
            disabled={!value.trim()}
<<<<<<< HEAD
            className="dl-bar-button brand-gradient-bg shrink-0 px-5 text-base font-bold text-white sm:px-10 sm:text-lg"
=======
            className="dl-bar-button shrink-0 px-5 text-base font-bold text-white sm:px-10 sm:text-lg"
>>>>>>> 9239d4af5d85b3d50262d8da4a694b1e0eb49d2b
          >
            Download
          </button>
        </div>

        {clipboardSuggestion && (
          <div
            role="status"
            className="animate-rise-in mt-3 flex items-center gap-3 rounded-md border border-accent/30 bg-accent/5 px-3 py-2.5 text-left"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5 shrink-0 text-accent" aria-hidden>
              <path d="M8 3a1 1 0 00-1 1v1H5.5A1.5 1.5 0 004 6.5v10A1.5 1.5 0 005.5 18h9a1.5 1.5 0 001.5-1.5v-10A1.5 1.5 0 0014.5 5H13V4a1 1 0 00-1-1H8zm0 2h4v1H8V5z" />
            </svg>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">{clipboardSuggestion.platform} link copied</p>
              <p className="truncate text-xs text-muted">{clipboardSuggestion.url}</p>
            </div>
            <button
              type="button"
              onClick={acceptSuggestion}
              className="brand-gradient-bg shrink-0 rounded-md px-3.5 py-2 text-sm font-bold text-white"
            >
              Download
            </button>
            <button
              type="button"
              onClick={dismissSuggestion}
              aria-label="Dismiss"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted hover:bg-paper hover:text-ink"
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden>
                <path d="M6 6l8 8M14 6l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        )}

        {pasteHint && (
          <p role="status" aria-live="polite" className="mt-2 text-left text-sm text-muted">
            {pasteHint}
          </p>
        )}

        {duplicateNotice && (
          <p role="status" aria-live="polite" className="mt-2 text-sm text-muted">
            {duplicateNotice}
          </p>
        )}
      </form>

      {hasAnyJobs && (
        <div className="mt-4 space-y-3">
          {hasCompleted && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={clearCompleted}
                className="rounded-lg border border-line px-3 py-1 text-sm font-medium hover:border-accent hover:text-accent"
              >
                Clear completed
              </button>
            </div>
          )}

          {jobs.map((job) => (
            <div key={job.id} className="animate-rise-in rounded-lg border border-line bg-paper-raised p-4 text-left shadow-sm" role="group" aria-label={`${guessPlatformLabel(job.originalUrl)} download`}>
              <div className="flex items-start gap-3">
                {job.thumbnail && (
                  // eslint-disable-next-line @next/next/no-img-element -- external, per-request thumbnails from arbitrary upstream hosts aren't something next/image's fixed domain allowlist can cover generically here.
                  <img
                    src={job.thumbnail}
                    alt=""
                    className="h-14 w-14 shrink-0 rounded-lg object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-muted">{guessPlatformLabel(job.originalUrl)}</p>
                  <p className="truncate text-base font-medium text-ink">
                    {job.title ?? (job.status === "analyzing" ? loadingMessageFor(job) : job.originalUrl)}
                  </p>
                  {job.author && <p className="truncate text-sm text-muted">{job.author}</p>}
                </div>
                {(job.status === "ready" || job.status === "failed" || job.status === "cancelled" || job.status === "completed") && (
                  <button
                    type="button"
                    onClick={() => removeJob(job.id)}
                    aria-label="Remove from list"
                    title="Remove"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-paper hover:text-red-600"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden>
                      <path d="M6 6l8 8M14 6l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </button>
                )}
              </div>

              {job.status === "analyzing" && (
                <div role="status" aria-live="polite" className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-paper">
                  <div className="loading-pattern h-full w-full" />
                  <span className="sr-only">{`${guessPlatformLabel(job.originalUrl)} link, analyzing`}</span>
                </div>
              )}

              {job.status === "ready" && job.formats.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {job.formats.map((f) => (
                    <button
                      key={f.token}
                      type="button"
                      onClick={() => handleDownloadClick(job, f)}
                      className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
                        <path d="M10 3a1 1 0 011 1v7.59l2.3-2.3a1 1 0 111.4 1.42l-4 4a1 1 0 01-1.4 0l-4-4a1 1 0 111.4-1.42l2.3 2.3V4a1 1 0 011-1zM4 15a1 1 0 011 1v.5h10V16a1 1 0 112 0v1.5a1 1 0 01-1 1H4a1 1 0 01-1-1V16a1 1 0 011-1z" />
                      </svg>
                      {f.label}
                      {job.selectedFormatToken === f.token && !canStartDownload(jobs, MAX_CONCURRENT_DOWNLOADS) ? " · Waiting…" : ""}
                    </button>
                  ))}
                </div>
              )}

              {job.status === "downloading" && (
                <div className="mt-3">
                  <div
                    role="status"
                    aria-live="polite"
                    aria-label={
                      job.downloadProgress !== null
                        ? `${guessPlatformLabel(job.originalUrl)} download, ${job.downloadProgress} percent complete`
                        : `${guessPlatformLabel(job.originalUrl)} downloading`
                    }
                    className="relative h-2 w-full overflow-hidden rounded-full bg-paper"
                  >
                    <div
                      className="download-progress-fill h-full transition-[width] duration-150"
                      style={{ width: `${job.downloadProgress ?? 15}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-sm text-muted">
                    <span>{job.downloadProgress !== null ? `${job.downloadProgress}%` : "Downloading…"}</span>
                    <button
                      type="button"
                      onClick={() => handleCancelDownload(job.id)}
                      className="font-medium text-muted hover:text-red-600"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {job.status === "completed" && (
                <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">
                  <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 111.4-1.4L8 12.6l7.3-7.3a1 1 0 011.4 0z" clipRule="evenodd" />
                  </svg>
                  <span>Downloaded — check your device&apos;s Downloads folder.</span>
                  {canShareFiles && (
                    <button type="button" onClick={handleSaveToGallery} className="ml-auto rounded-md border border-green-700/30 px-3 py-1 font-medium text-green-800 hover:bg-green-100">
                      Save to Photos…
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => retryJob(job)}
                    className={canShareFiles ? "font-medium text-green-800 hover:underline" : "ml-auto font-medium text-green-800 hover:underline"}
                  >
                    Download again
                  </button>
                </div>
              )}

              {(job.status === "failed" || job.status === "cancelled") && (
                <div role="status" aria-live="polite" className="mt-3 flex flex-wrap items-center gap-3">
                  <p className="inline-flex items-center gap-1.5 text-sm text-red-600">
                    <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-1-9a1 1 0 112 0v3a1 1 0 11-2 0V9zm1-4a1.25 1.25 0 100 2.5A1.25 1.25 0 0010 5z" clipRule="evenodd" />
                    </svg>
                    {job.error ?? (job.status === "cancelled" ? "Cancelled." : "Something went wrong.")}
                  </p>
                  <button
                    type="button"
                    onClick={() => retryJob(job)}
                    className="rounded-lg border border-line px-3 py-1 text-sm font-medium hover:border-accent hover:text-accent"
                  >
                    Retry
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {history.length > 0 && (
        <details className="mt-4 text-sm text-muted">
          <summary className="cursor-pointer select-none font-medium hover:text-ink">Recent downloads ({history.length})</summary>
          <ul className="mt-2 space-y-1.5">
            {history.map((h, i) => (
              <li key={i} className="flex items-center justify-between gap-2 truncate">
                <span className="truncate">
                  {h.platform} · {h.filename} {h.status !== "completed" && `(${h.status})`}
                </span>
                <span className="shrink-0 text-xs text-muted">{new Date(h.timestamp).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
          <button type="button" onClick={clearHistory} className="mt-2 rounded-lg border border-line px-3 py-1 text-xs font-medium hover:border-accent hover:text-accent">
            Clear history
          </button>
        </details>
      )}
    </div>
  );
}
