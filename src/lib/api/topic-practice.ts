import { apiClient } from "@/lib/api/client";
import type { StudySessionData } from "@/lib/api/study";
import type { NoteLevel } from "@/lib/api/study-notes";
import type { SuccessEnvelope } from "@/lib/api/types";
import type { NoteFact } from "@/features/study/notes/note-types";

/* Topic practice. The shapes follow the backend's topic-practice.service.ts. */

/** What a free student has used in one subject. Null for premium. */
export type FreeUse = {
  setSize: number;
  set: { topic: string; finished: boolean } | null;
  card: { slug: string; factIndex: number; title: string } | null;
} | null;

type Tally = { right: number; answered: number; questions: number };

export type PracticeTopic = Tally & {
  topic: string;
  branch: string | null;
  level: NoteLevel;
  hasNote: boolean;
};

export type PracticeTopics = {
  subject: string;
  isPremium: boolean;
  setSize: number;
  free: FreeUse;
  upNext: { topic: string; missed: number; of: number } | null;
  topics: PracticeTopic[];
};

/** Questions to bring back, questions not seen, and the rest. */
export type SetMix = { due: number; unseen: number; rest: number };

export type TopicPart = Tally & { name: string | null; mix: SetMix };

export type TopicDetail = Tally & {
  subject: string;
  topic: string;
  branch: string | null;
  isPremium: boolean;
  setSize: number;
  free: FreeUse;
  level: NoteLevel;
  parts: TopicPart[];
  notes: Array<{ slug: string; title: string; readMinutes: number; cards: number }>;
};

/** The note card that teaches a question. */
export type TeachingCard = {
  slug: string;
  noteTitle: string;
  factIndex: number;
  factCount: number;
  title: string;
  peek: string;
};

export type GivenAnswer = { questionId: number; answer: string; unsure: boolean };

export type TopicSetData = StudySessionData & {
  topic: string;
  free: FreeUse;
  details: Array<{ questionId: number; year: number | null; part: string | null; card: TeachingCard | null }>;
  given: GivenAnswer[];
};

export type TopicSetResult = {
  examId: number;
  topic: string;
  subject: string;
  score: number;
  total: number;
  needForSolid: number;
  levelBefore: NoteLevel;
  levelAfter: NoteLevel;
  free: FreeUse;
  /** Free students only: what is left in this topic. */
  more: {
    total: number;
    done: number;
    next: { part: string | null; missed: boolean; questions: number; year: number | null; preview: string } | null;
  } | null;
};

export type OpenedCard = {
  slug: string;
  noteTitle: string;
  factIndex: number;
  factCount: number;
  fact: NoteFact;
  free: FreeUse;
};

async function get<T>(path: string, params: Record<string, string>) {
  return (await apiClient<SuccessEnvelope<T>>(`/api/study${path}?${new URLSearchParams(params)}`)).data;
}

async function post<T>(path: string, body: object = {}) {
  return (await apiClient<SuccessEnvelope<T>>(`/api/study${path}`, { method: "POST", body: JSON.stringify(body) })).data;
}

export const getPracticeTopics = (subject: string) => get<PracticeTopics>("/practice/topics", { subject });

export const getPracticeTopic = (subject: string, topic: string) =>
  get<TopicDetail>("/practice/topic", { subject, topic });

export const startTopicSet = (body: { subject: string; topic: string; parts: string[] }) =>
  post<TopicSetData>("/practice/sets", body);

export const finishTopicSet = (examId: number, body: { answers: GivenAnswer[]; timeSpentSeconds: number }) =>
  post<TopicSetResult>(`/practice/sets/${examId}/finish`, body);

export const saveStudyAnswers = (examId: number, answers: GivenAnswer[]) =>
  post<{ saved: true }>(`/${examId}/answers`, { answers });

export const openNoteCard = (slug: string, factIndex: number) =>
  post<OpenedCard>(`/notes/${encodeURIComponent(slug)}/cards/${factIndex}/open`);
