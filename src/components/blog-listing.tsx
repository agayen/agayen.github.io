import Link from "next/link";
import site from "@/content/site.json";
import { getAllPosts, getAllTags } from "@/lib/blog";
import { PostList } from "@/components/post-list";
import { Pagination } from "@/components/pagination";
import { TypedPrompt } from "@/components/typed-prompt";

const panel = "rounded-xl border border-emerald-400/20 bg-black/60";

export function pageCount() {
  return Math.max(1, Math.ceil(getAllPosts().length / site.blog.perPage));
}

// Path for a page of the list: page 1 is /blog, the rest are /blog/page/n.
export const listHref = (page: number) => (page === 1 ? "/blog" : `/blog/page/${page}`);

export function BlogListing({ page }: { page: number }) {
  const { blog } = site;
  const all = getAllPosts();
  const total = pageCount();
  const posts = all.slice((page - 1) * blog.perPage, page * blog.perPage);
  const tags = getAllTags();

  return (
    <section className="flex flex-col gap-8 pb-20 pt-28">
      <TypedPrompt cmd={blog.command} />

      <h1 className="text-4xl font-bold leading-tight sm:text-6xl">
        <span className="text-gradient">{blog.title}</span>
        <span className="caret" aria-hidden="true" />
      </h1>
      <p className="max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">{blog.intro}</p>

      {tags.length > 0 && (
        <div className="flex flex-col gap-3">
          <span className="text-[11px] uppercase tracking-[0.25em] text-zinc-500">{blog.tagsTitle}</span>
          <ul className="flex flex-wrap gap-2">
            {tags.map(({ tag, count }) => (
              <li key={tag}>
                <Link
                  href={`/blog/tag/${tag}`}
                  className="rounded-full border border-teal-400/20 bg-teal-400/5 px-3 py-1 text-xs text-teal-200/90 transition hover:border-teal-400/50 hover:text-teal-100"
                >
                  #{tag} <span className="text-zinc-500">{count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {posts.length === 0 ? (
        <div className={`${panel} flex flex-col gap-3 p-6 text-sm text-zinc-500`}>
          <p>{blog.empty}</p>
          {page > 1 && (
            <Link href="/blog" className="text-emerald-300 hover:text-emerald-200">
              {blog.back} {blog.backLabel}
            </Link>
          )}
        </div>
      ) : (
        <PostList posts={posts} />
      )}

      <Pagination current={page} total={total} hrefFor={listHref} />
    </section>
  );
}
