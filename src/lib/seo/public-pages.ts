/* The public pages that come in a set: one list feeds the sitemap, llms.txt
   and the pages themselves, so none of them can point at a page that isn't
   there. */

export const UI_SUBJECT_PAGES = ["english", "mathematics", "chemistry", "physics", "biology"] as const;

export const UI_PAST_QUESTION_YEARS = [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026] as const;

/** Paths search engines and AI crawlers should keep out of. */
export const PRIVATE_PATHS = [
  "/dashboard",
  "/exams",
  "/login",
  "/signup",
  "/verify-otp",
  "/forgot-password",
  "/reset-password",
  "/api",
];
