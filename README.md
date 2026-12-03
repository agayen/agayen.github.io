# Abhijit Gayen — Personal Website

The personal website of **Abhijit Gayen**, platform and backend engineer. It is a
terminal-inspired, single-page portfolio covering experience, projects, tech
stack and contact details, with scroll animations, SEO metadata and a static
build for GitHub Pages.

- **Live site:** https://agayen.github.io
- **Stack:** Next.js 16 (App Router), React 19, Tailwind CSS 4, TypeScript
- **Deployment:** GitHub Pages, built and published by GitHub Actions

## Features

- Terminal-style hero with a typing animation and an animated network background
- Metrics strip with count-up numbers
- Project cards with a cursor-following spotlight effect
- Experience timeline that fills as you scroll
- Scroll-linked parallax, reveal animations and a scrolled header
- Responsive layout, with a floating bottom navigation dock on phones
- Respects `prefers-reduced-motion`
- Blog: Markdown posts in `content/blog`, rendered at build time by a small built-in renderer (no Markdown dependency), with headings, tables, pagination, tag pages, reading time and an RSS feed
- Post navigation: an "On this page" sidebar lists each section and its subsections, with a reading-progress bar and the current section highlighted as you scroll. On narrow screens it becomes a collapsible list
- Shareable links: each section heading has a `#` link with a copy icon that appears on hover, and each tag has a copy-link icon
- Code blocks: each block has a header with its language and a copy icon. Long lines scroll sideways with a thin scrollbar, and the header stays in place
- SEO: page metadata, Open Graph and Twitter cards, JSON-LD (Person, ProfilePage and BlogPosting), `robots.txt`, a generated `sitemap.xml`
- Logo and favicon set (SVG, PNG, ICO, Apple touch icon)

## Getting started

Requirements: **Node.js 22** or newer and npm.

```bash
npm ci          # install dependencies from package-lock.json
npm run dev     # start the dev server at http://localhost:3000
```

### Scripts

| Command         | What it does                                  |
| --------------- | --------------------------------------------- |
| `npm run dev`   | Start the development server with hot reload  |
| `npm run build` | Build the static site into `out/`             |
| `npm run start` | Serve a production build (not used for Pages) |
| `npm run lint`  | Run ESLint                                    |

## Editing the content

Almost all text on the page comes from one file, [`src/content/site.json`](src/content/site.json):

- `meta`: site title, description, URL and status line
- `hero`: name, summary, buttons and the terminal lines
- `metrics`: the numbers shown in the metrics strip
- `work`: project cards
- `nav`: section links in the header and phone dock
- `experience`: timeline entries, with details and stack tags
- `stack`: technology groups
- `education` and `achievements`
- `contact`: heading and links
- `blog`: heading, intro and labels for the blog pages
- `footer`: footer text

Edit the JSON and the page updates. Keep the JSON valid, as the build reads it directly.

### Writing a blog post

Add a Markdown file to `content/blog`. The file name becomes the URL: `my-post.md` is published at `/blog/my-post`.

````markdown
---
title: My post title
date: 2026-12-10
summary: One or two sentences for the list, search results and feed.
tags: [infrastructure, notes]
---

## First section

Write normally. Code blocks get a styled box with the language name:

```ts
console.log("hello");
```
````

Frontmatter fields:

| Field     | Required | Notes                                                          |
| --------- | -------- | -------------------------------------------------------------- |
| `title`   | yes      | Post title                                                     |
| `date`    | yes      | `YYYY-MM-DD`. Posts are listed newest first.                   |
| `summary` | yes      | Shown in the list, meta description and feed                   |
| `tags`    | no       | List of short tags                                             |
| `updated` | no       | `YYYY-MM-DD`, shown as "updated" on the post                   |
| `draft`   | no       | `true` hides the post from the build. Drafts show in `npm run dev`. |

The sample posts in `content/blog` show the format. Replace or delete them when you publish your own.

### Sections, subsections and tables

- `##` starts a section and `###` starts a subsection. Both appear in the post's "On this page" sidebar, with subsections nested under their section. Keep the headings short, since they are the sidebar's labels.
- Every heading gets an automatic `#` link and a copy icon for its URL. Code blocks get a copy icon for their code. You do not need to add anything for these.
- Tables use pipes, with a header row and a separator row:

  ```markdown
  | Tool | Colours | Components |
  | ---- | ------- | ---------- |
  | Chalk | Yes | No |
  ```

- The renderer supports headings, paragraphs, lists, tables, quotes, code blocks, links, images and emphasis. It does not support nested lists or footnotes.

Tags and file names must use lowercase letters, numbers and hyphens. The names `page` and `tag` are reserved.

### Pagination and tags

- The list at `/blog` shows `perPage` posts per page (default 6, set in `src/content/site.json`). Page 2 is `/blog/page/2`, and so on.
- Each tag has its own page at `/blog/tag/<tag>` listing all posts with that tag. Tags are also listed at the top of the blog.
- All of these pages are generated at build time, so they work on GitHub Pages.
- Each tag, in a post's header and on the list, has a copy-link icon for its tag page.

Other places to know about:

- `src/app/layout.tsx`: global metadata, Open Graph and Twitter settings
- `src/app/page.tsx`: page structure, structured data (JSON-LD)
- `src/app/blog/[slug]/page.tsx`: a blog post, with its sidebar (`src/components/post-toc.tsx`)
- `src/app/globals.css`: theme colours, animations, and the `.prose-blog` styles for blog posts
- `src/app/icon.svg`: the logo source. `src/components/logo.tsx` must match it.
- `public/robots.txt`: the production URL in it is rewritten by the deploy workflow for the actual GitHub Pages address.

## Project structure

```
content/
  blog/         Markdown blog posts (one file per post)
src/
  app/          Routes (home, blog, feed.xml, sitemap), layout, global CSS, icons
  components/   UI and animation components (header, reveal, parallax, typers, ...)
  content/      site.json, the single source for page text
  lib/          Blog loader and Markdown rendering, clipboard helper, class names, site URL
public/         Static files served as-is (robots.txt, .nojekyll)
.github/
  workflows/    deploy.yml, the GitHub Pages deployment
```

## Deployment

The site is deployed to GitHub Pages by [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

On every push to `main` (or a manual run), the workflow:

1. Installs dependencies with `npm ci`.
2. Works out the public URL from the repository name:
   - `agayen.github.io` gives `https://agayen.github.io` (root site).
   - Any other repository gives `https://agayen.github.io/<repo>` (project page).
3. Rewrites `robots.txt` to use that URL. (`sitemap.xml` and `feed.xml` are generated during the build from the same URL.)
4. Runs `npm run build` with `BASE_PATH` and `SITE_URL` set, producing a static export in `out/`.
5. Uploads `out/` and deploys it to GitHub Pages.

One-time setup in the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

To build the static site locally:

```bash
npm run build
```

The output is in `out/`. To check a project-page build, set `BASE_PATH` and `SITE_URL` to match your URL, for example `BASE_PATH=/repo SITE_URL=https://agayen.github.io/repo npm run build`.

## SEO

- Canonical URL, title template and description set in `src/app/layout.tsx`
- Open Graph (`profile` type) and Twitter (`summary_large_image`) metadata
- Social preview image at `src/app/opengraph-image.png`
- Person, WebSite and ProfilePage JSON-LD, rendered in `src/app/page.tsx`; BlogPosting JSON-LD on each post
- `robots.txt` in `public/`; `sitemap.xml` generated from the pages and posts in `src/app/sitemap.ts`
- RSS feed at `/feed.xml`, linked from the pages for feed readers
- Crawlable text for the animated terminal sections, and visually hidden section headings

## License

This project is proprietary. All rights are reserved; see [LICENSE](LICENSE).
You may view the code and visit the site, but you may not copy, modify or
redistribute it without written permission.
