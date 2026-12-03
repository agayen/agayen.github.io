import Link from "next/link";
import site from "@/content/site.json";
import { cn } from "@/lib/utils";

// Server-rendered page links. Previous and next are text links, and each page number is a link.
export function Pagination({
  current,
  total,
  hrefFor,
}: {
  current: number;
  total: number;
  hrefFor: (page: number) => string;
}) {
  if (total <= 1) return null;
  const { blog } = site;
  const button = "rounded-lg border px-3 py-1.5 transition";
  const enabled = "border-emerald-400/20 bg-black/60 text-emerald-300 hover:border-emerald-400/50";
  const disabled = "border-transparent text-zinc-700";

  const pages = Array.from({ length: total }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-4 border-t border-emerald-400/10 pt-8 text-xs"
    >
      {current > 1 ? (
        <Link href={hrefFor(current - 1)} rel="prev" className={cn(button, enabled)}>
          {blog.prev}
        </Link>
      ) : (
        <span className={cn(button, disabled)} aria-hidden="true">
          {blog.prev}
        </span>
      )}

      <ol className="flex flex-wrap items-center gap-1.5">
        {pages.map((p) => (
          <li key={p}>
            <Link
              href={hrefFor(p)}
              aria-current={p === current ? "page" : undefined}
              className={cn(
                "inline-flex min-w-8 justify-center rounded-lg border px-2.5 py-1.5 transition",
                p === current
                  ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-200"
                  : "border-transparent text-zinc-500 hover:text-emerald-300"
              )}
            >
              {p}
            </Link>
          </li>
        ))}
      </ol>

      {current < total ? (
        <Link href={hrefFor(current + 1)} rel="next" className={cn(button, enabled)}>
          {blog.next}
        </Link>
      ) : (
        <span className={cn(button, disabled)} aria-hidden="true">
          {blog.next}
        </span>
      )}
    </nav>
  );
}
