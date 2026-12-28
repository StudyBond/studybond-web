"use client";

import { useState } from "react";
import { Check, Lock, Strikethrough, X, Zap } from "lucide-react";

import type { FreeUse, GivenAnswer, TeachingCard } from "@/lib/api/topic-practice";
import type { OptionKey } from "@/lib/api/study";
import { ImageLightbox } from "@/components/ui/image-lightbox";
import { MathMarkdown } from "@/components/ui/math-markdown";
import { ExplanationView } from "@/features/exam/components/explanation-view";
import tokens from "@/features/exam/components/exam-tokens.module.css";
import { SharedStimulus } from "@/features/exam/components/shared-stimulus";
import { useExamProfile } from "@/features/institution/hooks/use-exam-profile";
import { NoteText } from "@/features/study/notes/note-blocks";
import { ExplanationVideos } from "@/features/videos/explanation-videos";
import { cn } from "@/lib/utils/cn";
import { displayImageUrl } from "@/lib/utils/image-url";
import { cardAccess, correctKey, isRight, optionsOf, streakAt, type SetItem } from "./set-logic";
import { SparkStill, type SparkStillMood } from "./spark-still";
import s from "./practice.module.css";

function Picture({ src, alt, onZoom }: { src: string; alt: string; onZoom: (src: string) => void }) {
  return (
    <button type="button" className={s.picture} onClick={() => onZoom(src)} aria-label="Enlarge the picture">
      {/* eslint-disable-next-line @next/next/no-img-element -- sized by Cloudinary */}
      <img src={displayImageUrl(src)} alt={alt} className="sb-protected-img" draggable={false} />
    </button>
  );
}

export function QuestionView({ items, index, free, reviewing, finishing, onAnswer, onCard, onNext, onLeave }: {
  items: SetItem[];
  index: number;
  free: FreeUse;
  reviewing: boolean;
  finishing: boolean;
  onAnswer: (given: GivenAnswer) => void;
  onCard: (card: TeachingCard) => void;
  onNext: () => void;
  onLeave: () => void;
}) {
  const item = items[index];
  const { question, answer } = item;
  const [picked, setPicked] = useState<OptionKey | null>(null);
  const [unsure, setUnsure] = useState(false);
  const [crossing, setCrossing] = useState(false);
  const [crossed, setCrossed] = useState<OptionKey[]>([]);
  const [zoom, setZoom] = useState<string | null>(null);
  const board = useExamProfile().data?.institution.code;

  const checked = answer !== null;
  const key = correctKey(question);
  const count = `${index + 1} of ${items.length}`;
  // Before this one is checked, the pill shows the run they are on.
  const streak = reviewing ? 0 : streakAt(items, checked ? index : index - 1);
  const source = item.year ? [board, item.year].filter(Boolean).join(" ") : null;

  function tapOption(option: OptionKey) {
    if (crossing) {
      setCrossed(crossed.includes(option) ? crossed.filter((o) => o !== option) : [...crossed, option]);
      if (picked === option) setPicked(null);
      return;
    }
    setPicked(option);
    setCrossed(crossed.filter((o) => o !== option));
  }

  function mainAction() {
    if (checked) onNext();
    else if (picked) {
      setCrossing(false);
      onAnswer({ questionId: question.id, answer: picked, unsure });
    }
  }

  return (
    <>
      <div className={s.playerBar}>
        <button type="button" className={s.icon} onClick={onLeave} aria-label={reviewing ? "Back to my score" : "Leave this set"}>
          <X aria-hidden="true" />
        </button>
        <div className={s.segments} role="img" aria-label={count}>
          {items.map((x, i) => (
            <i key={x.question.id} className={cn(x.answer ? (isRight(x) ? s.ok : s.bad) : i === index && s.now)} />
          ))}
        </div>
        {streak >= 2 ? (
          <span key={streak} className={cn(s.streak, s.pop)}><Zap aria-hidden="true" />{streak} in a row</span>
        ) : (
          <span className={s.count}>{count}</span>
        )}
      </div>

      <div className={s.question}>
        <div className={s.sourceLine}>
          <p><b>{[source, count].filter(Boolean).join(" · ")}</b>{item.part ? <span><NoteText text={item.part} /></span> : null}</p>
          {!checked ? (
            <button type="button" className={cn(s.cross, crossing && s.on)} aria-pressed={crossing} onClick={() => setCrossing(!crossing)}>
              <Strikethrough aria-hidden="true" />Cross out
            </button>
          ) : null}
        </div>

        <SharedStimulus text={question.parentQuestionText} imageUrl={question.parentQuestionImageUrl} compact onImageClick={setZoom} />
        <div className={cn(s.stem, "sb-protected")}><MathMarkdown content={question.questionText} variant="question" /></div>
        {question.imageUrl ? <Picture src={question.imageUrl} alt="Picture for this question" onZoom={setZoom} /> : null}

        {crossing && !checked ? (
          <p className={cn(s.crossHint, s.in)}>Tap the options you are sure are wrong. Tap Cross out again to choose.</p>
        ) : null}
        <div className={s.options}>
          {optionsOf(question).map((option) => {
            const mine = checked ? answer.answer === option.key : picked === option.key;
            const isKey = option.key === key;
            const out = !checked && crossed.includes(option.key);
            return (
              <button
                key={option.key}
                type="button"
                className={cn(s.option, checked ? (isKey ? s.ok : mine ? s.bad : s.off) : mine && s.selected, out && s.out)}
                aria-pressed={checked ? undefined : mine}
                aria-disabled={checked || undefined}
                onClick={checked ? undefined : () => tapOption(option.key)}
              >
                <span className={s.letter}>{option.key}</span>
                <span className={cn(s.optionText, "sb-protected")}>
                  {option.text ? <MathMarkdown content={option.text} variant="option" /> : null}
                  {option.image ? (
                    // eslint-disable-next-line @next/next/no-img-element -- sized by Cloudinary
                    <img src={displayImageUrl(option.image)} alt={`Option ${option.key}`} className="sb-protected-img" draggable={false} />
                  ) : null}
                  {out ? <span className="sr-only"> (crossed out)</span> : null}
                </span>
                {checked && isKey ? <Check className={cn(s.mark, s.pop)} aria-label="Right answer" /> : null}
                {checked && mine && !isKey ? <X className={cn(s.mark, s.pop)} aria-label="Your answer" /> : null}
              </button>
            );
          })}
        </div>

        {checked ? (
          <div className={s.after}>
            <Verdict item={item} streak={streak} premium={free === null} fromNote={item.card === null} />
            {item.card ? <CardPeek card={item.card} right={isRight(item)} free={free} onOpen={onCard} /> : null}
            <h2>Explanation</h2>
            <div className={cn(tokens.tokens, s.explanation)}>
              <ExplanationView
                text={question.explanation?.text}
                correct={key}
                imageUrl={question.explanation?.imageUrl}
                remark={question.explanation?.additionalNotes}
                onZoom={setZoom}
              />
            </div>
            <ExplanationVideos videos={question.videos} questionId={question.id} />
          </div>
        ) : null}
      </div>

      <div className={s.actions}>
        {!checked ? (
          <button type="button" className={cn(s.sure, unsure && s.on)} aria-pressed={unsure} onClick={() => setUnsure(!unsure)}>
            <span aria-hidden="true">?</span>Not sure
          </button>
        ) : null}
        <button type="button" className={cn(s.btn, s.amber)} onClick={mainAction} disabled={checked ? finishing : !picked}>
          {!checked ? "Check answer"
            : reviewing ? "Back to my score"
            : index < items.length - 1 ? "Next question"
            : finishing ? "Saving…" : "See my score"}
        </button>
      </div>
      <ImageLightbox src={zoom} onClose={() => setZoom(null)} />
    </>
  );
}

function Verdict({ item, streak, premium, fromNote }: { item: SetItem; streak: number; premium: boolean; fromNote: boolean }) {
  const right = isRight(item);
  const unsure = item.answer?.unsure ?? false;
  const key = correctKey(item.question);
  // Only premium has another set for it to come back in.
  const comesBack = premium && !fromNote;
  let mood: SparkStillMood = "its-okay";
  let line = comesBack ? "It comes back in a few days." : "Read why below.";
  if (right) {
    mood = unsure ? "got-it" : streak >= 3 ? "on-fire" : "correct";
    if (unsure && comesBack) line = "You were not sure, so it comes back in a few days.";
    else line = streak >= 2 ? `${streak} in a row. Keep going.` : "On to the next when you are ready.";
  }
  return (
    <div className={cn(s.verdict, right ? s.ok : s.bad, s.in)} role="status">
      <span className={cn(s.verdictMark, s.pop)}>{right ? <Check aria-hidden="true" /> : <X aria-hidden="true" />}</span>
      <p><b>{right ? `Right, it is ${key}` : `Not this one. It is ${key}`}</b>{line}</p>
      <SparkStill mood={mood} pop />
    </div>
  );
}

function CardPeek({ card, right, free, onOpen }: {
  card: TeachingCard;
  right: boolean;
  free: FreeUse;
  onOpen: (card: TeachingCard) => void;
}) {
  const access = cardAccess(free, card);
  const locked = access === "locked";
  const top = locked ? "In the note, with Premium"
    : free && access === "open" ? "Your free note card"
    : right ? "Taught in the note"
    : free ? "Open it with your free note card" : "See this in the note";
  return (
    <button type="button" className={cn(s.peek, s.in)} onClick={() => onOpen(card)}>
      <span className={s.peekIcon} aria-hidden="true"><i /><i /></span>
      <span>
        <small className={cn(locked && s.locked)}>{top}{locked ? <Lock aria-hidden="true" /> : null}</small>
        <b><NoteText text={card.title} /></b>
        <span className={s.muted}><NoteText text={card.peek} /></span>
      </span>
    </button>
  );
}
