"use client";

import * as React from "react";

// Types out lines one character at a time, then holds. Respects reduced motion.
export function TerminalTyper({ lines }: { lines: string[] }) {
  const [shown, setShown] = React.useState<string[]>([]);

  React.useEffect(() => {
    let cancelled = false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let line = 0;
    let char = 0;
    const out: string[] = [];

    // Commands ("$ ...") type out character by character.
    // Output lines appear all at once, straight after the command.
    const tick = () => {
      if (cancelled || line >= lines.length) return;
      const full = lines[line];
      const isCmd = full.startsWith("$ ");

      if (!isCmd) {
        out.push(full);
        setShown([...out]);
        line++;
        setTimeout(tick, 180);
        return;
      }

      if (char === 0) out.push("");
      char++;
      out[line] = full.slice(0, char);
      setShown([...out]);
      if (char >= full.length) {
        line++;
        char = 0;
        setTimeout(tick, 350);
      } else {
        setTimeout(tick, 45);
      }
    };
    // Start on the next tick so the state update is not made synchronously inside the effect.
    const start = setTimeout(() => (reduce ? setShown(lines) : tick()), 0);
    return () => {
      cancelled = true;
      clearTimeout(start);
    };
  }, [lines]);

  return (
    <div className="flex flex-col gap-1 font-mono text-sm">
      {/* Full transcript for crawlers and screen readers; the typed copy is hidden from both. */}
      <div className="sr-only">
        {lines.map((l, i) => (
          <p key={i}>{l}</p>
        ))}
      </div>
      <div aria-hidden="true" className="flex flex-col gap-1">
      {shown.map((l, i) =>
        l.startsWith("$ ") ? (
          <p key={i}>
            <span className="text-amber-300">$ </span>
            <span className="text-zinc-100">{l.slice(2)}</span>
          </p>
        ) : (
          <p key={i} className="text-emerald-300/90">
            {l}
          </p>
        )
      )}
      <span className="caret" />
      </div>
    </div>
  );
}
