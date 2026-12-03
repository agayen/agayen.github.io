import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import site from "@/content/site.json";
import { SITE_URL } from "@/lib/site-url";
import { getAllPosts, getPost } from "@/lib/blog";
import { Reveal } from "@/components/reveal";
import { TypedPrompt } from "@/components/typed-prompt";
import { TagList, formatDate } from "@/components/post-list";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const url = `${SITE_URL}/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.summary,
    alternates: {
      canonical: url,
      types: { "application/rss+xml": `${SITE_URL}/feed.xml` },
    },
    keywords: post.tags,
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.summary,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: ["Abhijit Gayen"],
      tags: post.tags,
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.summary },
  };
}

export default async function BlogPost({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const { blog } = site;
  const url = `${SITE_URL}/blog/${post.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    keywords: post.tags.join(", "),
    author: { "@id": `${SITE_URL}/#person` },
    publisher: { "@id": `${SITE_URL}/#person` },
    inLanguage: "en-US",
  };

  // Same structure as the blog list: terminal prompt, gradient heading, then content,
  // all in the shared page frame.
  return (
    <article className="flex flex-col gap-8 pb-20 pt-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Link href="/blog" className="inline-flex w-fit items-center gap-2 text-xs text-zinc-500 transition hover:text-emerald-300">
        <span aria-hidden="true">{blog.back}</span>
        <span>{blog.backLabel}</span>
      </Link>

      <TypedPrompt cmd={`cat posts/${post.slug}.md`} />

      <header className="flex flex-col gap-6">
        <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
          <span className="text-gradient">{post.title}</span>
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">{post.summary}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-zinc-500">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span aria-hidden="true">·</span>
          <span>
            {post.minutes} {blog.minutes}
          </span>
          {post.updated && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                updated <time dateTime={post.updated}>{formatDate(post.updated)}</time>
              </span>
            </>
          )}
        </div>
        <TagList tags={post.tags} />
      </header>

      <Reveal variant="up">
        <div className="prose-blog border-t border-emerald-400/10 pt-8" dangerouslySetInnerHTML={{ __html: post.html }} />
      </Reveal>

      <div className="border-t border-emerald-400/10 pt-8">
        <Link
          href="/blog"
          className="group inline-flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-black/60 px-4 py-3 text-sm text-emerald-300 transition hover:border-emerald-400/50"
        >
          <span aria-hidden="true" className="text-zinc-600 transition group-hover:text-emerald-300">
            ←
          </span>
          {blog.backLabel}
        </Link>
      </div>
    </article>
  );
}
