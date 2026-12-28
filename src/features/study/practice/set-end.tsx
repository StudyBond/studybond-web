"use client";

import type { Route } from "next";
import Link from "next/link";
import { ChevronRight, Lock } from "lucide-react";

import type { FreeUse, TeachingCard, TopicSetResult } from "@/lib/api/topic-practice";
import { priceLine } from "@/features/home/format";
import { useExamProfile } from "@/features/institution/hooks/use-exam-profile";
import { NoteText } from "@/features/study/notes/note-blocks";
import { cn } from "@/lib/utils/cn";
import { Deck } from "./card-sheets";
import { LEVEL, LEVELS } from "./level";
import type { PremiumAsk } from "./premium-sheet";
import { STUDY_HREF, subjectHref, usePremiumPlan } from "./queries";
import { cardAccess, cardKey, cardsBehind, inSentence, isRight, plural, questionNumbers, scoreByPart, type SetItem } from "./set-logic";
import { SparkStill, type SparkStillMood } from "./spark-still";
import s from "./practice.module.css";

/* ---- Shared by both ends ---- */

const RING = 2 * Math.PI * 58;

function Score({ score, total, strong, kicker, head, mood }: {
  score: number;
  total: number;
  strong: boolean;
  kicker: string;
  head: string;
  mood: SparkStillMood;
}) {
  return (
    <header className={s.score}>
      <div className={s.scoreRing}>
        <svg viewBox="0 0 140 140" aria-hidden="true">
          <circle cx="70" cy="70" r="58" />
          <circle
            cx="70" cy="70" r="58"
            className={cn(s.ring, strong && s.strong)}
            style={{ strokeDasharray: RING, strokeDashoffset: RING * (1 - score / total), opacity: score === 0 ? 0 : 1 }}
          />
        </svg>
        <p><b>{score}</b>of {total} right</p>
      </div>
      <div>
        <p className={s.muted}><NoteText text={kicker} /></p>
        <h1>{head}</h1>
        <SparkStill mood={mood} pop />
      </div>
    </header>
  );
}

function moodFor(score: number, total: number, strong: boolean): SparkStillMood {
  if (score === total) return "champion";
  if (strong) return "well-done";
  return score >= total / 2 ? "keep-going" : "its-okay";
}

function Marks({ items, onReview }: { items: SetItem[]; onReview: (index: number) => void }) {
  return (
    <div className={s.marks}>
      {items.map((item, i) => {
        const right = isRight(item);
        const unsure = right && item.answer?.unsure;
        return (
          <button
            key={item.question.id}
            type="button"
            className={cn(right ? s.ok : s.bad)}
            aria-label={`Question ${i + 1}, ${right ? "right" : "missed"}${unsure ? ", not sure" : ""}`}
            onClick={() => onReview(i)}
          >
            {i + 1}{unsure ? <i aria-hidden="true">?</i> : null}
          </button>
        );
      })}
    </div>
  );
}

/* ---- The end of a topic set ---- */

/** Enough right for Solid, and Solid or better now. */
function heldSolid(r: TopicSetResult): boolean {
  return r.score >= r.needForSolid && LEVEL[r.levelAfter].step >= LEVEL.SOLID.step;
}

function headline(r: TopicSetResult): string {
  const name = LEVEL[r.levelAfter].name;
  if (heldSolid(r)) return r.levelAfter === r.levelBefore ? `Still ${name}` : `Up to ${name}`;
  if (r.score >= r.needForSolid) return "Well done";
  return r.score >= r.total / 2 ? "Getting there" : "A good start";
}

function levelText(r: TopicSetResult): string {
  const moved = r.levelAfter === r.levelBefore
    ? ""
    : `${r.topic} moved from ${LEVEL[r.levelBefore].name} to ${LEVEL[r.levelAfter].name}. `;
  if (r.levelAfter === "MASTERED") return `${moved}That is the top level, and it stays yours.`;
  if (r.levelAfter === "SOLID") {
    return heldSolid(r)
      ? `${moved}Get Solid again on another day to reach Mastered.`
      : "You keep Solid. A level never goes down.";
  }
  if (r.score >= r.needForSolid) return `${moved}Practise at least 5 questions at once to reach Solid.`;
  return `${moved}${r.needForSolid - r.score} more right next time and it moves up to Solid.`;
}

function LevelTrack({ result }: { result: TopicSetResult }) {
  const at = (step: number) => `${(step * 100) / 3}%`;
  const now = LEVEL[result.levelAfter].step;
  return (
    <section className={cn(s.panel, s.track, s.in)} aria-label="Your level">
      <div className={s.trackLine} aria-hidden="true">
        <span className={s.grow} style={{ width: at(now) }} />
        {LEVELS.map((level, i) => <i key={level} className={cn(i <= now && s.on)} style={{ left: at(i) }} />)}
        <b style={{ left: at(now), "--from": at(LEVEL[result.levelBefore].step) } as React.CSSProperties} />
      </div>
      <p className={s.trackNames} aria-hidden="true">
        {LEVELS.map((level, i) => <span key={level} className={cn(i === now && s.on)}>{LEVEL[level].name}</span>)}
      </p>
      <p className={s.trackText}><NoteText text={levelText(result)} /></p>
    </section>
  );
}

/** "3 questions come back in a few days, including the one you got right but were not sure of." */
function comeBackLine(items: SetItem[]): string {
  const missed = items.filter((item) => !isRight(item)).length;
  const doubts = items.filter((item) => isRight(item) && item.answer?.unsure).length;
  if (missed + doubts === 0) return "";
  const which = doubts === 0
    ? ""
    : `, including the ${doubts === 1 ? "one" : doubts} you got right but ${doubts === 1 ? "was" : "were"} not sure of`;
  return ` ${plural(missed + doubts, "question comes", "questions come")} back in a few days${which}.`;
}

export function TopicSetEnd({ items, result, free, starting, onReview, onCard, onPractise, onMore, onPremium }: {
  items: SetItem[];
  result: TopicSetResult;
  free: FreeUse;
  starting: boolean;
  onReview: (index: number) => void;
  onCard: (card: TeachingCard) => void;
  onPractise: (parts: string[]) => void;
  onMore: () => void;
  onPremium: (ask: PremiumAsk) => void;
}) {
  const { score, total, topic, subject, more } = result;
  const parts = scoreByPart(items);
  const weak = parts.find((p) => p.right < p.marks.length);
  const cards = cardsBehind(items);
  const keepGoing = () =>
    onPremium({ for: "more", topic, left: more ? more.total - more.done : 0, missed: score < total });

  return (
    <>
      <div className={s.end}>
        <Score
          score={score} total={total} strong={heldSolid(result)} kicker={topic}
          head={headline(result)} mood={moodFor(score, total, score >= result.needForSolid)}
        />
        <LevelTrack result={result} />
        <Marks items={items} onReview={onReview} />
        <p className={s.muted}>Tap a number to see it again.{free ? "" : comeBackLine(items)}</p>

        {parts.length > 0 ? (
          <section>
            <h2>By part</h2>
            {parts.map((p) => (
              <div key={p.part} className={s.partMarks}>
                <b><NoteText text={p.part} /></b>
                <span className={cn(p.right === p.marks.length ? s.good : p.right > 0 ? s.fair : s.poor)}>{p.right} of {p.marks.length}</span>
                <p aria-hidden="true">{p.marks.map((right, i) => <i key={i} className={cn(right ? s.ok : s.bad)} />)}</p>
              </div>
            ))}
            {weak && !free && parts.length > 1 ? (
              <button type="button" className={cn(s.btn, s.weakBtn)} disabled={starting} onClick={() => onPractise([weak.part])}>
                <span>Practise <NoteText text={inSentence(weak.part)} /></span>
              </button>
            ) : null}
          </section>
        ) : null}

        <CardsBehind cards={cards} allRight={score === total} free={free} onCard={onCard} onPremium={onPremium} />
        {more ? <MoreInTopic result={result} more={more} items={items} free={free} onKeepGoing={keepGoing} /> : null}
        {free ? <p className={cn(s.muted, s.centre)}>That was your free {subject} set. Each subject has one of its own.</p> : null}
      </div>
      <div className={s.actions}>
        <Link href={subjectHref(subject)} className={cn(s.btn, s.quiet)}>All topics</Link>
        <button type="button" className={cn(s.btn, s.amber)} disabled={starting} onClick={free ? keepGoing : onMore}>
          {free ? "Keep going" : starting ? "Starting…" : "10 more"}
        </button>
      </div>
    </>
  );
}

function CardsBehind({ cards, allRight, free, onCard, onPremium }: {
  cards: ReturnType<typeof cardsBehind>;
  allRight: boolean;
  free: FreeUse;
  onCard: (card: TeachingCard) => void;
  onPremium: (ask: PremiumAsk) => void;
}) {
  if (cards.length === 0) return null;
  const locked = cards.filter(({ card }) => cardAccess(free, card) === "locked");
  const head = !allRight
    ? free ? "What you missed is in the note" : "What you missed, in the note"
    : free && !free.card ? "All right. Pick one card to open free" : "The note cards behind this set";
  return (
    <section>
      <h2>{head}</h2>
      <div className={s.cardList}>
        {cards.map(({ card, numbers }) => {
          const access = cardAccess(free, card);
          const tail = !free ? "" : { open: " · your free card", claim: " · open free", locked: " · Premium" }[access];
          return (
            <button key={cardKey(card)} type="button" className={s.peek} onClick={() => onCard(card)}>
              <span>
                <small className={cn(access === "locked" && s.locked)}>
                  {questionNumbers(numbers)}{tail}{access === "locked" ? <Lock aria-hidden="true" /> : null}
                </small>
                <b><NoteText text={card.title} /></b>
              </span>
              <ChevronRight className={s.chevron} aria-hidden="true" />
            </button>
          );
        })}
      </div>
      {locked.length > 0 ? (
        <button
          type="button"
          className={s.lockedLine}
          onClick={() => onPremium({ for: "note", noteTitle: locked[0].card.noteTitle, cards: locked[0].card.factCount })}
        >
          <SparkStill mood="lets-look" />
          <span>{locked.length === 1 ? "The locked card" : `The ${locked.length} locked cards`} and every other note card open with Premium</span>
        </button>
      ) : null}
    </section>
  );
}

/** For a free student: how much of the topic is left, and what comes next in it. */
function MoreInTopic({ result, more, items, free, onKeepGoing }: {
  result: TopicSetResult;
  more: NonNullable<TopicSetResult["more"]>;
  items: SetItem[];
  free: FreeUse;
  onKeepGoing: () => void;
}) {
  const { data: plan } = usePremiumPlan();
  const board = useExamProfile().data?.institution.code;
  const left = more.total - more.done;
  if (left <= 0) return null;
  const { next } = more;
  const note = items.find((item) => item.card)?.card;
  const seen = `You have done ${more.done} of ${more.total} ${result.topic} questions`;
  const cardsLeft = note ? note.factCount - (free?.card?.slug === note.slug ? 1 : 0) : 0;

  return (
    <section className={cn(s.slip, s.more, s.in)}>
      <SparkStill mood="waiting" className={s.sheetSpark} />
      <p className={s.slipKicker}><NoteText text={seen} /></p>
      <h2>{left} more {left === 1 ? "is" : "are"} waiting for you</h2>
      <div className={s.bank} aria-hidden="true">
        {Array.from({ length: more.total }, (_, i) => (
          <i key={i} className={cn(i < items.length ? (isRight(items[i]) ? s.ok : s.bad) : i < more.done && s.done)} />
        ))}
      </div>
      {next?.part ? (
        <p className={s.moreText}>
          {next.missed ? (
            <>{next.questions} of them are on <NoteText text={inSentence(next.part)} />, the part you missed. With Premium you can practise just that part.</>
          ) : (
            <>All {items.length} right. Next come parts you have not tried here, like <NoteText text={inSentence(next.part)} /> ({plural(next.questions, "question")}).</>
          )}
        </p>
      ) : null}
      {note && cardsLeft > 0 ? (
        <p className={s.moreDeck}>
          <Deck count={note.factCount} lit={free?.card?.slug === note.slug ? free.card.factIndex : null} ink />
          <span>And {cardsLeft} {free?.card ? "more " : ""}{cardsLeft === 1 ? "note card" : "note cards"} behind these questions, so every miss comes with its why.</span>
        </p>
      ) : null}
      {next ? (
        <button type="button" className={s.nextPeek} onClick={onKeepGoing}>
          <small>{["Up next", next.year ? [board, next.year].filter(Boolean).join(" ") : null].filter(Boolean).join(" · ")}<Lock aria-hidden="true" /></small>
          <span aria-hidden="true">{next.preview}</span>
        </button>
      ) : null}
      <button type="button" className={cn(s.btn, s.ink)} onClick={onKeepGoing}>Keep going with Premium</button>
      {plan ? <p className={s.morePrice}>{priceLine(plan.priceNaira, plan.durationMonths)} · every topic, every subject</p> : null}
    </section>
  );
}

/* ---- The end of a note's questions ---- */

const PASS_SHARE = 0.8;

export function NoteSetEnd({ items, check, noteHref, onReview }: {
  items: SetItem[];
  /** The note's own check, not one fact's past questions. */
  check: boolean;
  noteHref: Route;
  onReview: (index: number) => void;
}) {
  const score = items.filter(isRight).length;
  const total = items.length;
  const passed = score >= Math.ceil(total * PASS_SHARE);
  const head = passed ? "You know this one" : score >= total / 2 ? "Getting there" : "A good start";
  return (
    <>
      <div className={s.end}>
        <Score
          score={score} total={total} strong={passed} kicker={check ? "Check yourself" : "Past questions"}
          head={head} mood={moodFor(score, total, passed)}
        />
        <Marks items={items} onReview={onReview} />
        <p className={s.muted}>Tap a number to see it again.{passed ? "" : " Then read the note once more and try them again."}</p>
      </div>
      <div className={s.actions}>
        <Link href={STUDY_HREF} className={cn(s.btn, s.quiet)}>All topics</Link>
        <Link href={noteHref} className={cn(s.btn, s.amber)}>Back to the note</Link>
      </div>
    </>
  );
}
