"use client";

import { useNewYear } from "@/lib/use-new-year";
import { replayNewYearShow } from "@/lib/use-new-year-show";
import s from "./new-year-replay.module.css";

/* Plays the New Year show again. It needs NewYearFireworks on the same page, and
   goes away with the rest when the New Year days end. */
export function NewYearReplay() {
  if (!useNewYear()) return null;

  return (
    <div className={s.row}>
      <button type="button" className={s.replay} onClick={replayNewYearShow}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5" />
        </svg>
        Watch the New Year show again
      </button>
    </div>
  );
}
