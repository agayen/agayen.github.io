---
title: How this site is built
date: 2026-12-03
summary: The libraries, build pipeline and deployment behind this site, why each one is there, and what is installed but not used. It is a static Next.js site with a built-in Markdown renderer, deployed to GitHub Pages by GitHub Actions.
tags: [nextjs, github-pages, markdown]
---

This site is a static Next.js app. There is no server and no database. Every page is built once into plain HTML, CSS and JavaScript, and GitHub Pages serves the result. This post lists what is used, why, and how the pieces connect. For the work these pages describe, see [the GPU health checklist](/blog/gpu-health-with-nvidia-smi) or [how the indexers are built](/blog/indexing-six-chains).

## Framework and language

- **Next.js 16.4** with the App Router. The build uses `output: "export"`, which writes a fully static site into `out/`.
- **React 19.3** for components. Pages are server components by default. The animated parts are small client components.
- **TypeScript 5** for every source file. The page text lives in `src/content/site.json`, so the components stay generic.

## Styling

- **Tailwind CSS 4.3** for layout and spacing. The stylesheet starts with `@import "tailwindcss" source(none)` and `@source "../"`, so Tailwind only scans `src/` and ignores other files in the project root.
- **@tailwindcss/turbopack** lets Tailwind run inside Next's Turbopack build.
- **Hand-written CSS** in `src/app/globals.css` for the things Tailwind does not cover well: the terminal glow, the scroll reveals, the timeline and the blog's `.prose-blog` styles for post bodies.
- **clsx** and **tailwind-merge** power the `cn()` helper in `src/lib/utils.ts`, which joins class names and resolves conflicting Tailwind classes.

## Blog and Markdown

There is no Markdown library. [Posts](/blog) are read at build time by a small renderer in `src/lib/blog.ts`. It handles frontmatter, headings, paragraphs, lists, quotes, fenced code blocks, links, images and emphasis, and it escapes HTML, so a stray `<script>` in a post is shown as text.

The choice keeps the dependency list short and the browser free of a parser. The trade-off is that tables, nested lists and syntax colouring are not supported. Code blocks are shown in a styled box with the language name in the corner.

Posts can link to each other and to the rest of the site. Here are a few related pages:

- [Why InfiniBand matters for multi-node GPU inference](/blog/infiniband-for-multi-node-gpu)
- [NVLink domains and sub-cluster networking](/blog/nvlink-domains-and-sub-clusters)
- [Projects on the home page](/#work) and [the stack](/#stack)

Posts are grouped by tag, for example [#nextjs](/blog/tag/nextjs), [#github-pages](/blog/tag/github-pages) and [#markdown](/blog/tag/markdown). Each tag page is generated at build time, like the paginated list at `/blog/page/2`.

## Motion and interaction

No animation library is used. The motion is built from three browser features:

- **IntersectionObserver** starts the scroll reveals and tracks which section is in view for the header.
- **requestAnimationFrame** drives the parallax effect and the reading progress bar.
- **Canvas** draws the network graph behind the hero.

Everything respects `prefers-reduced-motion`, and the parallax is turned off on narrow screens.

## Search and feeds

- **Metadata API** in `src/app/layout.tsx` and each page sets titles, descriptions, canonical URLs, Open Graph and Twitter cards.
- **JSON-LD** describes the person, the website and the profile page on the home page, and each post has a `BlogPosting` block.
- **`src/app/sitemap.ts`** writes `sitemap.xml` from the pages, posts and tags at build time.
- **`src/app/feed.xml/route.ts`** writes an RSS feed of the posts, and the pages link to it.
- **`public/robots.txt`** is a static file. The deploy workflow rewrites its address.

## Build, lint and deployment

- **ESLint 9** with `eslint-config-next` checks the code. `npm run lint` runs it.
- **GitHub Actions** runs `.github/workflows/deploy.yml` on every push to `main`. It uses `actions/checkout@v4`, `actions/setup-node@v4` on Node 22, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3` and `actions/deploy-pages@v4`.
- The workflow works out the URL from the repository name. A repository called `<user>.github.io` is served at the root, and any other name is served at `/<repo>`, with that path set as the Next.js base path.

## Installed but not used

Some packages are listed in `package.json` but do not reach the browser or the build output:

- **lucide-react** is not imported anywhere.
- **class-variance-authority** and **@radix-ui/react-slot** are used only by the `src/components/ui` files, and no page uses those files.

They are kept for future work and can be removed to shorten the install.

## Why static

A static site is fast, cheap to host and hard to break. There is no server to patch, and every page can be cached anywhere. The trade-off is that you publish by pushing a commit, not by clicking a button. For a personal site, that trade-off is worth it.
