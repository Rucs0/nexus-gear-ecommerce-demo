import type { SVGProps } from "react";

// Brand mark: a hexagon (gear/nut) with a hub-and-spoke node at its center,
// standing in for "Nexus" (a connection point) housed inside "Gear" (hardware).
// The hex outline inherits `currentColor` so it matches whichever text color
// it's placed next to (white in the header/docs nav); the hub and spokes stay
// a fixed indigo to echo the "GEAR" half of the wordmark.
function NexusGearLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <path
        d="M29 16 22.5 27.26 9.5 27.26 3 16 9.5 4.74 22.5 4.74Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M16 16 29 16M16 16 9.5 27.26M16 16 9.5 4.74"
        stroke="#818cf8"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="16" cy="16" r="3" fill="#6366f1" />
    </svg>
  );
}

export default NexusGearLogo;
