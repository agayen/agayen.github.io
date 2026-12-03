import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site-url";
import { BlogListing, pageCount } from "@/components/blog-listing";

// Pages 2 and up of the list. Page 1 is /blog. Pages are generated at build time.
export const dynamicParams = false;

// Static export needs at least one route, so page 2 is always generated. If there is no
// second page yet, it shows an empty listing with a link back (see BlogListing).
export function generateStaticParams() {
  const total = pageCount();
  return Array.from({ length: Math.max(1, total - 1) }, (_, i) => ({ number: String(i + 2) }));
}

type Props = { params: Promise<{ number: string }> };

function parsePage(value: string) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 2 ? n : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = parsePage((await params).number);
  if (!page) return {};
  return {
    title: `Blog, page ${page}`,
    alternates: { canonical: `${SITE_URL}/blog/page/${page}` },
    robots: { index: false, follow: true },
  };
}

export default async function BlogPage({ params }: Props) {
  const page = parsePage((await params).number);
  if (!page) notFound();
  return <BlogListing page={page} />;
}
