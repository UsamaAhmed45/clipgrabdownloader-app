import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DownloadForm } from "@/components/ui/DownloadForm";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/jsonld";
import { getPostBySlug, getPublishedPosts } from "@/config/blog";
import { getPlatformBySlug } from "@/config/platforms";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getPublishedPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};
  return buildMetadata({
    title: post.title,
    description: post.metaDescription,
    path: `/blog/${post.slug}`,
    type: "article",
  });
}

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function readingMinutes(body: string[]): number {
  const words = body.join(" ").split(/\s+/).length;
  return Math.max(1, Math.round(words / 220));
}

/**
 * Body blocks: "## Heading", "### Subheading", "- bullet" (consecutive
 * bullets become one list), anything else is a paragraph.
 */
function renderBody(body: string[]) {
  const out: React.ReactNode[] = [];
  let bullets: string[] = [];
  const flush = (key: number) => {
    if (bullets.length === 0) return;
    out.push(
      <ul key={`ul-${key}`} className="mt-4 list-disc space-y-2 pl-6 text-[17px] leading-relaxed text-ink/90">
        {bullets.map((b, i) => (
          <li key={i}>{b}</li>
        ))}
      </ul>
    );
    bullets = [];
  };
  body.forEach((block, i) => {
    if (block.startsWith("- ")) {
      bullets.push(block.slice(2));
      return;
    }
    flush(i);
    if (block.startsWith("## ")) {
      const text = block.slice(3);
      out.push(
        <h2 key={i} id={slugify(text)} className="mt-10 scroll-mt-24 text-2xl font-bold">
          {text}
        </h2>
      );
    } else if (block.startsWith("### ")) {
      out.push(
        <h3 key={i} className="mt-6 text-lg font-semibold">
          {block.slice(4)}
        </h3>
      );
    } else {
      out.push(
        <p key={i} className="mt-4 text-[17px] leading-relaxed text-ink/90">
          {block}
        </p>
      );
    }
  });
  flush(body.length);
  return out;
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const headings = post.body.filter((b) => b.startsWith("## ")).map((b) => b.slice(3));
  const morePosts = getPublishedPosts()
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) => {
      const overlap = (x: typeof post) => x.relatedPlatformSlugs.filter((s) => post.relatedPlatformSlugs.includes(s)).length;
      return overlap(b) - overlap(a);
    })
    .slice(0, 3);

  const relatedPlatforms = post.relatedPlatformSlugs
    .map((s) => getPlatformBySlug(s))
    .filter((p) => p && p.published);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />
      <JsonLd
        data={articleJsonLd({
          title: post.title,
          description: post.metaDescription,
          path: `/blog/${post.slug}`,
          author: post.author,
          publishedDate: post.publishedDate,
          updatedDate: post.updatedDate,
        })}
      />

      <article className="mx-auto max-w-2xl px-5 py-12">
        <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
          <Link href="/" className="hover:text-accent">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/blog" className="hover:text-accent">Blog</Link>
        </nav>
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{post.title}</h1>
        <p className="mt-3 text-base text-muted">
          By {post.author} · Published{" "}
          <time dateTime={post.publishedDate}>
            {new Date(post.publishedDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
          </time>
          {post.updatedDate && (
            <>
              {" "}· Updated{" "}
              <time dateTime={post.updatedDate}>
                {new Date(post.updatedDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
              </time>
            </>
          )}
          {" "}· {readingMinutes(post.body)} min read
        </p>
        <p className="mt-5 text-lg leading-relaxed text-muted">{post.excerpt}</p>

        {headings.length >= 3 && (
          <nav aria-label="Table of contents" className="mt-8 rounded-lg border border-line bg-paper-raised p-5">
            <p className="text-sm font-semibold uppercase tracking-wide text-muted">In this guide</p>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[15px]">
              {headings.map((h) => (
                <li key={h}>
                  <a href={`#${slugify(h)}`} className="text-accent hover:underline">{h}</a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="mt-6">{renderBody(post.body)}</div>

        <aside className="mt-12 rounded-lg border border-line bg-paper-raised p-5" aria-label="Download a video">
          <p className="text-lg font-bold">Try it now — paste a link</p>
          <p className="mt-1 text-[15px] text-muted">Free, no sign-up. Works on iPhone, Android and desktop.</p>
          <div className="mt-4">
            <Suspense fallback={<div className="dl-bar h-[68px] w-full bg-paper-raised" />}>
              <DownloadForm />
            </Suspense>
          </div>
        </aside>

        {relatedPlatforms.length > 0 && (
          <div className="mt-12 border-t border-line pt-8">
            <h2 className="text-xl font-bold">Related downloaders</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              {relatedPlatforms.map((p) => (
                <Link
                  key={p!.slug}
                  href={`/${p!.slug}`}
                  className="rounded-md border border-line px-4 py-2 text-base hover:border-accent hover:text-accent"
                >
                  {p!.name} downloader
                </Link>
              ))}
            </div>
          </div>
        )}

        {morePosts.length > 0 && (
          <div className="mt-12 border-t border-line pt-8">
            <h2 className="text-xl font-bold">Keep reading</h2>
            <ul className="mt-4 space-y-4">
              {morePosts.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="group block">
                    <span className="text-[17px] font-semibold group-hover:text-accent group-hover:underline">{p.title}</span>
                    <span className="mt-1 block text-[15px] text-muted">{p.excerpt}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </article>
    </>
  );
}
