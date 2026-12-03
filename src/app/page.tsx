import Link from "next/link";
import site from "@/content/site.json";
import { SITE_URL } from "@/lib/site-url";
import { NetworkHero } from "@/components/network-hero";
import { TerminalTyper } from "@/components/terminal-typer";
import { TypedPrompt } from "@/components/typed-prompt";
import { SiteHeader } from "@/components/site-header";
import { ScrollProgress } from "@/components/scroll-progress";
import { Reveal } from "@/components/reveal";
import { SpotlightCard } from "@/components/spotlight-card";
import { CountUp } from "@/components/count-up";
import { CopyButton } from "@/components/copy-button";
import { ScrollParallax } from "@/components/scroll-parallax";
import { TimelineProgress } from "@/components/timeline-progress";

// Every piece of text on this page comes from src/content/site.json.
const panel = "rounded-xl border border-emerald-400/20 bg-black/60";
const label = "text-[11px] uppercase tracking-[0.25em] text-zinc-500";

// Structured data so search engines can tie the name, role and profiles together.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Abhijit Gayen",
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#webpage`,
      url: SITE_URL,
      name: site.meta.title,
      description: site.meta.description,
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: `${SITE_URL}/opengraph-image.png`,
        width: 1200,
        height: 630,
      },
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Abhijit Gayen",
      url: SITE_URL,
      email: `mailto:${site.contact.links[0].label}`,
      jobTitle: "Platform & Backend Engineer",
      description: site.hero.summary,
      worksFor: { "@type": "Organization", name: "Tether" },
      address: { "@type": "PostalAddress", addressLocality: "Kolkata", addressCountry: "IN" },
      alumniOf: [
        { "@type": "CollegeOrUniversity", name: "IIT Guwahati" },
        { "@type": "CollegeOrUniversity", name: "Ramakrishna Mission Vivekananda Centenary College" },
      ],
      knowsAbout: [
        "GPU infrastructure",
        "Multi-node inference",
        "InfiniBand networking",
        "NVLink Fabric Manager",
        "Kubernetes",
        "KubeVirt",
        "Distributed systems",
        "Blockchain indexers",
      ],
      sameAs: site.contact.links.filter((l) => l.href.startsWith("https://")).map((l) => l.href),
    },
  ],
};

export default function Home() {
  const { meta, hero, nav, metrics, work, experience, stack, education, achievements, contact, footer } = site;
  const allStack = stack.groups.flatMap((g) => g.items);

  return (
    <main className="relative z-10 min-h-screen overflow-x-hidden font-mono text-zinc-300">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      {/* Animated backdrop: network graph plus drifting colour blobs */}
      {/* Sits behind all page content (-z-10) so static sections are not painted over. */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#05070a]">
        <div className="glow-orb -left-40 -top-40 h-[32rem] w-[32rem] bg-emerald-500/40" />
        <div
          className="glow-orb -right-40 top-[30%] h-[28rem] w-[28rem] bg-sky-500/30"
          style={{ animationDelay: "-6s" }}
        />
        <NetworkHero />
      </div>

      <ScrollProgress />
      <SiteHeader nav={nav} brand={SITE_URL.replace(/^https?:\/\//, "")} version={meta.version} />

      <div className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        {/* Hero */}
        <section id="top" className="relative grid min-h-[92vh] items-center gap-12 pb-10 pt-28 md:grid-cols-[1.1fr_1fr]">
          <ScrollParallax speed={0.12} max={90}>
          <div className="relative flex flex-col gap-6">
            <span className="rise inline-flex w-fit items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-emerald-300">
              <span className="pulse-dot size-1.5 rounded-full bg-emerald-300" />
              {meta.status}
            </span>

            <p className="rise text-xs uppercase tracking-[0.3em] text-zinc-500" style={{ animationDelay: "120ms" }}>
              {hero.eyebrow}
            </p>

            <h1
              className="rise text-6xl font-bold leading-[0.9] tracking-tight text-zinc-50 sm:text-8xl"
              style={{ animationDelay: "200ms" }}
            >
              <span className="block">{hero.firstName}</span>{" "}
              <span className="text-gradient block">{hero.lastName}</span>
            </h1>

            <p
              className="rise max-w-lg text-base leading-relaxed text-zinc-400 sm:text-lg"
              style={{ animationDelay: "320ms" }}
            >
              {hero.summary}
            </p>

            <div className="rise flex flex-wrap gap-3 text-sm" style={{ animationDelay: "420ms" }}>
              {hero.buttons.map((b) => (
                <a
                  key={b.label}
                  href={b.href}
                  className={
                    b.primary
                      ? "rounded-md bg-emerald-300 px-5 py-2.5 font-semibold text-black shadow-[0_0_30px_-6px_#7cffb2] transition hover:bg-emerald-200"
                      : "rounded-md border border-zinc-700 px-5 py-2.5 text-zinc-200 transition hover:border-emerald-400/50 hover:text-emerald-200"
                  }
                >
                  {b.label}
                </a>
              ))}
            </div>
          </div>
          </ScrollParallax>

          <ScrollParallax speed={-0.05} max={70}>
          <div className="float relative">
            {/* Gradient rim around the terminal window */}
            <div className="rounded-xl bg-gradient-to-br from-emerald-400/50 via-emerald-400/5 to-sky-400/40 p-px shadow-[0_30px_80px_-30px_rgba(124,255,178,0.35)]">
              <div className={`${panel} relative min-h-[300px] p-5`}>
                <div className="mb-4 flex gap-2">
                  <span className="size-2.5 rounded-full bg-red-400/70" />
                  <span className="size-2.5 rounded-full bg-amber-300/70" />
                  <span className="size-2.5 rounded-full bg-emerald-400/70" />
                  <span className="ml-3 text-xs text-zinc-500">{hero.terminal.title}</span>
                </div>
                <TerminalTyper lines={hero.terminal.lines} />
              </div>
            </div>
          </div>
          </ScrollParallax>
        </section>

        {/* Metrics */}
        <section className="py-10">
          <Reveal>
            <div className={`${panel} grid grid-cols-2 divide-x divide-y divide-emerald-400/10 overflow-hidden md:grid-cols-4 md:divide-y-0`}>
              {metrics.map((m) => (
                <div key={m.label} className="flex flex-col gap-2 p-6 md:p-8">
                  <span className="text-4xl font-bold text-zinc-50 sm:text-5xl">
                    <span className="text-gradient">
                      <CountUp value={m.value} prefix={m.prefix} suffix={m.suffix} />
                    </span>
                  </span>
                  <span className="text-sm text-zinc-200">{m.label}</span>
                  <span className="text-xs text-zinc-500">{m.detail}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Work */}
        <section id="work" className="flex flex-col gap-8 py-20">
          <h2 className="sr-only">Selected work</h2>
          <TypedPrompt cmd={work.command} />
          <div className="grid gap-4 md:grid-cols-3">
            {work.items.map((f, i) => (
              <Reveal key={f.name} delay={i * 120} variant="scale" className="h-full">
                <SpotlightCard className={`${panel} h-full p-6`}>
                  <Link href={f.href} className="group flex h-full flex-col gap-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-amber-300/90">{f.kind}</span>
                      <span className="text-zinc-600 transition group-hover:text-emerald-300">↗</span>
                    </div>
                    <span className="text-lg font-semibold text-emerald-300">{f.name}</span>
                    <span className="text-sm leading-relaxed text-zinc-400">{f.desc}</span>
                  </Link>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Git log: experience */}
        <section id="log" className="flex flex-col gap-8 py-20">
          <h2 className="sr-only">Work experience</h2>
          <TypedPrompt cmd={experience.command} />
          <TimelineProgress>
          <ol className="flex flex-col">
            {experience.commits.map((c, i) => (
              <li key={c.hash} className="relative border-l border-emerald-400/30 pb-8 pl-6 last:pb-0 md:pl-10">
                <span className="absolute -left-[5px] top-7 size-2.5 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" />
                <Reveal delay={i * 60}>
                  <SpotlightCard className={`${panel} p-5 md:p-6`}>
                    <details className="group" open={c.current}>
                      <summary className="flex cursor-pointer list-none flex-col gap-2 md:flex-row md:items-center md:gap-6">
                        <span className="w-20 shrink-0 text-xs text-zinc-500">{c.date}</span>
                        <span className="text-amber-300">{c.hash}</span>
                        <span className="flex-1 text-sm text-zinc-100 transition-colors group-open:text-emerald-300">
                          {c.message}
                        </span>
                        {c.current && (
                          <span className="rounded bg-emerald-400/15 px-1.5 text-[10px] uppercase text-emerald-300">
                            HEAD
                          </span>
                        )}
                        <span className="text-xs text-zinc-500 transition-transform group-open:rotate-90">▸</span>
                      </summary>
                      <div className="mt-5 flex flex-col gap-4 md:pl-[6.5rem]">
                        <p className="text-xs text-zinc-500">
                          {c.role} · <span className="text-sky-300">{c.company}</span>
                        </p>
                        <ul className="flex flex-col gap-2 text-sm leading-relaxed text-zinc-300">
                          {c.details.map((d) => (
                            <li key={d} className="flex gap-3">
                              <span className="text-emerald-300">+</span>
                              <span>{d}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="flex flex-wrap gap-2">
                          {c.stack.map((t) => (
                            <span
                              key={t}
                              className="rounded border border-emerald-400/20 bg-emerald-400/5 px-2 py-0.5 text-[11px] text-emerald-200"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    </details>
                  </SpotlightCard>
                </Reveal>
              </li>
            ))}
          </ol>
          </TimelineProgress>
        </section>

        {/* Stack */}
        <section id="stack" className="flex flex-col gap-8 py-20">
          <h2 className="sr-only">Technology stack</h2>
          <TypedPrompt cmd={stack.command} />

          <Reveal>
            <div className="marquee-mask overflow-hidden border-y border-emerald-400/15 py-4">
              <div className="marquee-track flex w-max">
                {[...allStack, ...allStack].map((t, i) => (
                  <span key={i} className="flex shrink-0 items-center gap-6 pr-6 text-sm uppercase tracking-[0.2em] text-zinc-400">
                    {t}
                    <span className="text-emerald-400/60">◆</span>
                  </span>
                ))}
              </div>
            </div>
          </Reveal>

          <div className="grid gap-4 md:grid-cols-2">
            {stack.groups.map((g, i) => (
              <Reveal key={g.label} delay={i * 100} variant={i % 2 ? "right" : "left"} className="h-full">
                <SpotlightCard className={`${panel} h-full p-6`}>
                  <div className="flex flex-col gap-4">
                    <span className="text-xs uppercase tracking-widest text-amber-300">{g.label}</span>
                    <div className="flex flex-wrap gap-2">
                      {g.items.map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-zinc-700/80 bg-zinc-900/60 px-2.5 py-1 text-sm text-zinc-200 transition hover:border-emerald-400/50 hover:text-emerald-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Education + achievements */}
        <section className="grid gap-4 py-20 md:grid-cols-2">
          <h2 className="sr-only">Education and achievements</h2>
          <Reveal className="h-full">
            <SpotlightCard className={`${panel} flex h-full flex-col gap-4 p-7`}>
              <span className={label}>$ {education.command}</span>
              {education.items.map((i) => (
                <span key={i} className="flex gap-3 text-sm text-zinc-300">
                  <span className="text-emerald-300">▸</span>
                  {i}
                </span>
              ))}
            </SpotlightCard>
          </Reveal>
          <Reveal delay={120} className="h-full">
            <SpotlightCard className={`${panel} flex h-full flex-col gap-4 p-7`}>
              <span className={label}>$ {achievements.command}</span>
              {achievements.items.map((i) => (
                <span key={i} className="flex gap-3 text-sm text-zinc-300">
                  <span className="text-amber-300">★</span>
                  {i}
                </span>
              ))}
            </SpotlightCard>
          </Reveal>
        </section>

        {/* Contact */}
        <section id="contact" className="flex flex-col gap-8 py-20">
          <h2 className="sr-only">Contact Abhijit Gayen</h2>
          <TypedPrompt cmd={contact.command} />
          <Reveal variant="scale">
            <div className={`${panel} relative overflow-hidden p-8 sm:p-14`}>
              <div className="glow-orb -right-24 -top-24 h-72 w-72 bg-emerald-400/30" />
              <h2 className="relative text-4xl font-bold leading-tight sm:text-6xl">
                <span className="text-gradient">{contact.heading}</span>
                <span className="caret" />
              </h2>

              <div className="relative mt-10 grid gap-3 sm:grid-cols-2">
                {contact.links.map((l) => {
                  const external = l.href.startsWith("http");
                  return (
                    <a
                      key={l.href}
                      href={l.href}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noreferrer" : undefined}
                      className="group flex items-center justify-between gap-4 rounded-lg border border-emerald-400/15 bg-black/40 px-4 py-3 text-sm transition hover:border-emerald-400/50 hover:bg-emerald-400/5"
                    >
                      <span className="truncate text-emerald-200">{l.label}</span>
                      <span className="text-zinc-600 transition group-hover:translate-x-1 group-hover:text-emerald-300">
                        {external ? "↗" : "→"}
                      </span>
                    </a>
                  );
                })}
              </div>

              <div className="relative mt-6">
                <CopyButton text={contact.links[0].label} label={`$ copy ${contact.links[0].label}`} />
              </div>
            </div>
          </Reveal>
        </section>

        <footer className="flex flex-col justify-between gap-2 border-t border-emerald-400/10 pt-6 text-xs text-zinc-600 sm:flex-row">
          <span>{footer.left}</span>
          <span>{footer.right}</span>
        </footer>
      </div>
    </main>
  );
}
