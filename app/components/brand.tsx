import Link from "next/link";
import { useId } from "react";
import { markPaths } from "@/lib/logo-paths";

/**
 * The Vamos mark, split into independently animatable layers:
 * `.mark-rings` (outer arcs), `.mark-orbit` (inner arcs) and `.mark-ball`.
 */
export function FootballMark({ className = "" }: { className?: string }) {
  const maskId = `vamos-ball-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg viewBox="0 0 128 128" fill="none" className={`football-mark ${className}`} aria-hidden="true">
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="128" height="128">
          <circle cx="64" cy="64" r="40" fill="#fff" />
          <path d={markPaths.seams} stroke="#000" strokeWidth="2.4" strokeLinejoin="round" />
          <path d={markPaths.pentagons} fill="#000" />
        </mask>
      </defs>
      <g className="mark-rings" stroke="currentColor" strokeWidth="7"><path d={markPaths.rings} /></g>
      <g className="mark-orbit" stroke="currentColor">
        <path d={markPaths.orbit} strokeWidth="3.5" />
        <path d={markPaths.ticks} strokeWidth="2" />
      </g>
      <g className="mark-ball">
        <circle cx="64" cy="64" r="40" fill="currentColor" mask={`url(#${maskId})`} />
        <circle cx="64" cy="64" r="40.6" stroke="currentColor" strokeWidth="1.6" />
      </g>
    </svg>
  );
}

export function Logo({ homeLabel, onClick }: { homeLabel: string; onClick?: () => void }) {
  return (
    <Link href="/" className="brand" aria-label={homeLabel} onClick={onClick}>
      <FootballMark />
      <span className="brand-type">VAMOS<span>FOOTBALL FITNESS</span></span>
    </Link>
  );
}

export function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d={diagonal ? "M6 18 18 6M6 6h12v12" : "M4 12h16m-7-7 7 7-7 7"} />
    </svg>
  );
}
