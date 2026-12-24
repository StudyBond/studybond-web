"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils/cn";

import s from "./retake-sheet.module.css";

/** One subject of a paper already sat, with its mark from that try. */
export type RetakePaper = { subject: string; score: number; total: number };

type RetakeSheetProps = {
  papers: RetakePaper[];
  retakesLeft?: number;
  isStarting: boolean;
  /** Called with a subject, or with nothing for the whole exam. */
  onStart: (subject?: string) => void;
  onClose: () => void;
};

/** Retake the whole exam, or just one of its subjects. */
export function RetakeSheet({ papers, retakesLeft, isStarting, onStart, onClose }: RetakeSheetProps) {
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isStarting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isStarting, onClose]);

  if (typeof document === "undefined") return null;

  const rows = [
    {
      subject: null,
      name: papers.length === 2 ? "Both subjects" : `All ${papers.length} subjects`,
      score: papers.reduce((sum, p) => sum + p.score, 0),
      total: papers.reduce((sum, p) => sum + p.total, 0),
    },
    ...papers.map((p) => ({ ...p, name: p.subject })),
  ];

  return createPortal(
    <div className={cn("sb-ui", s.scrim)} onClick={() => !isStarting && onClose()}>
      <div
        className={s.sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby="retake-sheet-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="retake-sheet-title">What do you want to retake?</h2>
        <p>
          One subject uses up a retake, the same as the whole exam.
          {retakesLeft ? ` You have ${retakesLeft} left.` : ""}
        </p>
        <div className={s.rows} role="radiogroup" aria-labelledby="retake-sheet-title">
          {rows.map((row) => (
            <label key={row.subject ?? "whole"} className={cn(s.row, picked === row.subject && s.on)}>
              <input
                type="radio"
                name="retake"
                checked={picked === row.subject}
                onChange={() => setPicked(row.subject)}
                disabled={isStarting}
              />
              <span>
                {row.name}
                <small>{row.total} questions</small>
              </span>
              <em>
                <b>{row.score}</b>/{row.total}
              </em>
            </label>
          ))}
        </div>
        <button
          type="button"
          className={s.start}
          onClick={() => onStart(picked ?? undefined)}
          disabled={isStarting}
          aria-busy={isStarting}
        >
          {isStarting ? "Starting…" : picked ? `Retake ${picked}` : "Retake the whole exam"}
        </button>
        <button type="button" className={s.close} onClick={onClose} disabled={isStarting}>
          Not now
        </button>
      </div>
    </div>,
    document.body,
  );
}
