import { apiClient } from "@/lib/api/client";
import type {
  AuthChallenge,
  AuthMe,
  AuthMessage,
  AuthSuccess,
  ForgotPasswordPayload,
  LoginPayload,
  SignupPayload,
  ResetPasswordPayload,
  VerificationResendResponse,
  VerifyOtpPayload,
} from "@/lib/api/types";
import { forgetPayment } from "@/lib/payments/spark-payment-memory";

export type AuthResponse = AuthSuccess | AuthChallenge;

export function login(payload: LoginPayload) {
  return apiClient<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/* "Keep my account": cancels a pending account deletion, then logs in.
   Same body and reply as login (a premium device may still need a code). */
export function keepAccount(payload: LoginPayload) {
  return apiClient<AuthResponse>("/api/auth/keep-account", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function signup(payload: SignupPayload) {
  return apiClient<AuthResponse>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function verifyOtp(payload: VerifyOtpPayload) {
  return apiClient<AuthResponse>("/api/auth/verify-otp", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function resendVerificationOtp(payload: ForgotPasswordPayload) {
  return apiClient<VerificationResendResponse>(
    "/api/auth/resend-verification-otp",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function forgotPassword(payload: ForgotPasswordPayload) {
  return apiClient<AuthMessage>("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function resetPassword(payload: ResetPasswordPayload) {
  return apiClient<AuthMessage>("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getMe() {
  return apiClient<AuthMe>("/api/auth/me");
}

export function logout() {
  forgetPayment();
  return apiClient<AuthMessage>("/api/auth/logout", {
    method: "POST",
  });
}

/* Parked sessions: a premium account is in use on one device at a time. */
export type SessionStatus = {
  state: "LIVE" | "PARKED";
  parkedAt: string | null;
  liveDevice: { name: string | null; since: string | null } | null;
};

/** One exam the switch would interrupt (409 EXAM_RUNNING_ELSEWHERE details). */
export type RunningExamElsewhere = {
  examId: number;
  deviceName: string | null;
  startedAt: string;
  secondsLeft: number;
};

export function getSessionStatus() {
  return apiClient<SessionStatus>("/api/auth/session");
}

/** "Use it here": make this device the live one. */
export function takeOverHere(confirmExamTakeover = false) {
  return apiClient<SessionStatus>("/api/auth/session/use-here", {
    method: "POST",
    body: JSON.stringify(confirmExamTakeover ? { confirmExamTakeover: true } : {}),
  });
}

/** The exams in a 409 EXAM_RUNNING_ELSEWHERE reply, or null for any other error. */
export function runningExamsFromError(error: unknown): RunningExamElsewhere[] | null {
  const payload = (error as { payload?: unknown } | null)?.payload as
    | { code?: unknown; details?: { exams?: unknown } }
    | undefined;
  if (payload?.code !== "EXAM_RUNNING_ELSEWHERE") return null;
  const exams = payload.details?.exams;
  return Array.isArray(exams) ? (exams as RunningExamElsewhere[]) : [];
}
