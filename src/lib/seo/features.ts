/* What StudyBond does, one entry each. Feeds /features. A feature with its
   own public page carries its `href`; give it one when the page is built.
   No counts of questions or years, here or anywhere public. */

export type Feature = {
  id: string;
  name: string;
  text: string;
  /** Who gets it. */
  who: string;
  whoNote?: string;
  href?: string;
  linkText?: string;
};

export const FEATURES: readonly Feature[] = [
  {
    id: "exams",
    name: "Timed past-question papers",
    text: "Sit real past questions on the exam's own clock. A full JAMB paper is four subjects, 180 questions and 2 hours. A UI Post-UTME paper is 100 questions in 90 minutes. The two exams are never mixed.",
    who: "Free",
    whoNote: "One full paper, up to 3 tries. Premium: up to 5 full papers a day.",
    href: "/jamb",
    linkText: "How the JAMB paper works",
  },
  {
    id: "explanations",
    name: "Every answer explained",
    text: "After a paper you see what you picked, the right answer and the reason, worked out step by step. We check every answer ourselves.",
    who: "Free",
    whoNote: "On every question you answer.",
  },
  {
    id: "smart-notes",
    name: "Smart notes",
    text: "One JAMB topic at a time, taught from zero and built from the real past questions on it. We read the papers first, then wrote only the facts that answer them. Each fact links to the questions it answers.",
    who: "Premium",
    whoNote: "You can turn through a real note free on its page.",
    href: "/features/smart-notes",
    linkText: "See how a note is made",
  },
  {
    id: "videos",
    name: "Video lessons",
    text: "Short videos that take one real JAMB question and explain it with a story: a generator in the house, a coin toss over dirty plates, a flag under a yellow lamp. When a question on StudyBond has a video, it sits right under the written explanation.",
    who: "Free",
    whoNote: "Watch them here, no account needed.",
    href: "/videos",
    linkText: "Watch the videos",
  },
  {
    id: "duel",
    name: "Duel",
    text: "A live practice race against a friend: the same questions, the same clock, and whoever gets more marks wins. Nobody around? Get matched with a student who is online, or race a ghost.",
    who: "Free",
    whoNote: "One taster duel a week. Premium: full papers and live matching.",
    href: "/features/duel",
    linkText: "How Duel works",
  },
  {
    id: "league",
    name: "Weekly league",
    text: "Papers, duels and the daily challenge earn Study Points (SP). JAMB students play in the JAMB League and UI students in the UI League. A new week starts every Sunday at 11:59 pm, and the Top 10 stay on show all of the next week.",
    who: "Free",
  },
  {
    id: "daily-challenge",
    name: "Daily challenge",
    text: "One question from each of your subjects, three minutes on the clock, new every midnight. It is worth up to 40 SP in the league.",
    who: "Free",
    whoNote: "Every day.",
  },
  {
    id: "streak",
    name: "Study streak",
    text: "Study on any day and your streak grows. Reach day 7 and you earn a freeze, which covers one day you miss.",
    who: "Free",
  },
  {
    id: "report-card",
    name: "Report card",
    text: "Each subject's average over your last 10 papers, a WAEC-style grade, and whether you are going up or down. It shows what you scored in practice, never a prediction of your JAMB score.",
    who: "Free",
  },
  {
    id: "words",
    name: "Word of the Day",
    text: "A word, an idiom and a phrasal verb from real UTME English papers. The same three for everyone, new at midnight.",
    who: "Free",
    whoNote: "No account needed. Premium saves them to your word book.",
    href: "/word-of-the-day",
    linkText: "See today's words",
  },
  {
    id: "study-mode",
    name: "Study Mode",
    text: "Practise topic by topic. Pick a subject, pick a topic and answer only its past questions, with no clock and the reason after every answer. You never have to read a note first.",
    who: "Premium",
    whoNote: "Free accounts can try a short set.",
    href: "/features/study-mode",
    linkText: "Try a topic now",
  },
  {
    id: "network",
    name: "Works through bad network",
    text: "If your network goes off during a paper, keep going. Your answers stay saved on your phone, and you send the paper when you are back online.",
    who: "Free",
  },
];

export function feature(id: string): Feature {
  const found = FEATURES.find((item) => item.id === id);
  if (!found) throw new Error(`No feature called ${id}`);
  return found;
}
