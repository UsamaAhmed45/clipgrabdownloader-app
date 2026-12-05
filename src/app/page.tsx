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
import { webApplicationJsonLd, itemListJsonLd } from "@/lib/jsonld";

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

      {/* ── Hero: title, download bar, platform chips ── */}
      <section className="mx-auto max-w-[1040px] px-5 pb-6 pt-12 text-center sm:pt-16">
        <h1 className="text-[28px] font-bold leading-tight text-ink sm:text-[34px]">
          Free Online Video Downloader
        </h1>

        <div className="mx-auto mt-8 max-w-[650px] sm:mt-12">
          <Suspense fallback={<div className="dl-bar h-[68px] w-full bg-paper-raised" />}>
            <DownloadForm />
          </Suspense>
          <p className="mt-2.5 text-left text-sm text-muted">
            By using our service you accept our{" "}
            <Link href="/terms" className="text-accent underline">Terms of Service</Link> and{" "}
            <Link href="/privacy" className="text-accent underline">Privacy Policy</Link>
          </p>
        </div>

        <p className="mt-8 flex items-center justify-center gap-2 text-[15px]">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-white" aria-hidden>
            <svg viewBox="0 0 20 20" fill="currentColor" className="ml-0.5 h-3 w-3">
              <path d="M6 4.5v11l9-5.5-9-5.5z" />
            </svg>
          </span>
          <Link href="/how-it-works" className="text-accent underline">How to download?</Link>
          <span className="text-muted">See the 3-step guide</span>
        </p>

        <div className="mx-auto mt-10 grid max-w-[920px] grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {featured.map((p) => (
            <Link
              key={p.slug}
              href={`/${p.slug}`}
              className="platform-chip flex min-w-0 items-center gap-2.5 rounded-md px-3 py-3 text-left sm:gap-3 sm:px-4"
              style={{ "--chip": p.color } as CSSProperties}
            >
              <PlatformIconBadge slug={p.slug} color={p.color} size="sm" />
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
                <PlatformIconBadge slug={p.slug} color={p.color} size="sm" />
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
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-lg font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-1.5 max-w-[260px] text-[15px] leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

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
