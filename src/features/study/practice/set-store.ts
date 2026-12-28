import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { StudySessionData } from "@/lib/api/study";
import type { FreeUse, GivenAnswer, TopicSetData, TopicSetResult } from "@/lib/api/topic-practice";
import type { SetItem } from "./set-logic";

/* The set being answered. Kept for this tab only, so a refresh or a look at
   a note does not lose it. The backend has the answers too, sent as they
   are given; this copy is what the screens show. */

/** Where a set came from, which decides how it ends. */
export type SetSource =
  | { kind: "topic"; subject: string; topic: string; parts: string[] }
  | { kind: "note"; subject: string; slug: string; check: boolean };

export type PracticeSet = {
  examId: number;
  source: SetSource;
  items: SetItem[];
  startedAt: number;
  free: FreeUse;
  /** There once a topic set is finished. */
  result: TopicSetResult | null;
  finished: boolean;
};

type SetState = {
  set: PracticeSet | null;
  beginTopicSet: (data: TopicSetData, source: Extract<SetSource, { kind: "topic" }>) => void;
  beginNoteSet: (data: StudySessionData, source: Extract<SetSource, { kind: "note" }>) => void;
  answer: (given: GivenAnswer) => void;
  finish: (result: TopicSetResult | null) => void;
  setFree: (free: FreeUse) => void;
  /** On log out, so the next student on this device does not get this set. */
  clear: () => void;
};

export const useSetStore = create<SetState>()(
  persist(
    (set) => {
      const change = (edit: (now: PracticeSet) => Partial<PracticeSet>) =>
        set((state) => (state.set ? { set: { ...state.set, ...edit(state.set) } } : state));
      const begin = (now: Pick<PracticeSet, "examId" | "source" | "items" | "free">) =>
        set({ set: { ...now, startedAt: Date.now(), result: null, finished: false } });

      return {
        set: null,
        beginTopicSet: (data, source) => {
          const details = new Map(data.details.map((d) => [d.questionId, d]));
          const given = new Map(data.given.map((g) => [g.questionId, g]));
          begin({
            examId: data.examId,
            source,
            free: data.free,
            items: data.questions.map((question) => ({
              question,
              year: details.get(question.id)?.year ?? null,
              part: details.get(question.id)?.part ?? null,
              card: details.get(question.id)?.card ?? null,
              answer: given.get(question.id) ?? null,
            })),
          });
        },
        // Opened from inside the note, so it has no card to point back to.
        beginNoteSet: (data, source) => begin({
          examId: data.examId,
          source,
          free: null,
          items: data.questions.map((question) => ({ question, year: null, part: null, card: null, answer: null })),
        }),
        // The first answer is the one that counts, here as on the backend.
        answer: (given) => change((now) => ({
          items: now.items.map((item) =>
            item.question.id === given.questionId && !item.answer ? { ...item, answer: given } : item),
        })),
        finish: (result) => change((now) => ({ finished: true, result, free: result ? result.free : now.free })),
        setFree: (free) => change(() => ({ free })),
        clear: () => set({ set: null }),
      };
    },
    {
      name: "sb-practice-set",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({ set: state.set }),
    },
  ),
);
