import { apiClient } from "@/lib/api/client";
import type { SuccessEnvelope } from "@/lib/api/types";
import type { StudySessionData } from "@/lib/api/study";
import type { NoteView } from "@/lib/api/users";

/* Study Mode notes. The shapes follow the backend's
   src/modules/study/notes/note-content.ts and study-notes.service.ts. */

export type NoteLevel = "NEW" | "LEARNING" | "SOLID" | "MASTERED";

export type NoteRef = {
  year: number;
  /** The question number in that year's paper. */
  q: number;
  /** What it asks, in a few words. */
  asks: string;
  stem: string;
  /** True when this question can be practised in the app now. */
  inApp: boolean;
};

export type NoteBlock =
  | { type: "text"; text: string; muted?: boolean; rule?: boolean }
  | { type: "step"; label: string; value: string; why?: string }
  | { type: "formula"; latex: string }
  | { type: "ladder"; label: string; bars: Array<{ value: number; label: string }> }
  | { type: "loops"; rows: Array<{ loops: number; side: string; caption: string }> }
  | { type: "standingWave" }
  /** A labelled drawing. The backend stores the SVG in the note, so it comes with it. */
  | { type: "figure"; name: string; alt: string; caption?: string; svg?: string }
  | {
      type: "punnett";
      topName: string;
      sideName: string;
      top: string[];
      side: string[];
      shade?: string[];
      caption?: string;
    }
  | { type: "flow"; label?: string; steps: string[]; loop?: boolean; caption?: string }
  /** A molecule drawn from its atoms; see note-molecule.tsx. */
  | {
      type: "molecule";
      atoms: Array<{ t: string; x: number; y: number; mark?: "chain" | "branch" | "group" }>;
      /** [from, to] or [from, to, 2 | 3], by place in atoms. */
      bonds: number[][];
      /** The main chain in the right order, carbon 1 first. */
      number?: number[];
      /** The same chain counted from the wrong end, shown with why. */
      other?: number[];
      tap?: boolean;
      name?: string;
      why?: string;
      alt: string;
      caption?: string;
    }
  /** Made-up examples of a rule, one per line, drawn as a list. */
  | { type: "examples"; label?: string; items: string[] }
  | { type: "split"; title: string };

export type NoteFact = {
  title: string;
  text: string;
  /** Pictures drawn under the text (a life cycle, a labelled drawing). */
  blocks?: NoteBlock[];
  example?: { from: string; question: string; steps: string[] };
  /** In the card view, the example (and the past-questions button) gets a card of its own. */
  exampleCard?: boolean;
  refs: NoteRef[];
};

export type NoteContent = {
  schema: 1;
  readMinutes: number;
  syllabus: string;
  papers: number[];
  kinds: Array<{ name: string; desc: string; count: number; years: number }>;
  start: {
    paras: string[];
    picture?: NoteBlock;
    words: Array<{ term: string; meaning: string; unit?: string }>;
    after?: { title?: string; blocks: NoteBlock[] };
  };
  facts: NoteFact[];
  worked: { title: string; intro: string; blocks: NoteBlock[] };
  /** examples: made-up sentences, drawn as a list under the text. asked: where JAMB set the trap, shown last. */
  slips: Array<{ title: string; text: string; examples?: string[]; asked?: string }>;
  check: Array<NoteRef & { label: string }>;
};

export type StudyNote = {
  slug: string;
  title: string;
  subject: string;
  topic: string;
  subTopic: string;
  version: number;
  askedYears: number[];
  papersRead: number;
  content: NoteContent;
};

export type NoteProgress = {
  /** The card they were on last time (cards view), or null. */
  lastCard: number | null;
  furthestCard: number | null;
  level: NoteLevel;
  bestCheck: number | null;
};

export type StudyNoteResponse = {
  note: StudyNote;
  progress: NoteProgress;
  noteView: NoteView;
};

export type StudyNoteSummary = {
  slug: string;
  title: string;
  subject: string;
  topic: string;
  subTopic: string;
  askedCount: number;
  papersRead: number;
  readMinutes: number;
  level: NoteLevel;
  lastCard: number | null;
  furthestCard: number | null;
};

export type StudyNotesList = { isPremium: boolean; notes: StudyNoteSummary[] };

export async function listStudyNotes(subject?: string) {
  const params = new URLSearchParams();
  if (subject) params.set("subject", subject);
  const qs = params.toString();
  const response = await apiClient<SuccessEnvelope<StudyNotesList>>(`/api/study/notes${qs ? `?${qs}` : ""}`);
  return response.data;
}

export async function getStudyNote(slug: string) {
  const response = await apiClient<SuccessEnvelope<StudyNoteResponse>>(`/api/study/notes/${encodeURIComponent(slug)}`);
  return response.data;
}

export async function saveStudyNoteProgress(slug: string, card: number) {
  const response = await apiClient<SuccessEnvelope<{ lastCard: number; furthestCard: number }>>(
    `/api/study/notes/${encodeURIComponent(slug)}/progress`,
    { method: "PUT", body: JSON.stringify({ card }) },
  );
  return response.data;
}

export async function startStudyNotePractice(slug: string, body: { kind: "check" } | { kind: "fact"; factIndex: number }) {
  const response = await apiClient<SuccessEnvelope<StudySessionData>>(
    `/api/study/notes/${encodeURIComponent(slug)}/practice`,
    { method: "POST", body: JSON.stringify(body) },
  );
  return response.data;
}
