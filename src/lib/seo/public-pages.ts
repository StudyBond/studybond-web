/* The public pages that come in a set: one list feeds the sitemap, llms.txt
   and the pages themselves, so none of them can point at a page that isn't
   there. */

export const UI_SUBJECT_PAGES = ["english", "mathematics", "chemistry", "physics", "biology"] as const;

export const UI_PAST_QUESTION_YEARS = [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026] as const;

/** UI years whose page exists but whose questions are not on StudyBond yet.
 *  Take a year out of this list once its questions are uploaded and
 *  published: its page then invites students to practise that year. */
export const UI_YEARS_COMING_SOON: readonly number[] = [2026];

/** The newest UI year students can actually practise. */
export const UI_NEWEST_LIVE_YEAR = Math.max(
  ...UI_PAST_QUESTION_YEARS.filter((year) => !UI_YEARS_COMING_SOON.includes(year)),
);

/** The day each page's content last changed, for the sitemap. Move a date only
 *  when the words, questions or structured data on that page change. */
export const PAGE_UPDATED = {
  home: "2026-12-23",
  jamb: "2026-12-24",
  uiPostUtme: "2026-12-13",
  uiSubjects: "2026-12-13",
  uiPastQuestions: "2026-12-13",
} as const;

/** Paths search engines and AI crawlers should keep out of. */
export const PRIVATE_PATHS = [
  "/dashboard",
  "/exams",
  "/spark",
  "/pay",
  "/login",
  "/signup",
  "/verify-otp",
  "/forgot-password",
  "/reset-password",
  "/api",
];
