"use client";

import * as React from "react";

// Wraps a timeline and draws a glowing line down its left edge that fills as you scroll through it.
export function TimelineProgress({ children }: { children: React.ReactNode }) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const barRef = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (barRef.current) barRef.current.style.transform = "scaleY(1)";
      return;
    }
    const wrap = wrapRef.current;
    if (!wrap) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = wrap.getBoundingClientRect();
      // Progress runs from when the top of the timeline reaches 75% down the screen
      // to when its bottom reaches the same point.
      const start = window.innerHeight * 0.75;
      const p = Math.max(0, Math.min(1, (start - rect.top) / rect.height));
      if (barRef.current) barRef.current.style.transform = `scaleY(${p.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative">
      <span
        ref={barRef}
        aria-hidden="true"
        className="timeline-bar pointer-events-none absolute left-0 top-0 h-full w-px origin-top"
        style={{ transform: "scaleY(0)" }}
      />
      {children}
    </div>
  );
}
