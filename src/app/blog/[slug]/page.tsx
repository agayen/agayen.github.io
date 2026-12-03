import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import site from "@/content/site.json";
import { SITE_URL } from "@/lib/site-url";
import { getAllPosts, getPost } from "@/lib/blog";
import { Reveal } from "@/components/reveal";
import { TypedPrompt } from "@/components/typed-prompt";
import { TagList, formatDate } from "@/components/post-list";
import { PostToc, type TocItem } from "@/components/post-toc";
import { PostCopy } from "@/components/post-copy";

export const dynamicParams = false;

// The section links for the sidebar: the h2 and h3 headings the Markdown renderer gave an id.
function headingsOf(html: string): TocItem[] {
  const decode = (s: string) =>
    s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
  return [...html.matchAll(/<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/g)].map((m) => ({
    level: Number(m[1]) as 2 | 3,
    id: m[2],
    // Drop the heading's "#" link so only the heading text is used.
    text: decode(m[3].replace(/<a class="heading-anchor"[\s\S]*?<\/a>/g, "").replace(/<[^>]+>/g, "").trim()),
  }));
}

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

  const toc = headingsOf(post.html);

  // Same structure as the blog list: terminal prompt, gradient heading, then content,
  // all in the shared page frame. Wide screens get a sticky "on this page" sidebar.
  return (
    <div className="grid gap-12 pb-20 pt-28 lg:grid-cols-[minmax(0,1fr)_15rem]">
    <article className="flex min-w-0 flex-col gap-8">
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

      <PostToc items={toc} variant="inline" />

      <Reveal variant="up">
        <div className="prose-blog border-t border-emerald-400/10 pt-8" dangerouslySetInnerHTML={{ __html: post.html }} />
      </Reveal>
      <PostCopy />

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

    {/* No self-alignment: the aside stretches to the article's height, which gives the sticky sidebar room to follow the reader. */}
    <aside>
      <PostToc items={toc} variant="side" />
    </aside>
    </div>
  );
}
