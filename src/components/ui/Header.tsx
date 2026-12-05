import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { getPublishedPlatforms } from "@/config/platforms";
import { ThemeToggle } from "./ThemeToggle";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";

export function Header() {
  const platforms = getPublishedPlatforms();

  return (
    <header className="sticky top-0 z-30 bg-paper/90 backdrop-blur-md supports-[backdrop-filter]:bg-paper/75">
      <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-4 border-b border-line px-5 py-3">
        <Link href="/" className="group flex items-center gap-2" aria-label={`${siteConfig.name} home`}>
          <Image
            src="/logo/logo-icon-gradient.svg"
            alt=""
            width={34}
            height={34}
            className="h-[34px] w-[34px] shrink-0 drop-shadow-[0_2px_6px_rgba(30,99,238,0.25)] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6"
            priority
          />
          <span className="text-[26px] font-semibold leading-none tracking-tight text-ink">
            {siteConfig.shortName.toLowerCase()}
            <span className="text-accent">.</span>
          </span>
        </Link>

        <div className="flex items-center gap-5">
          <NavLinks platforms={platforms} />
          <ThemeToggle />
          <MobileMenu platforms={platforms} />
        </div>
      </div>
    </header>
  );
}
