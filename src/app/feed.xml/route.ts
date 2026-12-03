import site from "@/content/site.json";
import { SITE_URL } from "@/lib/site-url";
import { getAllPosts, getPost } from "@/lib/blog";

// Prerendered at build time into feed.xml, so feed readers can follow new posts.
export const dynamic = "force-static";

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const posts = getAllPosts();
  const items = await Promise.all(
    posts.map(async (post) => {
      const full = await getPost(post.slug);
      const url = `${SITE_URL}/blog/${post.slug}`;
      return `    <item>
      <title>${escape(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(`${post.date}T00:00:00Z`).toUTCString()}</pubDate>
      <description>${escape(post.summary)}</description>
      <content:encoded><![CDATA[${(full?.html ?? "")
  // The "#" heading links only work on the site, so feed readers get the headings without them.
  .replace(/<a class="heading-anchor"[\s\S]*?<\/a>/g, "")
  .replace(/\]\]>/g, "]]]]><![CDATA[>")}]]></content:encoded>
    </item>`;
    })
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escape(`Blog | Abhijit Gayen`)}</title>
    <link>${SITE_URL}/blog</link>
    <description>${escape(site.blog.intro)}</description>
    <language>en-us</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
