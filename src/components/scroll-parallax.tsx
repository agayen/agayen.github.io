"use client";

import * as React from "react";

// Moves its child vertically as the page scrolls. speed > 0 lags behind the page,
// speed < 0 moves ahead of it. The shift is capped so it never drifts far.
export function ScrollParallax({
  speed = 0.1,
  max = 120,
  children,
  className,
}: {
  speed?: number;
  max?: number;
  children: React.ReactNode;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    // Skip on phones: the shifted text looks off on narrow screens and costs battery.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(min-width: 768px)").matches) return;
    const el = ref.current;
    if (!el) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const shift = Math.max(-max, Math.min(max, window.scrollY * speed));
      el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [speed, max]);

  return (
    <div ref={ref} className={className} style={{ willChange: "transform" }}>
      {children}
    </div>
  );
}
