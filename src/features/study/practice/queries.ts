"use client";

import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiErrorCode } from "@/lib/api/errors";
import { completeStudySession } from "@/lib/api/study";
import { getSubscriptionStatus } from "@/lib/api/subscriptions";
import {
  finishTopicSet,
  getPracticeTopic,
  getPracticeTopics,
  openNoteCard,
  saveStudyAnswers,
  startTopicSet,
  type GivenAnswer,
} from "@/lib/api/topic-practice";
import { bestStreak, isRight } from "./set-logic";
import { useSetStore, type PracticeSet } from "./set-store";

const KEY = "topic-practice";

export const STUDY_HREF = "/dashboard/study" as Route;
export const SET_HREF = "/dashboard/study/set" as Route;
export const PREMIUM_HREF = "/dashboard/settings?tab=subscription" as Route;
export const subjectHref = (subject: string) => `${STUDY_HREF}?${new URLSearchParams({ subject })}` as Route;
export const topicHref = (subject: string, topic: string) =>
  `${STUDY_HREF}/topic?${new URLSearchParams({ subject, topic })}` as Route;
export const noteHref = (slug: string) => `${STUDY_HREF}/notes/${encodeURIComponent(slug)}` as Route;

export function usePracticeTopics(subject: string | null) {
  return useQuery({
    queryKey: [KEY, "topics", subject],
    queryFn: () => getPracticeTopics(subject!),
    enabled: subject !== null,
  });
}

export function usePracticeTopic(subject: string, topic: string) {
  return useQuery({
    queryKey: [KEY, "topic", subject, topic],
    queryFn: () => getPracticeTopic(subject, topic),
    enabled: subject !== "" && topic !== "",
    retry: (count, error) => apiErrorCode(error) !== "TOPIC_NOT_FOUND" && count < 2,
  });
}

/** The price of premium on this student's board, as the backend has it now. */
export function usePremiumPlan(enabled = true) {
  return useQuery({
    queryKey: ["settings", "subscription-status"],
    queryFn: getSubscriptionStatus,
    staleTime: 5 * 60_000,
    enabled,
  });
}

/** Starts a set and opens it. `onLocked` runs when the free set is already used. */
export function useStartSet(onLocked: () => void) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const begin = useSetStore((s) => s.beginTopicSet);
  return useMutation({
    mutationFn: startTopicSet,
    onSuccess: (data, source) => {
      begin(data, { kind: "topic", ...source });
      router.push(SET_HREF);
    },
    onError: (error) => {
      const code = apiErrorCode(error);
      if (code === "TOPIC_FREE_SET_USED") {
        void queryClient.invalidateQueries({ queryKey: [KEY] });
        onLocked();
        return;
      }
      toast(code === "TOPIC_NO_QUESTIONS"
        ? "There are no questions on that part yet."
        : "We could not start the questions. Please try again.");
    },
  });
}

/** Sends one answer as it is given. Quiet when it fails: finishing sends them all again. */
export function useSendAnswer(examId: number) {
  return useMutation({ mutationFn: (given: GivenAnswer) => saveStudyAnswers(examId, [given]) });
}

const answersOf = (set: PracticeSet) => set.items.flatMap((item) => item.answer ?? []);
const DAY_SECONDS = 24 * 60 * 60;

async function closeNoteSet(set: PracticeSet, timeSpentSeconds: number) {
  await saveStudyAnswers(set.examId, answersOf(set));
  const correctCount = set.items.filter(isRight).length;
  try {
    await completeStudySession(set.examId, {
      correctCount,
      wrongCount: set.items.length - correctCount,
      revealedCount: 0,
      skippedCount: 0,
      bestStreak: bestStreak(set.items),
      timeSpentSeconds,
    });
  } catch (error) {
    // Already finished: the first reply was lost on the way back.
    if (apiErrorCode(error) !== "EXAM_NOT_FOUND") throw error;
  }
  return null;
}

/** Hands the set in. Safe to try again after a lost connection. */
export function useFinishSet() {
  const queryClient = useQueryClient();
  const finish = useSetStore((s) => s.finish);
  return useMutation({
    mutationFn: (set: PracticeSet) => {
      const timeSpentSeconds = Math.min(DAY_SECONDS, Math.max(0, Math.round((Date.now() - set.startedAt) / 1000)));
      return set.source.kind === "topic"
        ? finishTopicSet(set.examId, { answers: answersOf(set), timeSpentSeconds })
        : closeNoteSet(set, timeSpentSeconds);
    },
    onSuccess: (result) => {
      finish(result);
      for (const key of [[KEY], ["study-notes"], ["dashboard-critical-data"], ["exam-history"]]) {
        void queryClient.invalidateQueries({ queryKey: key });
      }
    },
    onError: () => toast("We could not save your set. Check your connection, then try again."),
  });
}

/** Opens one note card. For a free student this can use up their free card. */
export function useOpenCard() {
  const queryClient = useQueryClient();
  const setFree = useSetStore((s) => s.setFree);
  return useMutation({
    mutationFn: ({ slug, factIndex }: { slug: string; factIndex: number }) => openNoteCard(slug, factIndex),
    onSuccess: (card) => {
      setFree(card.free);
      if (card.free) void queryClient.invalidateQueries({ queryKey: [KEY] });
    },
  });
}
