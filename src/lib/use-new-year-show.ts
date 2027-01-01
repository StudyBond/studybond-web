"use client";

import { useCallback, useEffect, useState } from "react";

import { NEW_YEAR_FIRST_DAY } from "@/lib/new-year";

const SEEN_KEY = `studybond:new-year-fireworks:${NEW_YEAR_FIRST_DAY.slice(0, 4)}`;
export const SHOW_FADE_MS = 900;
const REPLAY = "studybond:new-year-replay";

/** Plays the show on this page again. */
export function replayNewYearShow() {
  window.dispatchEvent(new Event(REPLAY));
}

function seenBefore(): boolean {
  try {
    return window.localStorage.getItem(SEEN_KEY) !== null;
  } catch {
    return true;
  }
}

function markSeen() {
  try {
    window.localStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Storage is blocked, and then seenBefore() has already said not to play.
  }
}

/* A canvas can't wait for a font by itself. A slow one is not worth more than a
   second and a half: the next in line is used. */
function fontReady(font: string): Promise<unknown> {
  if (!document.fonts) return Promise.resolve();
  return Promise.race([
    document.fonts.load(font).catch(() => undefined),
    new Promise((done) => window.setTimeout(done, 1500)),
  ]);
}

/** Plays a show by itself once per device, and again whenever the student asks
    (replayNewYearShow). `font` gives the canvas font to wait for. Only
    Skip, the Escape key or the end of the show closes it: students tap to see
    what happens, and that must not cost them the rest. */
export function useNewYearShow(seconds: number, font: () => string) {
  const [stage, setStage] = useState<"waiting" | "on" | "leaving" | "over">("waiting");
  const skip = useCallback(() => setStage("leaving"), []);

  /* The first frame only comes once the tab is in view, so a page opened in the
     background keeps its show until the student looks at it. */
  useEffect(() => {
    if (seenBefore()) return;
    let frame = 0;
    let gone = false;
    void fontReady(font()).then(() => {
      if (gone) return;
      frame = window.requestAnimationFrame(() => {
        markSeen();
        setStage("on");
      });
    });
    return () => {
      gone = true;
      window.cancelAnimationFrame(frame);
    };
  }, [font]);

  useEffect(() => {
    const replay = () => {
      void fontReady(font()).then(() => {
        markSeen();
        setStage((now) => (now === "leaving" ? now : "on"));
      });
    };
    window.addEventListener(REPLAY, replay);
    return () => window.removeEventListener(REPLAY, replay);
  }, [font]);

  useEffect(() => {
    if (stage !== "on") return;
    const timer = window.setTimeout(skip, seconds * 1000);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") skip();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [stage, seconds, skip]);

  useEffect(() => {
    if (stage !== "leaving") return;
    const timer = window.setTimeout(() => setStage("over"), SHOW_FADE_MS);
    return () => window.clearTimeout(timer);
  }, [stage]);

  return { visible: stage === "on" || stage === "leaving", leaving: stage === "leaving", skip };
}
