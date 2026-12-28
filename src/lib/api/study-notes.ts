import { apiClient } from "@/lib/api/client";
import type { SuccessEnvelope } from "@/lib/api/types";
import type { StudySessionData } from "@/lib/api/study";
import type { NoteView } from "@/lib/api/users";
import type { StudyNote } from "@/features/study/notes/note-types";

/* Study Mode notes. The shapes follow the backend's study-notes.service.ts;
   the note itself is in features/study/notes/note-types.ts. */

export type NoteLevel = "NEW" | "LEARNING" | "SOLID" | "MASTERED";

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
