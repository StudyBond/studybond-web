import "server-only";

import { NextResponse } from "next/server";

function isNetworkError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;

  // Check for common network-related error types
  const networkErrorPatterns = [
    "fetch failed",
    "ECONNREFUSED",
    "ENOTFOUND",
    "ETIMEDOUT",
    "ECONNRESET",
    "ERR_HTTP_REQUEST_TIMEOUT",
    "network error",
    "timeout",
    "socket hang up",
  ];

  const message = error.message?.toLowerCase() || "";
  return networkErrorPatterns.some((pattern) => message.includes(pattern));
}

function safeMessageForStatus(status: number) {
  if (status === 400 || status === 422) {
    return "Check the details and try again.";
  }

  if (status === 401) {
    return "Your session expired. Please sign in again.";
  }

  if (status === 402) {
    return "This action needs premium access.";
  }

  if (status === 403) {
    return "You do not have access to this action.";
  }

  if (status === 404) {
    return "We could not find what you asked for.";
  }

  return "Something went wrong. Please try again.";
}

function extractBackendMessage(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const p = payload as Record<string, unknown>;
  if (typeof p.message === "string" && p.message.length > 0) return p.message;

  const nestedError = p.error;
  if (!nestedError || typeof nestedError !== "object") return null;

  const errorMessage = (nestedError as Record<string, unknown>).message;
  if (typeof errorMessage === "string" && errorMessage.length > 0)
    return errorMessage;

  return null;
}

/**
 * The backend's machine-readable error code (e.g. DUEL_FREE_PASS_USED), so
 * screens can react to a known case. Only a plain upper-case code passes;
 * nothing else from the backend's error body (stack, details) gets through.
 */
function extractBackendCode(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const p = payload as Record<string, unknown>;
  const nested = p.error && typeof p.error === "object" ? (p.error as Record<string, unknown>).code : undefined;
  const code = nested ?? p.code;
  return typeof code === "string" && /^[A-Z][A-Z0-9_]{0,63}$/.test(code) ? code : null;
}

/**
 * The few error details a screen needs, picked by code. Everything else in
 * error.details stays on the server. ACCOUNT_DELETION_PENDING (login while
 * the account waits to be deleted) carries the date for the "Keep my
 * account" screen.
 */
/* "You have an exam running on another device": only the fields the warning
   shows, each checked, nothing else from the backend's details. */
function safeRunningExams(details: unknown) {
  const exams = details && typeof details === "object" ? (details as Record<string, unknown>).exams : undefined;
  if (!Array.isArray(exams)) return null;
  const safe = exams.slice(0, 5).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const exam = item as Record<string, unknown>;
    if (typeof exam.examId !== "number" || typeof exam.secondsLeft !== "number") return [];
    if (typeof exam.startedAt !== "string" || Number.isNaN(Date.parse(exam.startedAt))) return [];
    return [
      {
        examId: exam.examId,
        deviceName: typeof exam.deviceName === "string" ? exam.deviceName.slice(0, 120) : null,
        startedAt: new Date(exam.startedAt).toISOString(),
        secondsLeft: Math.max(0, Math.floor(exam.secondsLeft)),
      },
    ];
  });
  return safe.length > 0 ? { exams: safe } : null;
}

const isDateText = (value: unknown): value is string => typeof value === "string" && !Number.isNaN(Date.parse(value));

/* Every paper must pass, or none does: ending them means sending every id. */
function safeRunningPapers(details: unknown) {
  if (!details || typeof details !== "object") return null;
  const { papers, canStartNew, reason, serverNow } = details as Record<string, unknown>;
  if (!Array.isArray(papers) || papers.length === 0 || typeof canStartNew !== "boolean" || !isDateText(serverNow)) return null;
  const safe = papers.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const { examId, examType, isRetake, subjects, endsAt } = item as Record<string, unknown>;
    if (typeof examId !== "number" || !Number.isInteger(examId) || examId <= 0) return [];
    if (typeof examType !== "string" || typeof isRetake !== "boolean" || !isDateText(endsAt)) return [];
    if (!Array.isArray(subjects) || !subjects.every((name) => typeof name === "string")) return [];
    return [{ examId, examType, isRetake, subjects, endsAt }];
  });
  if (safe.length !== papers.length) return null;
  return { papers: safe, canStartNew, serverNow, ...(typeof reason === "string" ? { reason: reason.slice(0, 300) } : {}) };
}

function safeHandingIn(details: unknown) {
  const secondsLeft = details && typeof details === "object" ? (details as Record<string, unknown>).secondsLeft : undefined;
  if (typeof secondsLeft !== "number" || !Number.isFinite(secondsLeft)) return null;
  return { secondsLeft: Math.max(0, Math.ceil(secondsLeft)) };
}

function extractSafeDetails(payload: unknown, code: string | null): Record<string, unknown> | null {
  if (!payload || typeof payload !== "object") return null;
  const error = (payload as Record<string, unknown>).error;
  const details = error && typeof error === "object" ? (error as Record<string, unknown>).details : undefined;
  if (code === "EXAM_RUNNING_ELSEWHERE") return safeRunningExams(details);
  if (code === "PAPER_RUNNING") return safeRunningPapers(details);
  if (code === "PAPER_BEING_HANDED_IN") return safeHandingIn(details);
  if (code !== "ACCOUNT_DELETION_PENDING") return null;
  const scheduledFor = details && typeof details === "object" ? (details as Record<string, unknown>).scheduledFor : undefined;
  if (typeof scheduledFor !== "string" || Number.isNaN(Date.parse(scheduledFor))) return null;
  return { scheduledFor: new Date(scheduledFor).toISOString() };
}

export function createSafeJsonResponse(payload: unknown, status: number) {
  if (status >= 400) {
    const backendMessage = extractBackendMessage(payload);
    const backendCode = extractBackendCode(payload);
    const details = extractSafeDetails(payload, backendCode);
    return NextResponse.json(
      {
        success: false,
        message: backendMessage || safeMessageForStatus(status),
        ...(backendCode ? { code: backendCode } : {}),
        ...(details ? { details } : {}),
      },
      { status },
    );
  }

  return NextResponse.json(payload ?? null, { status });
}

export function createBackendUnavailableResponse() {
  const isDevelopment = process.env.NODE_ENV === "development";

  return NextResponse.json(
    {
      success: false,
      message: isDevelopment
        ? "The backend service is currently unavailable. Please start the backend server or try again later."
        : "Something went wrong. Please try again.",
    },
    { status: 502 },
  );
}

export function createNetworkErrorResponse() {
  return NextResponse.json(
    {
      success: false,
      message:
        "It looks like you have a connectivity issue. Please check your internet connection and try again.",
    },
    { status: 503 },
  );
}

export function createServerErrorResponse() {
  return NextResponse.json(
    {
      success: false,
      message:
        "Something went wrong on our side. Please try again in a moment.",
    },
    { status: 502 },
  );
}

export { isNetworkError };
