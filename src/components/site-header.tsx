"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/logo";

type NavItem = { label: string; href: string };

// Short glyphs for the phone dock, keyed by nav href.
const GLYPH: Record<string, string> = {
  "#work": "▣",
  "#log": "◎",
  "#stack": "≡",
  "#contact": "✉",
};

// Sticky top bar for desktop, plus a bottom dock on phones.
// Both highlight the section currently in view.
export function SiteHeader({ nav, brand, version }: { nav: NavItem[]; brand: string; version: string }) {
  const [active, setActive] = React.useState("");
  const [scrolled, setScrolled] = React.useState(false);

  // Tighten the bar and reveal the phone dock once the page has scrolled away from the top.
  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    const sections = nav
      .map((n) => document.getElementById(n.href.replace("#", "")))
      .filter((el): el is HTMLElement => el !== null);

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const hash = `#${e.target.id}`;
          if (e.isIntersecting) setActive(hash);
          else setActive((cur) => (cur === hash ? "" : cur));
        }
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [nav]);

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
          <a href="#top" className="flex items-center gap-2.5 text-emerald-300">
            <Logo className="size-6 shrink-0" />
            {brand}
          </a>

          <nav className="hidden items-center gap-1 md:flex">
            {nav.map((n) => {
              const on = active === n.href;
              return (
                <a
                  key={n.href}
                  href={n.href}
                  aria-current={on ? "true" : undefined}
                  className={cn(
                    "rounded px-3 py-1.5 transition-colors",
                    on ? "bg-emerald-400/10 text-emerald-300" : "text-zinc-400 hover:text-zinc-100"
                  )}
                >
                  {n.label}
                </a>
              );
            })}
          </nav>

          <span className="text-zinc-500">{version}</span>
        </div>
      </header>

      {/* Phone dock: a floating bar of sections that slides up once you leave the hero. */}
      <nav
        aria-label="Sections"
        className={cn(
          "fixed inset-x-4 bottom-4 z-50 transition-all duration-500 ease-out md:hidden",
          scrolled ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-24 opacity-0"
        )}
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="grid grid-cols-4 gap-1 rounded-2xl border border-emerald-400/20 bg-black/80 p-1.5 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.9),0_0_30px_-8px_rgba(124,255,178,0.35)] backdrop-blur-xl">
          {nav.map((n) => {
            const on = active === n.href;
            return (
              <a
                key={n.href}
                href={n.href}
                aria-current={on ? "true" : undefined}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-xl py-2 text-[11px] transition-colors",
                  on ? "bg-emerald-400/15 text-emerald-300" : "text-zinc-400 active:bg-white/5"
                )}
              >
                <span className={cn("text-base leading-none", on && "text-glow")}>{GLYPH[n.href] ?? "•"}</span>
                <span>{n.label.replace("./", "")}</span>
              </a>
            );
          })}
        </div>
      </nav>
    </>
  );
}
