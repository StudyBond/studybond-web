import { apiClient } from "@/lib/api/client";
import { onceSender } from "@/lib/api/send-once";
import type {
  ExamSessionData,
  ExamResult,
  ExamHistory,
  HistoryKind,
  ExamAbandonResult,
  SubmitExamPayload,
  SuccessEnvelope,
} from "@/lib/api/types";

// ─── Shared Enums ───

export type ExamType = "REAL_PAST_QUESTION" | "PRACTICE" | "MIXED" | "ONE_V_ONE_DUEL" | "GROUP_COLLAB" | "DAILY_CHALLENGE" | "BOOKMARK_EXAM" | "STUDY";
/**
 * A subject is whatever the student's institution offers, so this is a plain
 * string rather than a fixed list of five. The real list for the current
 * institution comes from the exam-profile endpoint, via useExamProfile().
 */
export type Subject = string;

// ─── Payloads ───

export interface StartExamPayload {
  institutionCode?: string;
  examType?: ExamType;
  subjects: Subject[];
  /**
   * "Include set-book questions" (JAMB English). Left out, the server uses
   * the student's last answer on this board; sent, it is also remembered.
   */
  includeSetBook?: boolean;
}

/** One subject served in paper order, and its board's set book. */
export interface SetBookSubject {
  subject: string;
  /** The board's current set book, or null when none is set. */
  title: string | null;
  questionCount: number;
  /** Enough questions for the set-book section: show the tickbox only then. */
  available: boolean;
  /** Some of these questions were written by StudyBond. */
  studyBondWritten: boolean;
}

export interface SetBookInfo {
  /** The student's last answer on this board. Starts true. */
  includeSetBook: boolean;
  subjects: SetBookSubject[];
}

export interface StartDailyChallengePayload {
  subjects: Subject[];
}

export interface ExamEligibilityResult {
  canTakeExam: boolean;
  reason?: string;
  errorCode?: string;
  creditsUsed?: number;
  creditsRemaining?: number;
  requestedCredits?: number;
  freeSubjectsTaken?: string[];
}

function createSubmitIdempotencyKey(examId: number) {
  const randomPart =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  return `exam-submit-${examId}-${randomPart}`;
}

function submitIdempotencyStorageKey(examId: number) {
  return `studybond:exam-submit:${examId}:idempotency-key`;
}

function getSubmitIdempotencyKey(examId: number) {
  if (typeof window === "undefined") {
    return createSubmitIdempotencyKey(examId);
  }

  const storageKey = submitIdempotencyStorageKey(examId);
  try {
    const existing = window.localStorage.getItem(storageKey);
    if (existing) return existing;

    const next = createSubmitIdempotencyKey(examId);
    window.localStorage.setItem(storageKey, next);
    return next;
  } catch {
    return createSubmitIdempotencyKey(examId);
  }
}

function clearSubmitIdempotencyKey(examId: number) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(submitIdempotencyStorageKey(examId));
  } catch {
    // Storage can be unavailable in private or locked-down browser contexts.
  }
}

function shouldClearSubmitIdempotencyKeyOnError(error: unknown) {
  const status =
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    typeof (error as { status?: unknown }).status === "number"
      ? (error as { status: number }).status
      : 0;

  return status > 0 && status < 500 && status !== 409 && status !== 429;
}

/**
 * How far this device's clock is from the server's, measured the moment a
 * timed paper's reply arrives. Done here, not when the exam screen opens,
 * because the reply can sit in the query cache (or IndexedDB) for minutes
 * first. 0 when the server sent no serverNow (an older backend).
 */
function withClockOffset(data: ExamSessionData): ExamSessionData {
  const serverNow = data.serverNow ? Date.parse(data.serverNow) : NaN;
  return Number.isFinite(serverNow) ? { ...data, clockOffsetMs: serverNow - Date.now() } : data;
}

/**
 * Asks the server not to open or close a running paper on its own.
 * `endIds` are the papers the student chose to end. Older servers ignore both.
 */
function runningChoice(endIds?: number[]) {
  return { whenRunning: "ask" as const, ...(endIds ? { endRunningExamIds: endIds } : {}) };
}

// ─── API Functions ───

/** Check user's exam limits and credits. */
export async function getExamEligibility() {
  const response = await apiClient<SuccessEnvelope<ExamEligibilityResult>>(
    "/api/exams/eligibility",
  );
  return response.data;
}

/** The set book for subjects served in paper order, and the student's last tick. */
export async function getSetBook() {
  const response = await apiClient<SuccessEnvelope<SetBookInfo>>(
    "/api/exams/set-book",
  );
  return response.data;
}

/** Start a new exam session — returns the full question set + timing. */
export async function startExam(payload: StartExamPayload, endIds?: number[]) {
  const response = await apiClient<SuccessEnvelope<ExamSessionData>>(
    "/api/exams/start",
    {
      method: "POST",
      body: JSON.stringify({ ...payload, ...runningChoice(endIds) }),
    },
  );
  return withClockOffset(response.data);
}

/** Start a global daily challenge. */
export async function startDailyChallenge(payload: StartDailyChallengePayload) {
  const response = await apiClient<SuccessEnvelope<ExamSessionData>>(
    "/api/exams/daily-challenge/start",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
  return withClockOffset(response.data);
}

/** Get questions for an in-progress exam (resume after page refresh). */
export async function getExamQuestions(examId: number) {
  const response = await apiClient<SuccessEnvelope<ExamSessionData>>(
    `/api/exams/${examId}/questions`,
  );
  return withClockOffset(response.data);
}

/** Submit exam answers and receive scored results. */
export async function submitExam(examId: number, payload: SubmitExamPayload) {
  const idempotencyKey = getSubmitIdempotencyKey(examId);

  try {
    const response = await apiClient<SuccessEnvelope<ExamResult>>(
      `/api/exams/${examId}/submit`,
      {
        method: "POST",
        body: JSON.stringify(payload),
        headers: {
          "idempotency-key": idempotencyKey,
        },
      },
    );
    clearSubmitIdempotencyKey(examId);
    return response.data;
  } catch (error) {
    if (shouldClearSubmitIdempotencyKeyOnError(error)) {
      clearSubmitIdempotencyKey(examId);
    }
    throw error;
  }
}

/** Abandon an in-progress exam. No SP earned. */
export async function abandonExam(examId: number) {
  const response = await apiClient<SuccessEnvelope<ExamAbandonResult>>(
    `/api/exams/${examId}/abandon`,
    {
      method: "POST",
    },
  );
  return response.data;
}

/** Get paginated exam history with optional filters. */
export async function getExamHistory(params?: {
  page?: number;
  limit?: number;
  examType?: ExamType;
  /** COMPLETED, ABANDONED, IN_PROGRESS, or ENDED (sent or not sent). */
  status?: string;
  kind?: HistoryKind;
  subject?: string;
}) {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.examType) searchParams.set("examType", params.examType);
  if (params?.status) searchParams.set("status", params.status);
  if (params?.kind) searchParams.set("kind", params.kind);
  if (params?.subject) searchParams.set("subject", params.subject);

  const query = searchParams.toString();
  const response = await apiClient<SuccessEnvelope<ExamHistory>>(
    `/api/exams/history${query ? `?${query}` : ""}`,
  );
  return response.data;
}

/** Get full details for a completed exam (with answers + explanations). */
export async function getExamDetail(examId: number) {
  const response = await apiClient<SuccessEnvelope<ExamResult>>(
    `/api/exams/${examId}`,
  );
  return response.data;
}

const retakes = onceSender("exam-retake");

/**
 * Create a retake of a completed exam, or of just one of its subjects. After a
 * lost reply, the next try for the same choice doesn't make a second one.
 */
export async function retakeExam(studentId: number, examId: number, subject?: string, endIds?: number[]) {
  /* The server ties a key to the body, so the body is part of the choice. */
  const body = JSON.stringify({ ...(subject ? { subject } : {}), ...runningChoice(endIds) });
  return retakes.send(`${studentId}:${examId}:${body}`, async (key) => {
    const response = await apiClient<SuccessEnvelope<ExamSessionData>>(`/api/exams/${examId}/retake`, {
      method: "POST",
      body,
      headers: { "idempotency-key": key },
    });
    return withClockOffset(response.data);
  });
}

/** Start a bookmark exam from the user's saved questions. */
export async function startBookmarkExam(payload?: { subject?: string }, endIds?: number[]) {
  const response = await apiClient<SuccessEnvelope<ExamSessionData>>(
    "/api/bookmark-exam/start",
    {
      method: "POST",
      body: JSON.stringify({ ...payload, ...runningChoice(endIds) }),
    },
  );
  return withClockOffset(response.data);
}
