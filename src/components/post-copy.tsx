"use client";

import * as React from "react";
import { mountCopyButton } from "@/lib/clipboard";

// Adds copy buttons to the post body once the HTML has rendered:
// - each section heading gets a button that copies the section's URL (shown on hover);
// - each code block gets a button that copies its code.
// The buttons are plain DOM, so the post HTML itself stays static and crawlable.
export function PostCopy() {
  React.useEffect(() => {
    const cleanups: (() => void)[] = [];

    document.querySelectorAll<HTMLElement>(".prose-blog h2[id], .prose-blog h3[id]").forEach((heading) => {
      cleanups.push(
        mountCopyButton({
          host: heading,
          className: "copy-button copy-reveal",
          getText: () => `${window.location.origin}${window.location.pathname}#${heading.id}`,
          label: "Copy link to this section",
          promptLabel: "Copy link to this section:",
        }),
      );
    });

    document.querySelectorAll<HTMLElement>(".prose-blog .code-block").forEach((block) => {
      const bar = block.querySelector<HTMLElement>(".code-bar");
      const code = block.querySelector("code");
      if (!bar || !code) return;
      cleanups.push(
        mountCopyButton({
          host: bar,
          className: "copy-button",
          getText: () => code.textContent ?? "",
          label: "Copy code",
          promptLabel: "Copy this code:",
        }),
      );
    });

    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  return null;
}
