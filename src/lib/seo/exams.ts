/* The exams that have public pages and guides. Every guide belongs to one
   exam, and each exam's pages link only to its own guides, so a JAMB
   student reading guides never lands in UI material and the other way round
   (the same rule the app keeps: one exam at a time, never mixed). */

export type GuideExam = "JAMB" | "UI";

export type ExamHub = {
  code: GuideExam;
  /** "JAMB UTME" */
  name: string;
  /** The exam's main public page. */
  pillar: "/jamb" | "/ui-post-utme";
  /** The page listing only this exam's guides. */
  guides: "/blog/jamb" | "/blog/ui-post-utme";
  /** One line for the free-paper call to action under a guide. */
  freePaper: string;
};

export const EXAM_HUBS: Record<GuideExam, ExamHub> = {
  JAMB: {
    code: "JAMB",
    name: "JAMB UTME",
    pillar: "/jamb",
    guides: "/blog/jamb",
    freePaper: "Your first full JAMB paper is free: real past UTME questions, four subjects, one 2-hour clock, every answer explained.",
  },
  UI: {
    code: "UI",
    name: "UI Post-UTME",
    pillar: "/ui-post-utme",
    guides: "/blog/ui-post-utme",
    freePaper: "Your first full UI Post-UTME paper is free: real past UI questions, 100 questions on a 90-minute clock, every answer explained.",
  },
};

/** JAMB first: it is the exam most students write. */
export const GUIDE_EXAM_ORDER: GuideExam[] = ["JAMB", "UI"];
