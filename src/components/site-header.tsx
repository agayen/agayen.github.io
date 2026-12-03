"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/logo";

type NavItem = { label: string; href: string };

// Icons for the phone dock, keyed by nav href. Drawn as SVG so they look the same on every phone.
const ICONS: Record<string, React.ReactNode> = {
  "#work": (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
    </>
  ),
  "#log": (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M3 12h6M15 12h6" />
    </>
  ),
  "#stack": (
    <>
      <path d="m12 2 10 5-10 5L2 7l10-5Z" />
      <path d="m2 17 10 5 10-5" />
      <path d="m2 12 10 5 10-5" />
    </>
  ),
  "/blog": (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </>
  ),
  "#contact": (
    <>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 6-10 7L2 6" />
    </>
  ),
};

// Sticky top bar for desktop, plus a bottom dock on phones. This header is rendered once
// by the root layout, so it stays mounted while moving between pages.
//
// On the home page "#section" items highlight the section in view. On other pages they
// link back to "/#section", and "/blog" items highlight while you are inside the blog.
export function SiteHeader({ nav, brand, version }: { nav: NavItem[]; brand: string; version: string }) {
  const pathname = usePathname();
  const onHome = pathname === "/";

  const [activeSection, setActiveSection] = React.useState("");
  const [scrolled, setScrolled] = React.useState(false);

  // Tighten the bar and reveal the phone dock once the page has scrolled away from the top.
  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Section highlighting, home page only.
  React.useEffect(() => {
    if (!onHome) return;
    const sections = nav
      .filter((n) => n.href.startsWith("#"))
      .map((n) => document.getElementById(n.href.replace("#", "")))
      .filter((el): el is HTMLElement => el !== null);

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const hash = `#${e.target.id}`;
          if (e.isIntersecting) setActiveSection(hash);
          else setActiveSection((cur) => (cur === hash ? "" : cur));
        }
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [nav, onHome]);

  // Which nav item is current: a section on the home page, or the page section for other pages.
  const activeKey = onHome
    ? activeSection
    : (nav.find((n) => n.href.startsWith("/") && (pathname === n.href || pathname.startsWith(`${n.href}/`)))?.href ??
      "");

  // Section links only work on the home page, so elsewhere they point back to "/#section".
  const hrefFor = (href: string) => (href.startsWith("#") && !onHome ? `/${href}` : href);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-all duration-500 ease-out",
          scrolled
            ? "border-emerald-400/20 bg-black/85 shadow-[0_12px_40px_-12px_rgba(124,255,178,0.25)] backdrop-blur-xl"
            : "border-emerald-400/10 bg-black/40 backdrop-blur-md"
        )}
      >
        <div
          className={cn(
            "mx-auto flex max-w-6xl items-center justify-between px-4 text-xs transition-[height] duration-500 sm:px-6",
            scrolled ? "h-12" : "h-14"
          )}
        >
          <Link href={onHome ? "#top" : "/"} className="flex items-center gap-2.5 text-emerald-300">
            <Logo className="size-6 shrink-0" />
            {brand}
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {nav.map((n) => {
              const on = activeKey === n.href;
              return (
                <Link
                  key={n.href}
                  href={hrefFor(n.href)}
                  aria-current={on ? "true" : undefined}
                  className={cn(
                    "rounded px-3 py-1.5 transition-colors",
                    on ? "bg-emerald-400/10 text-emerald-300" : "text-zinc-400 hover:text-zinc-100"
                  )}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>

          <span className="text-zinc-500">{version}</span>
        </div>
      </header>

      {/* Phone dock: a floating bar of sections that slides up once you leave the top of the page. */}
      <nav
        aria-label="Sections"
        className={cn(
          "fixed inset-x-3 bottom-3 z-50 transition-all duration-500 ease-out md:hidden",
          scrolled ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-24 opacity-0"
        )}
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div
          className="grid gap-1 rounded-2xl border border-emerald-400/25 bg-black/90 p-1.5 shadow-[0_-10px_40px_-14px_rgba(124,255,178,0.45),0_18px_40px_-12px_rgba(0,0,0,0.9)] backdrop-blur-xl"
          style={{ gridTemplateColumns: `repeat(${nav.length}, minmax(0, 1fr))` }}
        >
          {nav.map((n) => {
            const on = activeKey === n.href;
            return (
              <Link
                key={n.href}
                href={hrefFor(n.href)}
                aria-current={on ? "true" : undefined}
                className={cn(
                  "relative flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 font-mono text-[10px] tracking-tight transition-all active:scale-95",
                  on ? "bg-emerald-400/10 text-emerald-300" : "text-zinc-400 active:bg-white/5"
                )}
              >
                {/* A glowing bar above the current item, like a terminal cursor on the tab. */}
                {on && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-4 -top-1.5 h-0.5 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(124,255,178,0.9)]"
                  />
                )}
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className={cn(on && "drop-shadow-[0_0_6px_rgba(124,255,178,0.7)]")}
                >
                  {ICONS[n.href] ?? <circle cx="12" cy="12" r="2" />}
                </svg>
                <span className="max-w-full truncate">{n.label.replace("./", "")}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
