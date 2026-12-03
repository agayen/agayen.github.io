import fs from "node:fs";
import path from "node:path";

// Blog posts are Markdown files in content/blog, read at build time.
// There is no Markdown library: this file has a small renderer for the everyday subset
// (headings with "#" anchors, paragraphs, lists, tables, quotes, code blocks, links, images,
// emphasis), so the project adds no dependencies and the browser downloads no parser.
//
// Frontmatter (between two --- lines at the top of the file):
//   title    (required) post title
//   date     (required) YYYY-MM-DD
//   summary  (required) one or two sentences, used in lists, meta description and feeds
//   tags     (optional) [tag-one, tag-two]
//   updated  (optional) YYYY-MM-DD, shown when the post was revised
//   draft    (optional) true hides the post from production builds

export type PostMeta = {
  slug: string;
  title: string;
  date: string;
  updated?: string;
  summary: string;
  tags: string[];
  minutes: number;
};

export type Post = PostMeta & { html: string };

const POSTS_DIR = path.join(process.cwd(), "content", "blog");
const RESERVED_SLUGS = ["page", "tag"];

// ---------- frontmatter ----------

type Value = string | string[] | boolean;

const unquote = (s: string) => s.replace(/^(["'])(.*)\1$/, "$2");

function parseValue(v: string): Value {
  if (v === "true") return true;
  if (v === "false") return false;
  if (v.startsWith("[") && v.endsWith("]")) {
    return v
      .slice(1, -1)
      .split(",")
      .map((s) => unquote(s.trim()))
      .filter(Boolean);
  }
  return unquote(v);
}

function parseFrontmatter(raw: string): { data: Record<string, Value>; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: raw };

  const data: Record<string, Value> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (kv) data[kv[1]] = parseValue(kv[2].trim());
  }
  return { data, body: raw.slice(match[0].length) };
}

// ---------- Markdown ----------

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

// Inline formatting. Code spans are cut out first so their contents are never formatted.
function inline(text: string): string {
  const codes: string[] = [];
  let out = text.replace(/`([^`]+)`/g, (_, code: string) => {
    codes.push(`<code>${escapeHtml(code)}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });

  out = escapeHtml(out);
  out = out.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt: string, src: string) => {
    return `<img src="${safeUrl(src)}" alt="${alt}" loading="lazy" />`;
  });
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label: string, href: string) => {
    const external = /^https?:\/\//.test(href);
    const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : "";
    return `<a href="${safeUrl(href)}"${attrs}>${label}</a>`;
  });
  out = out.replace(/\*\*([^*]+)\*\*|__([^_]+)__/g, (_, a: string, b: string) => `<strong>${a ?? b}</strong>`);
  out = out.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
  out = out.replace(/(^|[^\w])_([^_\n]+)_(?!\w)/g, "$1<em>$2</em>");

  return out.replace(/\u0000(\d+)\u0000/g, (_, i: string) => codes[Number(i)]);
}

// Blocks links and images that use script or data URLs.
// Site-relative links such as "/blog/x" or "/#work" get the GitHub Pages base path
// (for example "/personal_protfolio") when the site is built as a project page.
const BASE_PATH = process.env.BASE_PATH ?? "";

function safeUrl(url: string): string {
  const trimmed = url.trim();
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return "#";
  if (BASE_PATH && trimmed.startsWith("/") && !trimmed.startsWith("//")) return `${BASE_PATH}${trimmed}`;
  return url;
}

export function renderMarkdown(md: string): string {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let para: string[] = [];

  const flush = () => {
    if (para.length) {
      out.push(`<p>${inline(para.join(" "))}</p>`);
      para = [];
    }
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    const fence = line.match(/^```\s*([\w+#.-]*)\s*$/);
    if (fence) {
      flush();
      const body: string[] = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) body.push(lines[i++]);
      i++; // closing fence
      // The header bar (language name, copy button) stays put while the code itself scrolls sideways.
      const lang = escapeHtml(fence[1] ?? "");
      out.push(
        `<div class="code-block"><div class="code-bar"><span class="code-lang">${lang}</span></div><pre><code>${escapeHtml(body.join("\n"))}</code></pre></div>`,
      );
      continue;
    }

    if (/^\s*$/.test(line)) {
      flush();
      i++;
      continue;
    }

    // Heading
    const heading = line.match(/^(#{1,6})\s+(.+?)\s*$/);
    if (heading) {
      flush();
      const level = heading[1].length;
      const id = slugify(heading[2]);
      out.push(
        `<h${level} id="${id}">${inline(heading[2])} <a class="heading-anchor" href="#${id}" aria-label="Link to this section">#</a></h${level}>`,
      );
      i++;
      continue;
    }

    // Horizontal rule (checked before lists, since "***" and "- - -" are rules)
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      flush();
      out.push("<hr />");
      i++;
      continue;
    }

    // Blockquote: collect the quoted lines and render them as Markdown
    if (/^>\s?/.test(line)) {
      flush();
      const quoted: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) quoted.push(lines[i++].replace(/^>\s?/, ""));
      out.push(`<blockquote>${renderMarkdown(quoted.join("\n"))}</blockquote>`);
      continue;
    }

    // Table: a header row, a separator row of dashes, then body rows. Every row has pipes at its ends.
    const tableRow = /^\s*\|.*\|\s*$/;
    const tableSep = /^\s*\|(\s*:?-{3,}:?\s*\|)+\s*$/;
    if (tableRow.test(line) && i + 1 < lines.length && tableSep.test(lines[i + 1])) {
      flush();
      const cells = (row: string) => row.trim().slice(1, -1).split("|").map((c) => c.trim());
      const head = cells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && tableRow.test(lines[i])) rows.push(cells(lines[i++]));
      const th = head.map((c) => `<th>${inline(c)}</th>`).join("");
      const tb = rows
        .map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`)
        .join("");
      out.push(
        `<div class="table-wrap"><table><thead><tr>${th}</tr></thead><tbody>${tb}</tbody></table></div>`,
      );
      continue;
    }

    // Lists (flat; nested lists are not supported)
    const bullet = /^\s*[-*+]\s+(.*)$/;
    const numbered = /^\s*\d+[.)]\s+(.*)$/;
    if (bullet.test(line) || numbered.test(line)) {
      flush();
      const ordered = numbered.test(line);
      const item = ordered ? numbered : bullet;
      const tag = ordered ? "ol" : "ul";
      const items: string[] = [];
      while (i < lines.length && item.test(lines[i])) {
        items.push(`<li>${inline(lines[i].match(item)![1])}</li>`);
        i++;
      }
      out.push(`<${tag}>${items.join("")}</${tag}>`);
      continue;
    }

    para.push(line.trim());
    i++;
  }

  flush();
  return out.join("\n");
}

// ---------- posts ----------

function readPost(file: string): { meta: PostMeta; body: string; draft: boolean } {
  const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf8");
  const { data, body } = parseFrontmatter(raw);

  for (const field of ["title", "summary", "date"]) {
    if (!data[field]) throw new Error(`${file}: missing required frontmatter field "${field}"`);
  }
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  if (!iso.test(String(data.date))) throw new Error(`${file}: "date" must be YYYY-MM-DD`);
  if (data.updated && !iso.test(String(data.updated))) throw new Error(`${file}: "updated" must be YYYY-MM-DD`);

  const slug = file.replace(/\.md$/, "");
  // "page" and "tag" are used by the blog's own routes (/blog/page/2, /blog/tag/x).
  if (RESERVED_SLUGS.includes(slug)) throw new Error(`${file}: "${slug}" is reserved, rename the file`);
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`${file}: file name must use lowercase letters, numbers and hyphens`);

  const tags = Array.isArray(data.tags) ? data.tags.map(String) : [];
  for (const tag of tags) {
    if (!/^[a-z0-9-]+$/.test(tag)) throw new Error(`${file}: tag "${tag}" must use lowercase letters, numbers and hyphens`);
  }

  const words = body.trim().split(/\s+/).filter(Boolean).length;
  const meta: PostMeta = {
    slug,
    title: String(data.title),
    summary: String(data.summary),
    date: String(data.date),
    updated: data.updated ? String(data.updated) : undefined,
    tags,
    minutes: Math.max(1, Math.round(words / 200)),
  };
  return { meta, body, draft: data.draft === true };
}

function listFiles(): string[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith(".md")).sort();
}

// Newest first. Drafts show in `next dev` for previewing and are left out of builds.
export function getAllPosts(): PostMeta[] {
  const showDrafts = process.env.NODE_ENV !== "production";
  return listFiles()
    .map(readPost)
    .filter((p) => showDrafts || !p.draft)
    .map((p) => p.meta)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

// Tags across all visible posts, most used first.
export function getAllTags(): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of getAllPosts()) {
    for (const tag of post.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function getPostsByTag(tag: string): PostMeta[] {
  return getAllPosts().filter((post) => post.tags.includes(tag));
}

export async function getPost(slug: string): Promise<Post | undefined> {
  const file = `${slug}.md`;
  if (!listFiles().includes(file)) return undefined;
  const { meta, body, draft } = readPost(file);
  if (draft && process.env.NODE_ENV === "production") return undefined;
  return { ...meta, html: renderMarkdown(body) };
}
