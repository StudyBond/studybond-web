"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";

import type { StudyNote } from "@/lib/api/study-notes";
import { cn } from "@/lib/utils/cn";
import { NoteBlocks, NoteText } from "./note-blocks";
import { type NoteCard } from "./note-cards";
import { AboutPart, CheckPart, FactBody, KindsPart, SlipBox, StartPart, WordsPart } from "./note-parts";
import { SparkWelcome } from "./spark-welcome";
import s from "./note.module.css";

function CardBody({
  card,
  note,
  onQuestions,
  onCheck,
  checkStarting,
}: {
  card: NoteCard;
  note: StudyNote;
  onQuestions: (factIndex: number) => void;
  onCheck: () => void;
  checkStarting: boolean;
}) {
  const content = note.content;
  switch (card.kind) {
    case "about":
      return (
        <>
          <AboutPart note={note} />
          <p className={cn(s.muted, s.small)} style={{ marginTop: 18 }}>One idea per card. Tap Next, or swipe left, to move on.</p>
        </>
      );
    case "start":
      return (
        <>
          <p className={s.kick}>Start here</p>
          <div style={{ marginTop: 8 }}><StartPart content={content} /></div>
        </>
      );
    case "words":
      return (
        <>
          <p className={s.kick}>Words you need</p>
          <div style={{ marginTop: 8 }}><WordsPart words={content.start.words.slice(card.from, card.to)} /></div>
          {card.after ? <div style={{ marginTop: 8 }}><NoteBlocks blocks={card.after} /></div> : null}
        </>
      );
    case "after":
      return (
        <>
          <p className={s.kick}>{card.name}</p>
          <div style={{ marginTop: 8 }}><NoteBlocks blocks={card.blocks} /></div>
        </>
      );
    case "kinds":
      return (
        <>
          <p className={s.kick}>What JAMB keeps asking</p>
          <KindsPart content={content} />
        </>
      );
    case "fact":
      return (
        <>
          <p className={s.kick}>Fact {card.index + 1} of {content.facts.length}{card.part === "example" ? " · Example" : ""}</p>
          <div style={{ marginTop: 8 }}>
            <FactBody content={content} index={card.index} onQuestions={onQuestions} large part={card.part} />
          </div>
        </>
      );
    case "worked":
      return (
        <>
          <p className={s.kick}>{card.first ? "Worked example" : card.name}</p>
          {card.first ? (
            <>
              <h2 className={s.h2} style={{ marginTop: 6 }}>{content.worked.title}</h2>
              <p className={cn(s.muted, s.small)} style={{ margin: "4px 0 10px" }}><NoteText text={content.worked.intro} /></p>
            </>
          ) : null}
          <NoteBlocks blocks={card.blocks} />
        </>
      );
    case "slip":
      return (
        <>
          <p className={s.kick}>Where students slip · {card.index + 1} of {content.slips.length}</p>
          <div style={{ marginTop: 10 }}><SlipBox slip={content.slips[card.index]} /></div>
        </>
      );
    case "check":
      return (
        <>
          <p className={s.kick}>Check yourself</p>
          <p style={{ marginTop: 8 }}>You have read the whole note. Now try the real past questions.</p>
          <CheckPart content={content} onStart={onCheck} starting={checkStarting} />
        </>
      );
  }
}

export function NoteCardsView({
  note,
  cards,
  savedCard,
  onCardChange,
  onQuestions,
  onCheck,
  checkStarting,
  sheetOpen,
}: {
  note: StudyNote;
  cards: NoteCard[];
  /** Where they stopped last time, if they have been here before. */
  savedCard: number | null;
  onCardChange: (card: number) => void;
  onQuestions: (factIndex: number) => void;
  onCheck: () => void;
  checkStarting: boolean;
  sheetOpen: boolean;
}) {
  const still = useReducedMotion();
  const last = cards.length - 1;
  const stopped = savedCard !== null && savedCard > 0 && savedCard <= last ? savedCard : null;

  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(0);
  const [welcome, setWelcome] = useState(stopped !== null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const go = useCallback((to: number) => {
    setIndex((from) => {
      const next = Math.max(0, Math.min(last, to));
      setDir(next > from ? 1 : next < from ? -1 : 0);
      return next;
    });
    setWelcome(false);
  }, [last]);

  // Save only when the card really changes, so opening the note (or React
  // running this twice in development) never overwrites the saved place.
  const shownCard = useRef(index);
  useEffect(() => {
    if (shownCard.current === index) return;
    shownCard.current = index;
    onCardChange(index);
    bodyRef.current?.scrollTo({ top: 0 });
  }, [index, onCardChange]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (sheetOpen || e.altKey || e.ctrlKey || e.metaKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, sheetOpen]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 && Math.abs(info.offset.y) < 80) go(index + 1);
    else if (info.offset.x > 60 && Math.abs(info.offset.y) < 80) go(index - 1);
  };

  const endWelcome = useCallback(() => setWelcome(false), []);
  const jumpBack = useCallback(() => { if (stopped !== null) go(stopped); }, [go, stopped]);

  const checkInApp = note.content.check.filter((c) => c.inApp).length;
  const card = cards[index];

  return (
    <div className={s.deck}>
      <div className={s.ribWrap}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 8 }}>
          <span style={{ fontWeight: 600 }}>{card.name}</span>
          <span className={s.dim}>{index + 1} of {cards.length}</span>
        </div>
        <div className={s.pg} role="progressbar" aria-valuemin={1} aria-valuemax={cards.length} aria-valuenow={index + 1} aria-label="Cards read">
          {cards.map((_, k) => (
            <i key={k} className={cn(k <= index ? s.pgOn : stopped !== null && k <= stopped ? s.pgWas : undefined)} />
          ))}
        </div>
        <AnimatePresence>
          {welcome && stopped !== null ? (
            <motion.div
              key="ribbon"
              className={s.rib}
              style={{ left: `${((stopped + 0.5) / cards.length) * 100}%` }}
              initial={still ? { opacity: 0 } : { opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ type: "spring", stiffness: 380, damping: 16, delay: 0.5 }}
              aria-hidden="true"
            >
              <svg width="14" height="22" viewBox="0 0 14 22"><path d="M0 0h14v22l-7-5-7 5z" fill="#e09040" /></svg>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div ref={bodyRef} className={cn(s.card, s.deckCard)}>
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div
            key={index}
            custom={dir}
            initial={still ? { opacity: 0 } : { opacity: 0, x: dir === 0 ? 0 : dir > 0 ? 28 : -28, y: dir === 0 ? 8 : 0 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={still ? { opacity: 0 } : { opacity: 0, x: dir > 0 ? -18 : 18 }}
            transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
            drag={still ? false : "x"}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={onDragEnd}
            style={{ touchAction: "pan-y" }}
          >
            <CardBody card={card} note={note} onQuestions={onQuestions} onCheck={onCheck} checkStarting={checkStarting} />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className={s.nav}>
        <button type="button" className={cn(s.btn, s.btnS)} onClick={() => go(index - 1)} disabled={index === 0}>Back</button>
        {index < last ? (
          <button type="button" className={cn(s.btn, s.btnP)} onClick={() => go(index + 1)}>Next</button>
        ) : (
          <button type="button" className={cn(s.btn, s.btnP)} onClick={onCheck} disabled={checkStarting || checkInApp === 0}>
            {checkStarting ? "Starting…" : checkInApp === 0 ? "Questions coming soon" : `Start · ${checkInApp} ${checkInApp === 1 ? "question" : "questions"}`}
          </button>
        )}
      </div>

      <SparkWelcome
        show={welcome && stopped !== null}
        stoppedAt={stopped !== null ? cards[stopped].name : ""}
        onJump={jumpBack}
        onTimeUp={endWelcome}
      />
    </div>
  );
}
