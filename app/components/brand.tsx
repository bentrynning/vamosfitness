import Link from "next/link";
import { useId } from "react";
import { cn } from "@/lib/cn";
import { markPaths } from "@/lib/logo-paths";

const layer = "origin-[64px_64px] transition-transform duration-850 ease-out-expo transform-view";

/**
 * The Vamos mark, split into independently animatable layers (outer rings, inner orbit, ball).
 * `motion` adds an ambient loop (counter-rotating arcs or a spinning ball) or a one-off kick.
 * The layers react to hovering a `group/brand` (logo) or `group/download` ancestor.
 */
export function FootballMark({ className, motion }: { className?: string; motion?: "orbit" | "ball" | "kick" }) {
  const maskId = `vamos-ball-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg viewBox="0 0 128 128" fill="none" className={cn("size-13 shrink-0 overflow-visible text-accent", className)} aria-hidden="true">
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="128" height="128">
          <circle cx="64" cy="64" r="40" fill="#fff" />
          <path d={markPaths.seams} stroke="#000" strokeWidth="2.4" strokeLinejoin="round" />
          <path d={markPaths.pentagons} fill="#000" />
        </mask>
      </defs>
      <g className={cn(layer, "group-hover/brand:rotate-180 group-hover/download:rotate-45", motion === "orbit" && "motion-safe:animate-mark-rings")} stroke="currentColor" strokeWidth="7"><path d={markPaths.rings} /></g>
      <g className={cn(layer, "group-hover/brand:rotate-[-150deg] group-hover/download:-rotate-90", motion === "orbit" && "motion-safe:animate-mark-orbit")} stroke="currentColor">
        <path d={markPaths.orbit} strokeWidth="3.5" />
        <path d={markPaths.ticks} strokeWidth="2" />
      </g>
      <g className={cn(layer, "group-hover/brand:rotate-120 group-hover/brand:scale-96 group-hover/download:rotate-[-40deg]", motion === "ball" && "motion-safe:animate-mark-ball", motion === "kick" && "motion-safe:animate-mark-kick")}>
        <circle cx="64" cy="64" r="40" fill="currentColor" mask={`url(#${maskId})`} />
        <circle cx="64" cy="64" r="40.6" stroke="currentColor" strokeWidth="1.6" />
      </g>
    </svg>
  );
}

export function Logo({ homeLabel, onClick, inverse = false, className }: {
  homeLabel: string;
  onClick?: () => void;
  inverse?: boolean;
  className?: string;
}) {
  return (
    <Link href="/" className={cn("group/brand inline-flex w-fit items-center gap-2.5", className)} aria-label={homeLabel} onClick={onClick}>
      <FootballMark motion="kick" className={cn("max-tablet:size-10.75", inverse && "text-background")} />
      <span className={cn("font-heading text-[32px] font-extrabold italic leading-[0.9] tracking-[-0.02em] max-tablet:text-[28px]", inverse ? "text-background" : "text-foreground")}>
        VAMOS
        <span className="ml-0.75 mt-1.75 block font-sans text-[7px] font-medium not-italic tracking-[0.24em] max-tablet:text-[6px]">FOOTBALL FITNESS</span>
      </span>
    </Link>
  );
}

export function Arrow({ diagonal = false, className }: { diagonal?: boolean; className?: string }) {
  return (
    <svg data-arrow="" className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14m-5-5 5 5-5 5" transform={diagonal ? "rotate(-45 12 12)" : undefined} />
    </svg>
  );
}
