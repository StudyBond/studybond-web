import { apiClient } from "@/lib/api/client";
import type {
  UserProfile,
  UserStats,
  UpdateProfilePayload,
  SecurityOverview,
  ChangePasswordPayload,
  PasswordChangeResult,
  AccountDeleteResult,
  Achievement,
  ParentConsentStatus,
  SignupSourcePayload,
  SignupSourceStatus,
  SuccessEnvelope,
} from "@/lib/api/types";

/** Whether this student still has to tick the parent or guardian box. */
export async function getParentConsent() {
  const response = await apiClient<SuccessEnvelope<ParentConsentStatus>>("/api/users/parent-consent");
  return response.data;
}

/** Record the tick from the one-time card. */
export async function recordParentConsent(version: string) {
  const response = await apiClient<SuccessEnvelope<ParentConsentStatus>>("/api/users/parent-consent", {
    method: "POST",
    body: JSON.stringify({ version }),
  });
  return response.data;
}

/** Whether this new student still gets the "How did you hear about StudyBond?" card. */
export async function getSignupSource() {
  const response = await apiClient<SuccessEnvelope<SignupSourceStatus>>("/api/users/signup-source");
  return response.data;
}

/** Save the answer from that card, or the skip. */
export async function recordSignupSource(payload: SignupSourcePayload) {
  const response = await apiClient<SuccessEnvelope<SignupSourceStatus>>("/api/users/signup-source", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data;
}

/** Fetch authenticated user's profile. */
export async function getProfile() {
  const response =
    await apiClient<SuccessEnvelope<UserProfile>>("/api/users/profile");
  return response.data;
}

/** Alias used by dashboard hooks. */
export const getUserProfile = getProfile;

/** Fetch user study stats. */
export async function getStats() {
  const response =
    await apiClient<SuccessEnvelope<UserStats>>("/api/users/stats");
  return response.data;
}

/** Alias used by dashboard hooks. */
export const getUserStats = getStats;

/** Update profile fields (partial). */
export async function updateProfile(payload: UpdateProfilePayload) {
  const response = await apiClient<SuccessEnvelope<UserProfile>>(
    "/api/users/profile",
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
  return response.data;
}

/** Fetch full security overview — sessions + registered devices. */
export async function getSecurityOverview() {
  const response =
    await apiClient<SuccessEnvelope<SecurityOverview>>("/api/users/security");
  return response.data;
}

/** Change password — invalidates other sessions. */
export async function changePassword(payload: ChangePasswordPayload) {
  const response = await apiClient<SuccessEnvelope<PasswordChangeResult>>(
    "/api/users/password",
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
  return response.data;
}

/** Delete account permanently — requires password confirmation. */
export async function deleteAccount(password: string) {
  const response = await apiClient<SuccessEnvelope<AccountDeleteResult>>(
    "/api/users/account",
    {
      method: "DELETE",
      body: JSON.stringify({ password }),
    },
  );
  return response.data;
}

/** Fetch user achievement badges with progress. */
export async function getAchievements() {
  const response =
    await apiClient<SuccessEnvelope<Achievement[]>>("/api/users/achievements");
  return response.data;
}

/** How big the reading text is in the exam, the review and Study Mode. */
export type TextSize = "normal" | "large" | "larger";

/** How Study Mode notes open: one card at a time (the default) or one long page. */
export type NoteView = "cards" | "scroll";

/** Paper colour, the auto-advance default and text size, saved on the account. */
export type ExamPreferences = {
  paperColour: boolean;
  autoAdvance: boolean;
  /** Home's report card shows WAEC grades (A1 to F9). Off = percent only. Missing on older servers. */
  waecGrades?: boolean;
  textSize: TextSize;
  /** Missing from an older server: treat as "cards". */
  noteView?: NoteView;
};

export async function getExamPreferences() {
  const response = await apiClient<SuccessEnvelope<ExamPreferences>>("/api/users/exam-preferences");
  return response.data;
}

/** Sends only the keys that changed; the rest keep their saved value. */
export async function updateExamPreferences(payload: Partial<ExamPreferences>) {
  const response = await apiClient<SuccessEnvelope<ExamPreferences>>("/api/users/exam-preferences", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return response.data;
}
