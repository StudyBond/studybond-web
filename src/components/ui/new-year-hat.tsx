"use client";

import { useNewYear } from "@/lib/use-new-year";

/* The New Year party hat on the diamond of the logo, and on the roof of the
   Home icon in the phone tab bar, where there is no logo. It goes on at midnight
   in Nigeria and comes off by itself.

   Put it beside the logo or icon, inside a wrapper with position: relative. */

const ART = {
  mark: { viewBox: "0 0 212 193", place: "translate(69 24) rotate(-14) scale(0.65)" },
  home: { viewBox: "0 0 24 24", place: "translate(11.4 4.8) rotate(-14) scale(0.085)" },
  lockup: { viewBox: "0 0 712 350", place: "translate(88 104) rotate(-14) scale(0.54)" },
} as const;

export function NewYearHat({ on }: { on: keyof typeof ART }) {
  if (!useNewYear()) return null;

  return (
    <svg
      viewBox={ART[on].viewBox}
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none" }}
    >
      <g transform={ART[on].place}>
        <path fill="#F2BC4B" d="M0 -124L56 0Q0 26 -56 0Z" />
        <path fill="#1F8A5B" d="M-47 -20L-34.3 -48Q0 -32 34.3 -48L47 -20Q0 2 -47 -20Z" />
        <path fill="#FFF6E3" d="M-25.3 -68L-14.5 -92Q0 -85 14.5 -92L25.3 -68Q0 -56 -25.3 -68Z" />
        <circle cy="-124" r="19" fill="#FFF6E3" />
      </g>
    </svg>
  );
}
