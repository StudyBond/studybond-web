import type { Route } from "next";

/* Any address that is not a real site: only used to read a path. */
const HERE = "https://studybond.invalid";

/**
 * Where to go after logging in or signing up, from a `?next=` link (an invited
 * friend coming back to the duel they were sent). Only paths on this site:
 * anything else, including "//evil.com", falls back to the dashboard.
 */
export function safeNext(raw: string | null | undefined, fallback = "/dashboard"): Route {
  if (!raw || !raw.startsWith("/")) return fallback as Route;
  /* Read it the way a browser does: "/\evil.com" and "/<tab>/evil.com" both
     turn into another site there, and "/.//evil.com" into "//evil.com". */
  try {
    const url = new URL(raw, HERE);
    if (url.origin !== HERE || url.pathname.startsWith("//")) return fallback as Route;
    return `${url.pathname}${url.search}${url.hash}` as Route;
  } catch {
    return fallback as Route;
  }
}
