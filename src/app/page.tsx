import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { buildMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site";
import { getPublishedPlatforms } from "@/config/platforms";
import { DownloadForm } from "@/components/ui/DownloadForm";
import { PlatformIconBadge } from "@/components/ui/PlatformIcon";
import { JsonLd } from "@/components/seo/JsonLd";
import { webApplicationJsonLd, itemListJsonLd, faqJsonLd, howToJsonLd } from "@/lib/jsonld";

export const metadata: Metadata = buildMetadata({
  title: "Free Online Video Downloader – Instagram, TikTok, YouTube & more",
  description: siteConfig.description,
  path: "/",
});

const FEATURED = ["facebook-video-downloader", "instagram-video-downloader", "youtube-video-downloader", "tiktok-video-downloader"];

const PLATFORM_DOMAIN: Record<string, string> = {
  "instagram-video-downloader": "instagram.com",
  "facebook-video-downloader": "facebook.com",
  "tiktok-video-downloader": "tiktok.com",
  "youtube-video-downloader": "youtube.com",
  "x-video-downloader": "x.com",
  "pinterest-video-downloader": "pinterest.com",
  "threads-video-downloader": "threads.net",
  "reddit-video-downloader": "reddit.com",
};

<<<<<<< HEAD
const FEATURES = [
  { title: "No watermark", body: "TikTok videos are saved without the TikTok logo overlay wherever the platform provides a clean file." },
  { title: "HD & original quality", body: "We hand you the exact file the platform serves — up to 1080p for Reels, Facebook and X videos." },
  { title: "No app, no sign-up", body: "Works in any browser on iPhone, Android, Windows and Mac. Nothing to install, no account to create." },
  { title: "MP4 and MP3", body: "Save the full video as MP4, or grab just the audio as MP3 when the platform offers a separate track." },
  { title: "Private by design", body: "Links aren't stored or logged with your identity, and files stream straight to your device." },
  { title: "Free, unlimited use", body: "No daily caps or paywalls. Download as many public videos as you need, one after another." },
];

const HOME_FAQ = [
  { q: "Is ClipGrab free to use?", a: "Yes. ClipGrab is a free online video downloader with no sign-up, no subscription and no daily download limit." },
  { q: "Which sites can I download videos from?", a: "Instagram (Reels, posts, IGTV), TikTok, Facebook (videos, Reels, watch links), X/Twitter, Pinterest, Threads, YouTube and Reddit. Paste any public link from these platforms into the box at the top of the page." },
  { q: "How do I download a video on iPhone?", a: "Copy the video's link from the app's Share menu, open clipgrabdownloader.com in Safari, paste the link and tap Download. When the file is ready, tap Save to Photos (or open it from the Files app → Downloads)." },
  { q: "How do I download a video on Android?", a: "Copy the link from the app's Share button, paste it into ClipGrab in Chrome and tap Download. The MP4 saves to your Downloads folder and appears in your Gallery." },
  { q: "Can I download TikTok videos without the watermark?", a: "Yes. When TikTok provides a clean version of the video, ClipGrab offers it as \"HD · No watermark\", alongside an audio-only MP3." },
  { q: "Can I download videos from private accounts?", a: "No. ClipGrab only works with public content that anyone can view without logging in. Private, friends-only and age-restricted videos are not supported." },
  { q: "Where are downloaded videos saved?", a: "On desktop, in your browser's Downloads folder. On Android, in Downloads/Gallery. On iPhone, in the Files app under Downloads, or in Photos if you choose Save to Photos." },
  { q: "Is it legal to download videos?", a: "Saving public videos for personal, offline viewing is generally tolerated, but re-uploading or using someone else's content commercially without permission can infringe copyright. Download your own content or content you have the right to keep." },
];

=======
>>>>>>> 9239d4af5d85b3d50262d8da4a694b1e0eb49d2b
const STEPS = [
  { title: "Copy the link", body: "Open the video in its app or website and tap Share → Copy link." },
  { title: "Paste it above", body: "Paste the link into the box and press Download. No sign-up, no app install." },
  { title: "Save the file", body: "Pick a quality and the video saves straight to your device." },
];

export default function HomePage() {
  const platforms = getPublishedPlatforms();
  const featured = FEATURED.map((slug) => platforms.find((p) => p.slug === slug)).filter(
    (p): p is (typeof platforms)[number] => !!p
  );

  return (
    <>
      <JsonLd
        data={webApplicationJsonLd({
          name: siteConfig.name,
          description: siteConfig.description,
          url: siteConfig.url,
          category: "MultimediaApplication",
        })}
      />
      <JsonLd
        data={itemListJsonLd(platforms.map((p) => ({ name: `${p.name} downloader`, path: `/${p.slug}` })))}
      />

<<<<<<< HEAD
      <JsonLd data={faqJsonLd(HOME_FAQ)} />
      <JsonLd
        data={howToJsonLd({
          name: "How to download a video online with ClipGrab",
          description: "Download public videos from Instagram, TikTok, Facebook, X and more in three steps.",
          steps: STEPS.map((s) => `${s.title}: ${s.body}`),
        })}
      />

      {/* ── Hero: title, download bar, platform chips ── */}
      <section className="mx-auto max-w-[1040px] px-5 pb-6 pt-12 text-center sm:pt-16">
        <h1 className="animate-rise-in text-[28px] font-bold leading-tight text-ink sm:text-[34px]">
          Free Online Video Downloader
        </h1>

        <div className="animate-rise-in animate-rise-in-1 mx-auto mt-8 max-w-[650px] sm:mt-12">
=======
      {/* ── Hero: title, download bar, platform chips ── */}
      <section className="mx-auto max-w-[1040px] px-5 pb-6 pt-12 text-center sm:pt-16">
        <h1 className="text-[28px] font-bold leading-tight text-ink sm:text-[34px]">
          Free Online Video Downloader
        </h1>

        <div className="mx-auto mt-8 max-w-[650px] sm:mt-12">
>>>>>>> 9239d4af5d85b3d50262d8da4a694b1e0eb49d2b
          <Suspense fallback={<div className="dl-bar h-[68px] w-full bg-paper-raised" />}>
            <DownloadForm />
          </Suspense>
          <p className="mt-2.5 text-left text-sm text-muted">
            By using our service you accept our{" "}
            <Link href="/terms" className="text-accent underline">Terms of Service</Link> and{" "}
            <Link href="/privacy" className="text-accent underline">Privacy Policy</Link>
          </p>
        </div>

<<<<<<< HEAD
        <p className="animate-rise-in animate-rise-in-2 mt-8 flex items-center justify-center gap-2 text-[15px]">
=======
        <p className="mt-8 flex items-center justify-center gap-2 text-[15px]">
>>>>>>> 9239d4af5d85b3d50262d8da4a694b1e0eb49d2b
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-white" aria-hidden>
            <svg viewBox="0 0 20 20" fill="currentColor" className="ml-0.5 h-3 w-3">
              <path d="M6 4.5v11l9-5.5-9-5.5z" />
            </svg>
          </span>
          <Link href="/how-it-works" className="text-accent underline">How to download?</Link>
          <span className="text-muted">See the 3-step guide</span>
        </p>

<<<<<<< HEAD
        <div className="animate-rise-in animate-rise-in-3 mx-auto mt-10 grid max-w-[920px] grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
=======
        <div className="mx-auto mt-10 grid max-w-[920px] grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
>>>>>>> 9239d4af5d85b3d50262d8da4a694b1e0eb49d2b
          {featured.map((p) => (
            <Link
              key={p.slug}
              href={`/${p.slug}`}
<<<<<<< HEAD
              className="platform-chip group flex min-w-0 items-center gap-2.5 rounded-md px-3 py-3 text-left sm:gap-3 sm:px-4"
              style={{ "--chip": p.color } as CSSProperties}
            >
              <PlatformIconBadge slug={p.slug} color={p.color} size="sm" className="transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" />
=======
              className="platform-chip flex min-w-0 items-center gap-2.5 rounded-md px-3 py-3 text-left sm:gap-3 sm:px-4"
              style={{ "--chip": p.color } as CSSProperties}
            >
              <PlatformIconBadge slug={p.slug} color={p.color} size="sm" />
>>>>>>> 9239d4af5d85b3d50262d8da4a694b1e0eb49d2b
              <span className="truncate text-[15px] text-ink sm:text-[16px]">
                <span className="sm:hidden">{p.name}</span>
                <span className="hidden sm:inline">{PLATFORM_DOMAIN[p.slug] ?? p.name}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── All resources ── */}
      <section id="platforms" className="mx-auto max-w-[1040px] px-5 py-12">
        <h2 className="text-center text-[22px] font-bold">All resources</h2>
        <ul className="mx-auto mt-8 grid max-w-[920px] grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-4">
          {platforms.map((p) => (
            <li key={p.slug}>
              <Link href={`/${p.slug}`} className="group flex items-center gap-3 text-[16px] text-ink sm:text-[17px]">
<<<<<<< HEAD
                <PlatformIconBadge slug={p.slug} color={p.color} size="sm" className="transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" />
=======
                <PlatformIconBadge slug={p.slug} color={p.color} size="sm" />
>>>>>>> 9239d4af5d85b3d50262d8da4a694b1e0eb49d2b
                <span className="truncate group-hover:text-accent group-hover:underline">
                  {PLATFORM_DOMAIN[p.slug] ?? p.name}
                </span>
              </Link>
            </li>
          ))}
          {[
            { href: "/how-it-works", label: "How it works" },
            { href: "/faq", label: "FAQ" },
            { href: "/blog", label: "Guides & blog" },
          ].map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="group flex items-center gap-3 text-[16px] text-ink sm:text-[17px]">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-ink/80 text-paper" aria-hidden>
                  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                    <path d="M4 4h12v2H4V4zm0 5h12v2H4V9zm0 5h8v2H4v-2z" />
                  </svg>
                </span>
                <span className="truncate group-hover:text-accent group-hover:underline">{l.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ── How to ── */}
      <section className="border-y border-line bg-paper-raised">
        <div className="mx-auto max-w-[1040px] px-5 py-14">
          <h2 className="text-center text-[22px] font-bold">How to download a video</h2>
          <ol className="mt-10 grid gap-8 text-center sm:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex flex-col items-center">
<<<<<<< HEAD
                <span className="brand-gradient-bg flex h-11 w-11 items-center justify-center rounded-full text-lg font-bold text-white">
=======
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-lg font-bold text-white">
>>>>>>> 9239d4af5d85b3d50262d8da4a694b1e0eb49d2b
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-1.5 max-w-[260px] text-[15px] leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

<<<<<<< HEAD
      {/* ── Features ── */}
      <section className="mx-auto max-w-[1040px] px-5 py-14">
        <h2 className="text-center text-[22px] font-bold">Why people use ClipGrab to download videos</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-[15px] leading-relaxed text-muted">
          ClipGrab is a fast, free online video downloader. Paste a link from Instagram, TikTok, Facebook,
          X (Twitter), Pinterest, Threads or Reddit and save the video as an MP4 in seconds.
        </p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="surface-card rounded-lg p-5">
              <h3 className="flex items-center gap-2 text-[17px] font-semibold">
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5 shrink-0 text-accent" aria-hidden>
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3a1 1 0 00-1.4-1.4L9 10.58 7.7 9.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z" clipRule="evenodd" />
                </svg>
                {f.title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

=======
>>>>>>> 9239d4af5d85b3d50262d8da4a694b1e0eb49d2b
      {/* ── What works / what doesn't ── */}
      <section className="mx-auto max-w-[1040px] px-5 py-14">
        <div className="grid gap-10 sm:grid-cols-2">
          <div>
            <h2 className="text-xl font-bold">What you can download</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              Public videos, Reels, Shorts and clips from the platforms above. If a video plays
              without logging in, it&apos;s generally supported here too — in the best quality the
              platform makes available as a single file.
            </p>
          </div>
          <div>
            <h2 className="text-xl font-bold">What isn&apos;t supported</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              Private accounts, friends-only posts, age-restricted or region-locked videos, and
              live streams. These limits are intentional — ClipGrab never bypasses a login.
            </p>
          </div>
        </div>
      </section>

      {siteConfig.androidAppUrl && (
        <section className="mx-auto max-w-[1040px] px-5 py-10">
          <div className="surface-card flex flex-col items-center gap-5 rounded-2xl p-8 text-center sm:flex-row sm:text-left">
            <Image
              src="/logo/logo-icon-gradient.svg"
              alt=""
              width={64}
              height={64}
              className="h-16 w-16 shrink-0"
            />
            <div className="flex-1">
              <h2 className="font-display text-2xl">Get the {siteConfig.shortName} app</h2>
              <p className="mt-1.5 text-base text-muted">
                Download our app for daily use — faster access, right from your home screen, and
                share videos straight into it from Instagram, TikTok, and more.
              </p>
            </div>
            <a
              href={siteConfig.androidAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="brand-gradient-bg shrink-0 whitespace-nowrap rounded-xl px-7 py-3.5 font-semibold text-white shadow-[0_8px_20px_rgba(30,99,238,0.35)]"
            >
              Download for Android
            </a>
          </div>
        </section>
      )}

<<<<<<< HEAD
      {/* ── FAQ ── */}
      <section id="faq" className="mx-auto max-w-[820px] px-5 py-14">
        <h2 className="text-center text-[22px] font-bold">Frequently asked questions</h2>
        <div className="mt-8 divide-y divide-line rounded-lg border border-line bg-paper-raised">
          {HOME_FAQ.map((item) => (
            <details key={item.q} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-semibold">
                {item.q}
                <span className="text-xl leading-none text-muted transition-transform group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-5 text-center text-[15px] text-muted">
          More answers in the <Link href="/faq" className="text-accent underline">full FAQ</Link> and our{" "}
          <Link href="/blog" className="text-accent underline">download guides</Link>.
        </p>
      </section>

=======
>>>>>>> 9239d4af5d85b3d50262d8da4a694b1e0eb49d2b
      <section className="mx-auto max-w-[1040px] px-5 pb-6">
        <h2 className="text-xl font-bold">Privacy &amp; responsible downloading</h2>
        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-muted">
          Links you submit are used only to process that download and aren&apos;t stored. Download
          content you have the right to save — your own uploads, or public content you have
          permission to keep. Re-publishing someone else&apos;s work still falls under copyright
          law. See the <Link href="/privacy" className="underline hover:text-accent">Privacy Policy</Link> for details.
        </p>
      </section>
    </>
  );
}
