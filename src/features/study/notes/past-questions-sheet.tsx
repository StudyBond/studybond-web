"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";

import type { NoteContent } from "@/lib/api/study-notes";
import { cn } from "@/lib/utils/cn";
import s from "./note.module.css";

/* "See the N past questions it answers": the real questions behind one fact.
   Those already in the app can be practised together; the others are
   listed so the student still sees how often JAMB asked it. */
export function PastQuestionsSheet({
  content,
  factIndex,
  onClose,
  onPractise,
  practising,
}: {
  content: NoteContent;
  factIndex: number | null;
  onClose: () => void;
  onPractise: (factIndex: number) => void;
  practising: boolean;
}) {
  const still = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const fact = factIndex === null ? null : content.facts[factIndex];
  const open = fact !== null;

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const inApp = fact ? fact.refs.filter((r) => r.inApp).length : 0;
  const count = fact?.refs.length ?? 0;

  return (
    <AnimatePresence>
      {fact && factIndex !== null ? (
        <>
          <motion.button
            key="scrim"
            type="button"
            aria-label="Close"
            className={s.scrim}
            onClick={onClose}
            initial={still ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            key="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={`Past questions for fact ${factIndex + 1}`}
            className={cn(s.sheet, "sb-ui")}
            initial={still ? false : { y: "100%" }}
            animate={{ y: 0 }}
            exit={still ? { opacity: 0 } : { y: "100%" }}
            transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <div className={s.grab} />
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
              <div>
                <p className={s.kick}>Fact {factIndex + 1} of {content.facts.length}</p>
                <h2 className={s.h2} style={{ marginTop: 4 }}>
                  It answers {count === 1 ? "this past question" : `these ${count} past questions`}
                </h2>
              </div>
              <button ref={closeRef} type="button" className={s.icon} aria-label="Close" onClick={onClose} style={{ margin: "-6px -10px 0 0" }}>
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div style={{ marginTop: 10 }}>
              {fact.refs.map((r, i) => (
                <div key={i} className={s.cq}>
                  <span className={s.cqY}>{r.year}</span>
                  <span>
                    <span className={s.muted}>{r.asks}</span>
                    {!r.inApp ? <span className={s.notInApp} style={{ display: "block" }}>Not in the app yet</span> : null}
                  </span>
                </div>
              ))}
            </div>
            {inApp > 0 ? (
              <button
                type="button"
                className={cn(s.btn, s.btnP)}
                style={{ marginTop: 14 }}
                onClick={() => onPractise(factIndex)}
                disabled={practising}
              >
                {practising ? "Starting…" : inApp === 1 ? "Try it" : `Practise ${inApp === count ? "these" : `the ${inApp} in the app`}${inApp === count ? ` ${inApp}` : ""}`}
              </button>
            ) : null}
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
