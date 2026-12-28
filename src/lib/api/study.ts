import type { ExplanationVideo } from "@/lib/api/videos";
import { apiClient } from "@/lib/api/client";
import type { SuccessEnvelope } from "@/lib/api/types";

/* A study session: questions with their answers and explanations, for a
   topic set or the questions behind a study note. */

export type OptionKey = "A" | "B" | "C" | "D" | "E";

export interface StudyQuestion {
  id: number;
  questionText: string;
  hasImage: boolean;
  imageUrl: string | null;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  optionE: string | null;
  optionAImageUrl: string | null;
  optionBImageUrl: string | null;
  optionCImageUrl: string | null;
  optionDImageUrl: string | null;
  optionEImageUrl: string | null;
  parentQuestionText: string | null;
  parentQuestionImageUrl: string | null;
  subject: string;
  topic: string | null;
  correctAnswer: string;
  explanation: {
    text: string;
    imageUrl: string | null;
    additionalNotes: string | null;
  } | null;
  /** Our videos that work through this question (newer backends). */
  videos?: ExplanationVideo[];
}

export interface StudySessionData {
  examId: number;
  subjects: string[];
  totalQuestions: number;
  isPremiumSession: boolean;
  questions: StudyQuestion[];
}

export interface CompleteStudySessionPayload {
  correctCount: number;
  wrongCount: number;
  revealedCount: number;
  skippedCount: number;
  bestStreak: number;
  timeSpentSeconds: number;
}

export async function completeStudySession(examId: number, payload: CompleteStudySessionPayload) {
  const response = await apiClient<SuccessEnvelope<{ examId: number; status: string }>>(
    `/api/study/${examId}/complete`,
    { method: "POST", body: JSON.stringify(payload) },
  );
  return response.data;
}
