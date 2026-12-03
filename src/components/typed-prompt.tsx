"use client";

import * as React from "react";

// Shell prompt whose command types out once it scrolls into view.
export function TypedPrompt({ cmd }: { cmd: string }) {
  const ref = React.useRef<HTMLParagraphElement>(null);
  const [typed, setTyped] = React.useState(0);
  const [started, setStarted] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setTyped(cmd.length);
        } else {
          setStarted(true);
        }
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [cmd]);

  React.useEffect(() => {
    if (!started || typed >= cmd.length) return;
    const t = setTimeout(() => setTyped((n) => n + 1), 40);
    return () => clearTimeout(t);
  }, [started, typed, cmd]);

  return (
    <p ref={ref} className="w-fit rounded-md border border-emerald-400/25 bg-black/70 px-4 py-2 font-mono text-sm">
      {/* Full command for crawlers and screen readers; the animated copy is hidden from both. */}
      <span className="sr-only">abhijit@infra:~$ {cmd}</span>
      <span aria-hidden="true">
      <span className="text-amber-300">abhijit@infra</span>
      <span className="text-zinc-500">:</span>
      <span className="text-sky-300">~</span>
      <span className="text-zinc-500">$ </span>
      <span className="text-zinc-100">{cmd.slice(0, typed)}</span>
      {typed < cmd.length && <span className="caret" />}
      </span>
    </p>
  );
}
