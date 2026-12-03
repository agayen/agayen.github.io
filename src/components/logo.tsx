// The site mark: a green prompt chevron, a cursor block and a network node.
// Same geometry as src/app/icon.svg so the header and the browser tab match.
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      width="24"
      height="24"
      role="img"
      aria-label="Abhijit Gayen logo"
      className={className}
    >
      <rect width="64" height="64" rx="14" fill="#07100d" />
      <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="13.25" fill="none" stroke="#245442" strokeWidth="1.5" />
      <path d="M18 22 L30 32 L18 42" fill="none" stroke="#7cffb2" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="36" y="40" width="14" height="5" rx="2" fill="#7cffb2" />
      <circle cx="46" cy="20" r="3.5" fill="#38bdf8" />
    </svg>
  );
}
