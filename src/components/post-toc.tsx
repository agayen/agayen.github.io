"use client";

import * as React from "react";

export type TocItem = { id: string; text: string; level: 2 | 3 };

// A section (h2) with its subsections (h3). The heading is null only if a post starts with an h3.
type Section = { heading: TocItem | null; children: TocItem[] };

// Heading position that counts as "the section being read": the last heading that has
// scrolled above this line (px from the top of the viewport) is the current one.
const READING_LINE = 160;

function toSections(items: TocItem[]): Section[] {
  const sections: Section[] = [];
  for (const item of items) {
    if (item.level === 2) {
      sections.push({ heading: item, children: [] });
    } else if (sections.length > 0) {
      sections[sections.length - 1].children.push(item);
    } else {
      sections.push({ heading: null, children: [item] });
    }
  }
  return sections;
}

// Table of contents for a blog post. Highlights the section being read, nests subsections
// under their section, and shows how far through the post the reader is.
// "side" is the sticky sidebar on wide screens; "inline" is a collapsible list above the post
// on narrower screens.
export function PostToc({ items, variant }: { items: TocItem[]; variant: "side" | "inline" }) {
  const [active, setActive] = React.useState<string | null>(null);
  const [progress, setProgress] = React.useState(0);
  const navRef = React.useRef<HTMLElement>(null);

  // The sidebar header types out a command once, like a shell session starting.
  const command = "tree ./sections";
  const [typed, setTyped] = React.useState(0);
  React.useEffect(() => {
    if (typed >= command.length) return;
    const t = window.setTimeout(() => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setTyped(reduced ? command.length : typed + 1);
    }, 60);
    return () => window.clearTimeout(t);
  }, [typed]);

  React.useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    const article = headings[0]?.closest<HTMLElement>(".prose-blog") ?? null;
    if (headings.length === 0 || !article) return;

    let frame = 0;
    const update = () => {
      frame = 0;

      let current: string | null = null;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= READING_LINE) current = heading.id;
      }
      setActive(current);

      // Share of the article that has scrolled past the reading line.
      const rect = article.getBoundingClientRect();
      const passed = (window.innerHeight * 0.35 - rect.top) / rect.height;
      setProgress(Math.min(1, Math.max(0, passed)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  // Keep the highlighted link visible inside the sidebar as the reader moves on.
  React.useEffect(() => {
    const nav = navRef.current;
    if (!nav || !active || nav.clientHeight === 0) return;
    const link = Array.from(nav.querySelectorAll<HTMLAnchorElement>("a[data-toc-id]")).find(
      (a) => a.dataset.tocId === active,
    );
    if (!link) return;
    const box = nav.getBoundingClientRect();
    const target = link.getBoundingClientRect();
    if (target.top < box.top + 80 || target.bottom > box.bottom - 40) {
      nav.scrollTop += target.top - box.top - nav.clientHeight / 2;
    }
  }, [active]);

  if (items.length < 2) return null;

  const percent = Math.round(progress * 100);
  const sections = toSections(items);

  const link = (item: TocItem, on: boolean, number?: number) => (
    <a
      href={`#${item.id}`}
      data-toc-id={item.id}
      aria-current={on ? "location" : undefined}
      className={[
        "toc-line relative flex items-baseline gap-2 rounded-md py-1.5 pr-2 leading-snug transition",
        item.level === 2 ? "pl-3 text-[0.8rem] font-medium" : "pl-3 text-xs",
        on
          ? "bg-emerald-400/10 text-emerald-300"
          : "text-zinc-400 hover:bg-white/[0.03] hover:text-zinc-100",
      ].join(" ")}
    >
      {on && <span aria-hidden="true" className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-emerald-300" />}
      {number !== undefined && (
        <span aria-hidden="true" className="shrink-0 tabular-nums text-[0.65rem] text-amber-300/70">
          {String(number).padStart(2, "0")}
        </span>
      )}
      <span>{item.text}</span>
    </a>
  );

  const tree = (
    <ol className="flex flex-col gap-1">
      {sections.map((section, index) => {
        const { heading, children } = section;
        const sectionOn = !!heading && (active === heading.id || children.some((c) => c.id === active));
        return (
          <li key={heading?.id ?? `section-${index}`}>
            {heading && link(heading, sectionOn, index + 1)}
            {children.length > 0 && (
              <ul className={`flex flex-col gap-0.5 border-l border-emerald-400/15 ${heading ? "ml-3 mt-1 pl-2" : "pl-2"}`}>
                {children.map((child) => (
                  <li key={child.id}>{link(child, active === child.id)}</li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ol>
  );

  // Progress drawn as a text bar, the way a terminal tool would print it.
  const BAR_WIDTH = 16;
  const filled = Math.round(progress * BAR_WIDTH);
  const asciiBar = "█".repeat(filled) + "░".repeat(BAR_WIDTH - filled);

  const bar = (
    <p aria-hidden="true" className="font-mono text-xs tracking-tight text-emerald-300/90">
      [{asciiBar}] <span className="tabular-nums text-zinc-400">{percent}%</span>
    </p>
  );

  if (variant === "side") {
    return (
      <nav
        ref={navRef}
        aria-label="On this page"
        className="toc-scroll sticky top-28 hidden max-h-[calc(100vh-8rem)] flex-col gap-4 overflow-y-auto rounded-2xl border border-emerald-400/20 bg-black/70 p-4 lg:flex"
      >
        <div className="flex flex-col gap-3 px-1 font-mono text-xs">
          <p className="whitespace-nowrap text-zinc-300">
            <span className="text-sky-300">~</span>
            <span className="text-zinc-500">$ </span>
            <span className="text-zinc-100">{command.slice(0, typed)}</span>
            {typed < command.length && <span className="caret" />}
          </p>
          {bar}
        </div>
        {tree}
      </nav>
    );
  }

  return (
    <details className="group rounded-xl border border-emerald-400/20 bg-black/60 p-4 lg:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xs">
        <span className="text-amber-300/90">on this page</span>
        <span className="tabular-nums text-emerald-300/90">{percent}% read</span>
      </summary>
      <div className="mt-4 flex flex-col gap-4">
        {bar}
        {tree}
      </div>
    </details>
  );
}
