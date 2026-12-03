import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";
import { getAllPosts, getAllTags } from "@/lib/blog";

// Generated at build time, so every published post is listed automatically.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts().map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: post.updated ?? post.date,
    changeFrequency: "yearly" as const,
    priority: 0.7,
  }));

  const tags = getAllTags().map(({ tag }) => ({
    url: `${SITE_URL}/blog/tag/${tag}`,
    changeFrequency: "weekly" as const,
    priority: 0.5,
  }));

  return [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.8 },
    ...posts,
    ...tags,
  ];
}
