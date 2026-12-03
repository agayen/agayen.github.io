import Link from "next/link";
import site from "@/content/site.json";
import type { PostMeta } from "@/lib/blog";
import { Reveal } from "@/components/reveal";
import { SpotlightCard } from "@/components/spotlight-card";

const panel = "rounded-xl border border-emerald-400/20 bg-black/60";

export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

// Tags link to their own page. Used on the list and on each post.
export function TagList({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li key={tag}>
          <Link
            href={`/blog/tag/${tag}`}
            className="rounded-full border border-teal-400/20 bg-teal-400/5 px-2.5 py-0.5 text-[11px] text-teal-200/90 transition hover:border-teal-400/50 hover:text-teal-100"
          >
            #{tag}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function PostList({ posts }: { posts: PostMeta[] }) {
  const { blog } = site;
  return (
    <ol className="grid gap-4 md:grid-cols-2">
      {posts.map((post, i) => (
        <li key={post.slug} className="h-full">
          <Reveal delay={Math.min(i, 5) * 100} variant="scale" className="h-full">
            <SpotlightCard className={`${panel} flex h-full flex-col gap-5 p-6`}>
              <Link href={`/blog/${post.slug}`} className="group flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <time dateTime={post.date} className="text-amber-300/90">
                    {formatDate(post.date)}
                  </time>
                  <span className="text-zinc-600 transition group-hover:text-emerald-300">↗</span>
                </div>
                <span className="text-lg font-semibold leading-snug text-emerald-300 transition group-hover:text-emerald-200">
                  {post.title}
                </span>
                <span className="text-sm leading-relaxed text-zinc-400">{post.summary}</span>
              </Link>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-zinc-500">
                <TagList tags={post.tags} />
                <span>
                  {post.minutes} {blog.minutes}
                </span>
              </div>
            </SpotlightCard>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
