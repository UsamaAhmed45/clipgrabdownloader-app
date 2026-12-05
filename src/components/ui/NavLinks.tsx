"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Platform } from "@/config/platforms";

// The four platforms people search for most get a top-level link, like
// the big downloader sites do; everything else lives on the homepage grid.
const FEATURED = ["youtube-video-downloader", "facebook-video-downloader", "instagram-video-downloader", "tiktok-video-downloader"];

const staticLinks = [
  { href: "/how-it-works", label: "How to" },
  { href: "/blog", label: "Blog" },
];

export function NavLinks({ platforms }: { platforms: Platform[] }) {
  const pathname = usePathname();
  const featured = FEATURED.map((slug) => platforms.find((p) => p.slug === slug)).filter(
    (p): p is Platform => !!p
  );
  const links = [...featured.map((p) => ({ href: `/${p.slug}`, label: p.name })), ...staticLinks];

  return (
    <nav aria-label="Primary" className="hidden items-center gap-6 text-[16px] md:flex">
      {links.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`transition-colors ${active ? "text-accent" : "text-ink/80 hover:text-accent"}`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
