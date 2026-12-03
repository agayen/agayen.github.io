import site from "@/content/site.json";
import { SITE_URL } from "@/lib/site-url";
import { SiteBackdrop } from "@/components/site-backdrop";
import { ScrollProgress } from "@/components/scroll-progress";
import { SiteHeader } from "@/components/site-header";

// The frame around every page: backdrop, header, content width and footer.
// The root layout renders it once, so the header and backdrop stay in place when you move
// between the home page and the blog. Pages only provide their own content.
export function SiteFrame({ children }: { children: React.ReactNode }) {
  const { meta, nav, footer } = site;

  return (
    <main className="relative z-10 min-h-screen overflow-x-hidden font-mono text-zinc-300">
      <SiteBackdrop />
      <ScrollProgress />
      <SiteHeader nav={nav} brand={SITE_URL.replace(/^https?:\/\//, "")} version={meta.version} />

      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 pb-24 sm:px-6">
        {children}

        {/* Pushed to the bottom on short pages; sections above add their own spacing. */}
        <div className="mt-auto">
          <footer className="flex flex-col justify-between gap-2 border-t border-emerald-400/10 pt-6 text-xs text-zinc-600 sm:flex-row">
            <span>{footer.left}</span>
            <span>{footer.right}</span>
          </footer>
        </div>
      </div>
    </main>
  );
}
