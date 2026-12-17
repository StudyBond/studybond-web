"use client";

import { useEffect } from "react";

/**
 * Keeps the screen on while `active` is true (the browser's Screen Wake Lock).
 *
 * During an exam, a screen that times out hides the page, and the exam guard
 * counts a hidden page as leaving the exam. Keeping the screen on stops a
 * student who is just thinking from being auto-submitted.
 *
 * The browser drops the lock whenever the page is hidden, so it is asked for
 * again each time the page comes back. Browsers without the feature, or that
 * refuse it (some do in battery saver), simply behave as before.
 */
export function useKeepScreenOn(active: boolean) {
  useEffect(() => {
    if (!active || typeof navigator === "undefined" || !("wakeLock" in navigator)) {
      return;
    }

    let lock: WakeLockSentinel | null = null;
    let stopped = false;

    async function requestLock() {
      if (stopped || document.visibilityState !== "visible") return;
      if (lock && !lock.released) return;
      try {
        const sentinel = await navigator.wakeLock.request("screen");
        if (stopped) {
          void sentinel.release();
          return;
        }
        lock = sentinel;
      } catch {
        // Refused (battery saver, no permission). The page works as before.
      }
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") void requestLock();
    }

    void requestLock();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (lock && !lock.released) void lock.release();
      lock = null;
    };
  }, [active]);
}
