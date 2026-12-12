import Link from "next/link";
import { useId } from "react";
import { cn } from "@/lib/cn";

const layer = "origin-[300px_300px] transition-transform duration-850 ease-out-expo transform-view";
type LogoVariant = "black" | "orange" | "white";

/**
 * The Vamos mark, split into independently animatable layers (outer rings, inner orbit, ball).
 * `motion` adds an ambient loop (counter-rotating arcs or a spinning ball) or a one-off kick.
 * The layers react to hovering a `group/brand` (logo) or `group/download` ancestor.
 */
export function FootballMark({ className, motion, variant }: { className?: string; motion?: "orbit" | "ball" | "kick"; variant?: LogoVariant }) {
  return (
    <svg viewBox="0 0 600 600" fill="none" className={cn("size-13 shrink-0 overflow-visible text-accent", className)} aria-hidden="true">
      <MarkLayer fragments={["Group-120", "Group-123"]} variant={variant} className={cn(layer, "group-hover/brand:rotate-180 group-hover/download:rotate-45", motion === "orbit" && "motion-safe:animate-mark-rings")} />
      <MarkLayer fragments={["Fill-124", "Fill-126", "Stroke-128"]} variant={variant} className={cn(layer, "group-hover/brand:rotate-[-150deg] group-hover/download:-rotate-90", motion === "orbit" && "motion-safe:animate-mark-orbit")} />
      <MarkLayer fragments={["Group-117"]} variant={variant} className={cn(layer, "group-hover/brand:rotate-120 group-hover/brand:scale-96 group-hover/download:rotate-[-40deg]", motion === "ball" && "motion-safe:animate-mark-ball", motion === "kick" && "motion-safe:animate-mark-kick")} />
    </svg>
  );
}

function MarkLayer({ fragments, variant, className }: { fragments: string[]; variant?: LogoVariant; className: string }) {
  const maskId = `vamos-mark-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  // Center the source mark at (300, 300) so every layer shares a rotation axis.
  const artwork = (
    <g transform="translate(31.633 9.126)">
      {fragments.map(fragment => <use key={fragment} href={`/vamos-${variant ?? "white"}.svg#${fragment}`} />)}
    </g>
  );
  return (
    <g className={className}>
      {variant ? artwork : (
        <>
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="600">{artwork}</mask>
          </defs>
          <rect width="600" height="600" fill="currentColor" mask={`url(#${maskId})`} />
        </>
      )}
    </g>
  );
}

export function Logo({ homeLabel, onClick, inverse = false, className }: {
  homeLabel: string;
  onClick?: () => void;
  inverse?: boolean;
  className?: string;
}) {
  return (
    <Link href="/" className={cn("group/brand inline-flex w-fit shrink-0 items-center gap-2.5", className)} aria-label={homeLabel} onClick={onClick}>
      <FootballMark motion="kick" variant={inverse ? "black" : "orange"} className="max-tablet:size-10.75" />
      <svg viewBox="315 754 448 204" className="h-auto w-28 shrink-0 max-tablet:w-24.5" aria-hidden="true">
        <image href={`/vamos-${inverse ? "black" : "white"}.svg`} width="1080" height="1080" />
      </svg>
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
