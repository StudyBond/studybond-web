"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { apiErrorCode } from "@/lib/api/errors";
import type { TeachingCard } from "@/lib/api/topic-practice";
import { textScale } from "@/features/exam/lib/text-size";
import { useExamPrefs, useSyncExamPrefs } from "@/features/exam/stores/exam-prefs-store";
import { cn } from "@/lib/utils/cn";
import { NoteCardSheet, SaveCardSheet } from "./card-sheets";
import { PremiumSheet, type PremiumAsk } from "./premium-sheet";
import { QuestionView } from "./question-view";
import { STUDY_HREF, noteHref, topicHref, useFinishSet, useOpenCard, usePremiumPlan, useSendAnswer, useStartSet } from "./queries";
import { NoteSetEnd, TopicSetEnd } from "./set-end";
import { cardAccess, shouldGuardCard } from "./set-logic";
import { useSetStore, type PracticeSet } from "./set-store";
import { Loading } from "./states";
import s from "./practice.module.css";

type OpenSheet =
  | { kind: "card"; card: TeachingCard }
  | { kind: "save"; card: TeachingCard; missed: number | null }
  | { kind: "premium"; ask: PremiumAsk };

/** Where the student came from: the topic or the note. */
function originOf(set: PracticeSet) {
  return set.source.kind === "topic" ? topicHref(set.source.subject, set.source.topic) : noteHref(set.source.slug);
}

export function SetScreen() {
  const router = useRouter();
  const set = useSetStore((state) => state.set);

  useEffect(() => {
    if (!set) router.replace(STUDY_HREF);
  }, [set, router]);

  // Keyed by the set, so "10 more" starts from a clean screen.
  return set ? <SetPlayer key={set.examId} set={set} /> : <Loading label="Opening your topics" />;
}

function SetPlayer({ set }: { set: PracticeSet }) {
  useSyncExamPrefs();
  const textSize = useExamPrefs((p) => p.textSize);
  const router = useRouter();
  const recordAnswer = useSetStore((state) => state.answer);
  const sendAnswer = useSendAnswer(set.examId);
  const finish = useFinishSet();
  const [sheet, setSheet] = useState<OpenSheet | null>(null);
  const askPremium = (ask: PremiumAsk) => setSheet({ kind: "premium", ask });
  const startAgain = useStartSet(() => askPremium({ for: "topics" }));
  const openCard = useOpenCard();

  const { items, source } = set;
  // They may have paid since this set began: nothing in it is locked any more.
  const { data: plan } = usePremiumPlan(set.free !== null);
  const free = plan?.isPremium ? null : set.free;
  const firstOpen = items.findIndex((item) => !item.answer);
  const [index, setIndex] = useState(firstOpen === -1 ? items.length - 1 : firstOpen);
  /** Looking back at one question from the score. */
  const [reviewing, setReviewing] = useState(false);
  const showEnd = set.finished && !reviewing;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [index, showEnd]);

  function showCard(card: TeachingCard) {
    if (cardAccess(free, card) === "locked") {
      askPremium({ for: "card", noteTitle: card.noteTitle, cardTitle: card.title });
      return;
    }
    setSheet({ kind: "card", card });
    openCard.mutate({ slug: card.slug, factIndex: card.factIndex }, {
      // Their free card went on another device or tab.
      onError: (error) => {
        if (apiErrorCode(error) === "TOPIC_FREE_CARD_USED") {
          askPremium({ for: "card", noteTitle: card.noteTitle, cardTitle: card.title });
        }
      },
    });
  }

  /** The card behind the question on screen. A free card is kept back from a right answer. */
  function peekCard(card: TeachingCard) {
    const { guard, missed } = shouldGuardCard(items, index);
    if (cardAccess(free, card) === "claim" && guard) setSheet({ kind: "save", card, missed });
    else showCard(card);
  }

  function next() {
    if (reviewing) setReviewing(false);
    else if (index < items.length - 1) setIndex(index + 1);
    else finish.mutate(set);
  }

  function practiseAgain(parts: string[]) {
    if (source.kind === "topic") startAgain.mutate({ subject: source.subject, topic: source.topic, parts });
  }

  const missedCard = sheet?.kind === "save" && sheet.missed !== null ? items[sheet.missed].card : null;
  const review = (at: number) => { setIndex(at); setReviewing(true); };

  return (
    <div className={cn("sb-ui", s.root, s.player)} style={{ "--ts": textScale(textSize) } as React.CSSProperties}>
      {!showEnd ? (
        <QuestionView
          key={items[index].question.id}
          items={items}
          index={index}
          free={free}
          reviewing={reviewing}
          finishing={finish.isPending}
          onAnswer={(given) => { recordAnswer(given); sendAnswer.mutate(given); }}
          onCard={peekCard}
          onNext={next}
          onLeave={() => (reviewing ? setReviewing(false) : router.push(originOf(set)))}
        />
      ) : set.result && source.kind === "topic" ? (
        <TopicSetEnd
          items={items}
          result={set.result}
          free={free}
          starting={startAgain.isPending}
          onReview={review}
          onCard={showCard}
          onPractise={practiseAgain}
          onMore={() => practiseAgain(source.parts)}
          onPremium={askPremium}
        />
      ) : source.kind === "note" ? (
        <NoteSetEnd items={items} check={source.check} noteHref={originOf(set)} onReview={review} />
      ) : null}

      {sheet?.kind === "card" ? (
        <NoteCardSheet
          card={sheet.card}
          opened={openCard.data}
          failed={openCard.isError}
          free={free}
          subject={source.subject}
          onRetry={() => showCard(sheet.card)}
          onWholeNote={() => askPremium({ for: "note", noteTitle: sheet.card.noteTitle, cards: sheet.card.factCount })}
          onClose={() => setSheet(null)}
        />
      ) : sheet?.kind === "save" ? (
        <SaveCardSheet
          subject={source.subject}
          setSize={items.length}
          missed={sheet.missed === null ? null : sheet.missed + 1}
          onMissed={() => { if (missedCard) showCard(missedCard); }}
          onAnyway={() => showCard(sheet.card)}
          onPremium={() => askPremium({ for: "card", noteTitle: sheet.card.noteTitle, cardTitle: sheet.card.title })}
          onClose={() => setSheet(null)}
        />
      ) : sheet?.kind === "premium" ? (
        <PremiumSheet ask={sheet.ask} subject={source.subject} onClose={() => setSheet(null)} />
      ) : null}
    </div>
  );
}
