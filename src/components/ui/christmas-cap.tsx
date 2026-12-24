"use client";

import { useSyncExternalStore } from "react";

/* The Christmas cap on the diamond of the logo, and on the roof of the Home
   icon in the phone tab bar, where there is no logo. It comes off by itself when
   26 December ends in Nigeria. The date is read in the browser, because these
   pages are built ahead of time and would keep the cap until the next deploy.

   Put it beside the logo or icon, inside a wrapper with position: relative. */

const ENDS_AT = Date.parse("2026-12-27T00:00:00+01:00");

const ART = {
  mark: { viewBox: "0 0 212 193", place: "translate(69 21) rotate(-14) scale(0.65)" },
  home: { viewBox: "0 0 24 24", place: "translate(11.2 4.4) rotate(-14) scale(0.1)" },
  lockup: { viewBox: "0 0 712 350", place: "translate(88 102) rotate(-14) scale(0.54)" },
} as const;

const subscribe = () => () => {};

export function ChristmasCap({ on }: { on: keyof typeof ART }) {
  const show = useSyncExternalStore(
    subscribe,
    () => Date.now() < ENDS_AT,
    () => false,
  );
  if (!show) return null;

  return (
    <svg
      viewBox={ART[on].viewBox}
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none" }}
    >
      <g transform={ART[on].place}>
        <path
          fill="#D6243A"
          d="M-54 -6C-54 -62 -22 -102 24 -102C64 -102 92 -74 96 -34C84 -52 68 -60 52 -56C56 -40 56 -22 54 -6Z"
        />
        <path
          fill="#A81529"
          d="M52 -56C68 -60 84 -52 96 -34C93 -66 74 -84 44 -84C30 -84 22 -78 18 -70C32 -70 44 -66 52 -56Z"
        />
        <circle cx="97" cy="-26" r="17" fill="#fff" />
        <rect x="-66" y="-16" width="132" height="32" rx="16" fill="#fff" />
      </g>
    </svg>
  );
}
