"use client";

import { useNewYear } from "@/lib/use-new-year";

/* The New Year party hat on the diamond of the logo, and on the roof of the
   Home icon in the phone tab bar, where there is no logo. It goes on at midnight
   in Nigeria and comes off by itself.

   Put it beside the logo or icon, inside a wrapper with position: relative. */

const ART = {
  mark: { viewBox: "0 0 212 193", place: "translate(69 24) rotate(-14) scale(0.65)" },
  home: { viewBox: "0 0 24 24", place: "translate(11 7) rotate(-14) scale(0.112)" },
  lockup: { viewBox: "0 0 712 350", place: "translate(88 104) rotate(-14) scale(0.54)" },
} as const;

/* The Home icon is only 21px and often gold, so its hat is bigger, green, has one
   band, and is cut out from the icon with a line in the tab bar's colour. */
function SmallHat() {
  return (
    <g stroke="#09090B" strokeLinejoin="round" paintOrder="stroke">
      <path fill="#35B37E" strokeWidth="22" d="M0 -118L62 0Q0 26 -62 0Z" />
      <path fill="#FFF6E3" stroke="none" d="M-47.3 -28L-30.5 -60Q0 -44 30.5 -60L47.3 -28Q0 -4 -47.3 -28Z" />
      <circle cy="-118" r="25" fill="#FFF6E3" strokeWidth="14" />
    </g>
  );
}

function Hat() {
  return (
    <>
      <path fill="#F2BC4B" d="M0 -124L56 0Q0 26 -56 0Z" />
      <path fill="#1F8A5B" d="M-47 -20L-34.3 -48Q0 -32 34.3 -48L47 -20Q0 2 -47 -20Z" />
      <path fill="#FFF6E3" d="M-25.3 -68L-14.5 -92Q0 -85 14.5 -92L25.3 -68Q0 -56 -25.3 -68Z" />
      <circle cy="-124" r="19" fill="#FFF6E3" />
    </>
  );
}

export function NewYearHat({ on }: { on: keyof typeof ART }) {
  if (!useNewYear()) return null;

  return (
    <svg
      viewBox={ART[on].viewBox}
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none" }}
    >
      <g transform={ART[on].place}>{on === "home" ? <SmallHat /> : <Hat />}</g>
    </svg>
  );
}
