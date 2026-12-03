import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import site from "@/content/site.json";
import { SITE_URL } from "@/lib/site-url";
import { getAllTags, getPostsByTag } from "@/lib/blog";
import { PostList } from "@/components/post-list";
import { TypedPrompt } from "@/components/typed-prompt";

// One page per tag, listing every post with that tag.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllTags().map(({ tag }) => ({ tag }));
}

type Props = { params: Promise<{ tag: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tag } = await params;
  return {
    title: `#${tag}`,
    description: `Posts tagged ${tag}.`,
    alternates: { canonical: `${SITE_URL}/blog/tag/${tag}` },
  };
}

export default async function TagPage({ params }: Props) {
  const { tag } = await params;
  const posts = getPostsByTag(tag);
  if (posts.length === 0) notFound();

  const { blog } = site;
  const countLabel = posts.length === 1 ? blog.postSingular : blog.postPlural;

  return (
    <section className="flex flex-col gap-8 pb-20 pt-28">
      <Link href="/blog" className="inline-flex items-center gap-2 text-xs text-zinc-500 transition hover:text-emerald-300">
        <span aria-hidden="true">{blog.back}</span>
        <span>{blog.backLabel}</span>
      </Link>

      <TypedPrompt cmd={`${blog.tagCommand} "#${tag}" posts/*.md`} />

      <h1 className="text-4xl font-bold leading-tight sm:text-6xl">
        <span className="text-gradient">#{tag}</span>
        <span className="caret" aria-hidden="true" />
      </h1>
      <p className="text-sm text-zinc-400">
        {posts.length} {countLabel}
      </p>

      <PostList posts={posts} />
    </section>
  );
}
