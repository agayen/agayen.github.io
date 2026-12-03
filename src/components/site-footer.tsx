import Link from "next/link";
import site from "@/content/site.json";

// The footer on every page, styled like the rest of the terminal: a status line, the site map,
// the contact links, then a shell-style closing line. Links to sections go to the home page.
export function SiteFooter() {
  const { meta, nav, contact, footer } = site;

  const sectionHref = (href: string) => (href.startsWith("#") ? `/${href}` : href);
  const isExternal = (href: string) => /^https?:/.test(href);

  return (
    <footer className="mt-auto flex flex-col gap-10 border-t border-emerald-400/15 pt-12 font-mono text-xs text-zinc-500">
      <div className="flex flex-col gap-10 sm:flex-row sm:justify-between sm:gap-12">
        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-2 text-emerald-300">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_rgba(124,255,178,0.9)]"
            />
            {meta.status}
          </p>
          <p className="text-zinc-500">{meta.location}</p>
        </div>

        {/* Stacked on phones so long contact lines such as the LinkedIn address are never broken up. */}
        <div className="flex flex-col gap-10 sm:grid sm:grid-cols-2 sm:gap-14">
          <nav aria-label="Footer sections" className="flex flex-col gap-3">
            <p className="text-zinc-600">{"// sections"}</p>
            <ul className="flex flex-col gap-2.5">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={sectionHref(n.href)} className="transition hover:text-emerald-300">
                    {n.label.replace("./", "")}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col gap-3">
            <p className="text-zinc-600">{"// contact"}</p>
            <ul className="flex flex-col gap-2.5">
              {contact.links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    {...(isExternal(l.href) ? { target: "_blank", rel: "noreferrer noopener" } : {})}
                    className="break-all transition hover:text-emerald-300"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-emerald-400/10 pb-2 pt-5 text-[11px] text-zinc-600 sm:flex-row sm:items-center sm:justify-between">
        <span>
          <span aria-hidden="true" className="text-emerald-400/70">
            ${" "}
          </span>
          {footer.left}
        </span>
        <span>
          {footer.right} · {meta.version}
        </span>
      </div>
    </footer>
  );
}
