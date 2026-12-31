"use client";

import { useSyncExternalStore } from "react";

import { NEW_YEAR_FIRST_DAY, NEW_YEAR_LAST_DAY } from "@/lib/new-year";

const STARTS_AT = Date.parse(`${NEW_YEAR_FIRST_DAY}T00:00:00+01:00`);
const ENDS_AT = Date.parse(`${NEW_YEAR_LAST_DAY}T00:00:00+01:00`) + 24 * 60 * 60 * 1000;

/* Browsers fire a longer timer at once. */
const LONGEST_TIMER = 2 ** 31 - 1;

/* A page left open changes at midnight too. */
function subscribe(onChange: () => void) {
  const timers = [STARTS_AT, ENDS_AT]
    .map((at) => at - Date.now())
    .filter((wait) => wait > 0 && wait <= LONGEST_TIMER)
    .map((wait) => window.setTimeout(onChange, wait));
  return () => timers.forEach((timer) => window.clearTimeout(timer));
}

const isOn = () => Date.now() >= STARTS_AT && Date.now() < ENDS_AT;

/** True during the New Year days in Nigeria. Read in the browser, because these
    pages are built ahead of time and would keep the decorations until the next
    deploy. */
export function useNewYear(): boolean {
  return useSyncExternalStore(subscribe, isOn, () => false);
}
