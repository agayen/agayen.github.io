import type { Metadata } from "next";
import site from "@/content/site.json";
import { SITE_URL } from "@/lib/site-url";
import { BlogListing } from "@/components/blog-listing";

export const metadata: Metadata = {
  title: "Blog",
  description: site.blog.intro,
  alternates: {
    canonical: `${SITE_URL}/blog`,
    types: { "application/rss+xml": `${SITE_URL}/feed.xml` },
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/blog`,
    title: "Blog | Abhijit Gayen",
    description: site.blog.intro,
  },
};

export default function BlogIndex() {
  return <BlogListing page={1} />;
}
