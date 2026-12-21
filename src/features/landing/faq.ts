/* The homepage FAQ. One list feeds both the page and its FAQPage structured
   data, so what search engines and AI tools quote is exactly what students
   read. `lead` is shown in bold before the answer, `tail` in bold after it.
   Date-bound answers say "As of" so a stale one is obvious. */

export type LandingFaqItem = {
  question: string;
  answer: string;
  lead?: string;
  tail?: string;
};

export const LANDING_FAQ: LandingFaqItem[] = [
  {
    question: "Are these real past questions?",
    answer:
      "Yes. JAMB questions come from real UTME papers, and UI questions from UI's own screening exams. We check every answer ourselves and explain each one step by step.",
  },
  {
    question: "Will I ever get JAMB questions in my UI Post-UTME practice?",
    lead: "Never.",
    answer:
      "Each exam keeps its own questions, timing and league. If you're writing both, you switch exams the way you'd switch accounts.",
  },
  {
    question: "What is a duel?",
    answer:
      "A live practice race between you and another student: the same questions on the same clock. You can see which question they're on, and whoever gets more marks wins. Free accounts get one taster duel a week: one subject, 15 questions.",
  },
  {
    question: "Can I start for free?",
    answer:
      "Yes. Sign up and you get one full paper for your exam with up to 3 tries, plus the daily challenge, a taster duel every week, your streak and the weekly league. No card needed.",
  },
  {
    question: "Can I practise one topic at a time?",
    lead: "Yes, in Study Mode.",
    answer:
      "Pick a subject, pick a topic and answer real past questions on it with no clock. You see why each answer is right straight away. If you want the topic taught first, open its smart note.",
  },
  {
    question: "What are smart notes?",
    answer:
      "Short lessons, one topic each, built from real JAMB past questions. We read the past papers first, sort every question on the topic by what it asks, and write only the facts that answer them. Each fact links to the past questions it answers, and the traps come from the papers' own wrong options.",
  },
  {
    question: "Which JAMB subjects can I practise?",
    answer:
      "Use of English, Physics, Chemistry, Biology, Mathematics, Government, Economics, Principles of Accounts, Literature in English, Christian Religious Studies and Islamic Religious Studies. We keep adding more.",
  },
  {
    question: "Is there a StudyBond app?",
    answer:
      "It's coming, Android first, and it's built to work offline. The app keeps timed exams of real past questions saved on your phone for you, so you can sit them with no network, and your results sync when you're back online. Free students get their free paper offline too, and premium keeps more ready. Until then, StudyBond works in the browser on any phone or laptop, and your account, streak and progress move straight into the app.",
  },
  {
    question: "What if my network goes off during a paper?",
    answer:
      "Keep going. Your answers stay saved on your phone. When you're back online you can send the paper, and we show how long you have left to send it.",
  },
  {
    question: "When is the 2027 UTME?",
    answer:
      "JAMB's 2027 timetable puts the UTME between 15 and 25 March 2027. Registration opened on 7 December 2026 and closes in mid-January 2027, and the optional mock exam is on 20 February 2027.",
    tail: "As of December 2026.",
  },
];

/** Plain text for structured data: lead, answer and tail in one string. */
export function faqPlainText(item: LandingFaqItem): string {
  return [item.lead, item.answer, item.tail].filter(Boolean).join(" ");
}
