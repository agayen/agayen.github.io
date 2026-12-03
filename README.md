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
- SEO: page metadata, Open Graph and Twitter cards, JSON-LD (Person and ProfilePage), `robots.txt`, `sitemap.xml`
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
- `footer`: footer text

Edit the JSON and the page updates. Keep the JSON valid, as the build reads it directly.

Other places to know about:

- `src/app/layout.tsx`: global metadata, Open Graph and Twitter settings
- `src/app/page.tsx`: page structure, structured data (JSON-LD)
- `src/app/globals.css`: theme colours, animations and utility classes
- `src/app/icon.svg`: the logo source. `src/components/logo.tsx` must match it.
- `public/robots.txt` and `public/sitemap.xml`: these hold the production URL. The deploy workflow rewrites them for the actual GitHub Pages address.

## Project structure

```
src/
  app/          Routes, layout, global CSS, icons and the social image
  components/   UI and animation components (header, reveal, parallax, typers, ...)
  content/      site.json, the single source for page text
  lib/          Small helpers (class names, site URL)
public/         Static files served as-is (robots.txt, sitemap.xml, .nojekyll)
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
3. Rewrites `robots.txt` and `sitemap.xml` to use that URL.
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
- Person, WebSite and ProfilePage JSON-LD, rendered in `src/app/page.tsx`
- `robots.txt` and `sitemap.xml` in `public/`
- Crawlable text for the animated terminal sections, and visually hidden section headings

## License

This project is proprietary. All rights are reserved; see [LICENSE](LICENSE).
You may view the code and visit the site, but you may not copy, modify or
redistribute it without written permission.
