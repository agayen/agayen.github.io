// Copies text to the clipboard. Some embedded views refuse clipboard access, so if the browser
// says no, the text is offered in a prompt for the reader to copy by hand (where prompts are
// allowed at all). Returns true only when the clipboard accepted the text.
export async function copyText(text: string, promptLabel: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      window.prompt(promptLabel, text);
    } catch {
      // Prompts are blocked in some embedded views too; nothing more can be offered there.
    }
    return false;
  }
}

// Icons for copy buttons: two overlapping sheets, then a tick once the text is copied.
export const COPY_ICON =
  '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
export const CHECK_ICON =
  '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

// Adds a small icon-only copy button to `host` for the post HTML, which React does not render.
// The button takes no focus on mousedown, so clicking it never scrolls the page to bring it into view.
// Returns a cleanup function that removes the button and its listener.
export function mountCopyButton({
  host,
  className,
  getText,
  label,
  promptLabel,
}: {
  host: HTMLElement;
  className: string;
  getText: () => string;
  label: string;
  promptLabel: string;
}): () => void {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `${className} copy-icon`;
  button.innerHTML = COPY_ICON;
  button.title = label;
  button.setAttribute("aria-label", label);

  let reset = 0;
  const onMouseDown = (event: MouseEvent) => event.preventDefault();
  const onClick = async () => {
    const copied = await copyText(getText(), promptLabel);
    button.innerHTML = copied ? CHECK_ICON : COPY_ICON;
    button.classList.toggle("is-copied", copied);
    window.clearTimeout(reset);
    reset = window.setTimeout(() => {
      button.innerHTML = COPY_ICON;
      button.classList.remove("is-copied");
    }, 2000);
  };

  button.addEventListener("mousedown", onMouseDown);
  button.addEventListener("click", onClick);
  host.append(button);

  return () => {
    window.clearTimeout(reset);
    button.removeEventListener("mousedown", onMouseDown);
    button.removeEventListener("click", onClick);
    button.remove();
  };
}
