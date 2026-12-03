import { NetworkHero } from "@/components/network-hero";

// Animated backdrop shared by every page: network graph plus drifting colour blobs.
// Sits behind all page content (-z-10) so static sections are not painted over.
export function SiteBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#05070a]">
      <div className="glow-orb -left-40 -top-40 h-[32rem] w-[32rem] bg-emerald-500/40" />
      <div className="glow-orb -right-40 top-[30%] h-[28rem] w-[28rem] bg-sky-500/30" style={{ animationDelay: "-6s" }} />
      <NetworkHero />
    </div>
  );
}
