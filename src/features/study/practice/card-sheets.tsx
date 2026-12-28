"use client";

import Link from "next/link";
import { Zap } from "lucide-react";

import type { FreeUse, OpenedCard, TeachingCard } from "@/lib/api/topic-practice";
import { NoteText } from "@/features/study/notes/note-blocks";
import { FactExample, FactRule } from "@/features/study/notes/note-parts";
import { cn } from "@/lib/utils/cn";
import { noteHref } from "./queries";
import { Sheet } from "./sheet";
import { SparkStill } from "./spark-still";
import s from "./practice.module.css";

/** The cards of a note as little blocks, with the free one lit. */
export function Deck({ count, lit, ink }: { count: number; lit: number | null; ink?: boolean }) {
  return (
    <span className={cn(s.deck, ink && s.deckInk)} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => <i key={i} className={cn(i === lit && s.deckLit)} />)}
    </span>
  );
}

/** One card of a smart note, over the question it answers. */
export function NoteCardSheet({ card, opened, failed, free, subject, onRetry, onWholeNote, onClose }: {
  card: TeachingCard;
  /** Missing while it loads. */
  opened: OpenedCard | undefined;
  failed: boolean;
  free: FreeUse;
  subject: string;
  onRetry: () => void;
  /** A free student asking for the rest of the note. */
  onWholeNote: () => void;
  onClose: () => void;
}) {
  const others = card.factCount - 1;
  return (
    <Sheet label={card.title} onClose={onClose}>
      <div className={s.grab} aria-hidden="true" />
      <div className={s.sheetScroll}>
        {free ? <p className={s.freeBadge}><Zap aria-hidden="true" />Your free note card in {subject}</p> : null}
        <p className={s.muted}>{card.noteTitle} note · card {card.factIndex + 1} of {card.factCount}</p>
        <div className={s.cardDots} aria-hidden="true">
          {Array.from({ length: card.factCount }, (_, i) => <i key={i} className={cn(i === card.factIndex && s.on)} />)}
        </div>
        <h2 className={s.cardTitle}><NoteText text={card.title} /></h2>
        {opened ? (
          <div className={s.cardText}>
            <FactRule fact={opened.fact} large />
            {opened.fact.example ? (
              <FactExample example={opened.fact.example} label={`Example · ${opened.fact.example.from}`} />
            ) : null}
          </div>
        ) : failed ? (
          <div role="alert">
            <p className={s.muted}>We could not open this card. Check your connection, then try again.</p>
            <button type="button" className={cn(s.btn, s.quiet)} onClick={onRetry}>Try again</button>
          </div>
        ) : (
          <p className={s.cardText} aria-busy="true"><NoteText text={card.peek} /></p>
        )}
      </div>
      {free && opened && others > 0 ? (
        <button type="button" className={s.deckLine} onClick={onWholeNote}>
          <Deck count={card.factCount} lit={card.factIndex} />
          <span>Your free card is 1 of {card.factCount} in this note. The other {others} {others === 1 ? "opens" : "open"} with Premium.</span>
        </button>
      ) : null}
      <div className={s.sheetFoot}>
        {free ? (
          <button type="button" className={cn(s.btn, s.quiet)} onClick={onWholeNote}>Whole note</button>
        ) : (
          <Link href={noteHref(card.slug)} className={cn(s.btn, s.quiet)}>Whole note</Link>
        )}
        <button type="button" className={cn(s.btn, s.amber)} onClick={onClose}>Back</button>
      </div>
    </Sheet>
  );
}

/** Before the one free card goes on a question they got right. */
export function SaveCardSheet({ subject, setSize, missed, onMissed, onAnyway, onPremium, onClose }: {
  subject: string;
  setSize: number;
  /** The number of an earlier missed question, whose card would help more. */
  missed: number | null;
  onMissed: () => void;
  onAnyway: () => void;
  onPremium: () => void;
  onClose: () => void;
}) {
  return (
    <Sheet label="Keep your free note card?" onClose={onClose} className={s.saveSheet}>
      <SparkStill mood="wink" className={s.sheetSpark} />
      <div className={s.grab} aria-hidden="true" />
      <p className={s.freeLine}><Zap aria-hidden="true" />1 free note card in {subject}</p>
      <h2 className={s.saveHead}>You got this one right</h2>
      <p className={s.saveText}>
        {missed !== null
          ? `You missed question ${missed}. Its card will likely help you more, and your free card works once.`
          : `Your free card works once, and it helps most on a question you miss. Keep it for now: at the end of the set you can still open the card behind any of these ${setSize} questions.`}
        {" "}
        <button type="button" className={s.dotted} onClick={onPremium}>Premium</button> opens every card.
      </p>
      <button type="button" className={cn(s.btn, s.amber)} onClick={missed !== null ? onMissed : onClose}>
        {missed !== null ? `Open question ${missed}'s card` : "Keep my free card"}
      </button>
      <button type="button" className={cn(s.btn, s.plain)} onClick={onAnyway}>Open this card anyway</button>
    </Sheet>
  );
}
