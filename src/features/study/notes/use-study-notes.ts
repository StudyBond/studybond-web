"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ApiError } from "@/lib/api/errors";
import {
  getStudyNote,
  listStudyNotes,
  saveStudyNoteProgress,
  startStudyNotePractice,
} from "@/lib/api/study-notes";
import { useStudyStore } from "@/features/study/stores/study-store";

export const studyNoteKeys = {
  list: (subject?: string) => ["study-notes", "list", subject ?? "all"] as const,
  one: (slug: string) => ["study-notes", "note", slug] as const,
};

/** The code the backend sends when a note needs premium. */
export function isPremiumRequired(error: unknown): boolean {
  if (!(error instanceof ApiError) || error.status !== 403) return false;
  const code = (error.payload as { code?: unknown } | undefined)?.code;
  return code === "STUDY_NOTES_PREMIUM_REQUIRED";
}

export function useStudyNotesList(subject?: string, enabled = true) {
  return useQuery({
    queryKey: studyNoteKeys.list(subject),
    queryFn: () => listStudyNotes(subject),
    enabled,
    staleTime: 60 * 1000,
  });
}

export function useStudyNote(slug: string) {
  return useQuery({
    queryKey: studyNoteKeys.one(slug),
    queryFn: () => getStudyNote(slug),
    // The place saved when the note opened is what the welcome-back offer
    // uses, so the note is not re-read while the student moves through it.
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    retry: (count, error) => !isPremiumRequired(error) && !(error instanceof ApiError && error.status === 404) && count < 2,
  });
}

/** Saves the card the student is on. Failures are quiet: it is only a bookmark. */
export function useSaveNotePlace(slug: string) {
  return useMutation({
    mutationFn: (card: number) => saveStudyNoteProgress(slug, card),
  });
}

/** Starts the check, or one fact's past questions, and opens the study session. */
export function useNotePractice(slug: string) {
  const router = useRouter();
  const initSession = useStudyStore((s) => s.initSession);
  return useMutation({
    mutationFn: (body: { kind: "check" } | { kind: "fact"; factIndex: number }) => startStudyNotePractice(slug, body),
    onSuccess: (session) => {
      initSession(session.examId, session.questions, session.isPremiumSession);
      router.push("/dashboard/study");
    },
    onError: (error) => {
      const message = error instanceof ApiError && error.status === 422
        ? "These questions are not in the app yet."
        : "We could not start the questions. Please try again.";
      toast(message);
    },
  });
}
