"use client";

import * as React from "react";
import { copyText } from "@/lib/clipboard";

// Icon-only copy button for a tag's link. Copies the absolute URL it is given, then shows a tick
// for two seconds. If the clipboard refuses, the link is shown to copy by hand.
export function CopyLinkButton({ url, label }: { url: string; label: string }) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef(0);

  React.useEffect(() => {
    const current = timer;
    return () => window.clearTimeout(current.current);
  }, []);

  const onCopy = async () => {
    const ok = await copyText(url, `Copy link to ${label}:`);
    setCopied(ok);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={onCopy}
      // Taking no focus on mousedown stops the browser scrolling the page to reach the button.
      onMouseDown={(event) => event.preventDefault()}
      title={`Copy link to ${label}`}
      aria-label={`Copy link to ${label}`}
      className="flex items-center justify-center px-2 py-1 text-teal-300/70 transition hover:bg-teal-400/10 hover:text-teal-100"
    >
      {copied ? (
        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-emerald-300">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      )}
    </button>
  );
}
