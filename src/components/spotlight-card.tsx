"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

// Card with a soft light that follows the cursor (CSS var --mx / --my).
export function SpotlightCard({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }

  return (
    <div onMouseMove={handleMove} className={cn("spotlight relative overflow-hidden", className)}>
      {children}
    </div>
  );
}
