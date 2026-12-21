/* /llms.txt: a plain-text guide to StudyBond for AI tools (ChatGPT,
   Claude, Perplexity and the like). See https://llmstxt.org.

   Say here only what the site itself says. AI tools repeat this file back
   to students, so: no "#1" claims, no numbers we can't stand behind, and
   anything date-bound goes in LANDING_FAQ with its "As of". Prices come
   from the server (getPremiumPlans), the FAQ from the homepage's own list,
   and the page lists from the same lists as the sitemap. */

import { LANDING_FAQ, faqPlainText } from "@/features/landing/faq";
import { describePlan, planForBoard, type BoardPremiumPlan } from "@/lib/premium/plans";
import { articlesForExam } from "@/lib/seo/blog-content";
import { EXAM_HUBS, GUIDE_EXAM_ORDER } from "@/lib/seo/exams";
import { JAMB_CALENDAR, JAMB_SUBJECTS } from "@/lib/seo/jamb-content";
import { VIDEO_LESSONS } from "@/lib/seo/video-lessons";
import { UI_PAST_QUESTION_YEARS, UI_SUBJECT_PAGES } from "@/lib/seo/public-pages";

export type RecentWord = {
  slug: string;
  headword: string;
  kind: "Word" | "Idiom" | "Phrasal verb";
  meaning: string;
};

export type LlmsTextInput = {
  appUrl: string;
  plans: BoardPremiumPlan[];
  /** The last two weeks' cards, newest first. Empty if the backend was down. */
  recentWords: RecentWord[];
};

function titleCase(slug: string): string {
  return slug.charAt(0).toUpperCase() + slug.slice(1);
}

export function buildLlmsText({ appUrl, plans, recentWords }: LlmsTextInput): string {
  const url = (path: string) => `${appUrl}${path}`;
  const jamb = describePlan(planForBoard(plans, "JAMB"));
  const ui = describePlan(planForBoard(plans, "UI"));
  const withGroup = ["JAMB", "UI"].filter((code) => planForBoard(plans, code).hasGroup);

  const lines: string[] = [
    "# StudyBond",
    "",
    "> StudyBond is a Nigerian exam practice website. It has real past questions in timed CBT practice for the JAMB UTME and the University of Ibadan (UI) Post-UTME, with every answer explained step by step. Students can sit full timed papers, practise topic by topic, and learn a topic from smart notes built out of the past questions themselves. Each exam is kept on its own: JAMB practice holds only real UTME questions, and UI practice holds only questions from UI's own screening exams. It is free to start, works in the browser on any phone or laptop, and an Android app is coming.",
    "",
    "## The exams",
    "",
    "### JAMB UTME",
    "- The real format: 4 papers, 180 questions, 2 hours, one clock for all four papers, marked out of 400.",
    "- Use of English plus any three of Physics, Chemistry, Biology, Mathematics, Government, Economics, Principles of Accounts, Literature in English, Christian Religious Studies and Islamic Religious Studies. More subjects are being added.",
    "- Every question comes from a real past UTME paper. We check every answer ourselves and explain each one step by step.",
    `- JAMB premium: ${jamb}.`,
    "",
    "### UI Post-UTME (University of Ibadan)",
    "- The real format: 4 papers, 100 questions, 90 minutes, marked out of 100.",
    "- English plus your science subjects from Physics, Chemistry, Biology and Mathematics.",
    "- Questions come only from UI's own past screening exams, never from JAMB.",
    `- UI premium: ${ui}.`,
    "",
    "A student writing both exams switches between them like switching accounts. The daily streak carries over. Everything else (questions, timing, league, premium) stays with its own exam.",
    "",
    "## What makes StudyBond different",
    "- Exams are never mixed. A JAMB student sees only real UTME questions, and a UI student sees only UI screening questions.",
    "- Practice topic by topic, not only full papers: pick a subject, pick a topic, and answer only that topic's real past questions, with no clock.",
    "- Smart notes are made from the past questions, not from a textbook summary. Every fact in a note links to the real questions it answers, with their years.",
    "- Every topic has a level (New, Learning, Solid, Mastered), and only right answers move it up.",
    "- Every answer is checked by us and explained step by step, including why the tempting wrong option is wrong. Some questions also have a short video.",
    "- Duels: two students race live on the same past questions, on the same clock.",
    "- Honest results: the report card shows what a student scored in practice, never a predicted JAMB score.",
    "",
    "## Study Mode: practise topic by topic",
    `Page: ${url("/features/study-mode")}`,
    "- For a student who is weak in one topic, or has just covered it in class. Pick a subject, then a topic, such as gas laws, heredity, concord or probability.",
    "- Only real past questions on that topic, one at a time, with no clock. The right answer and the reason show straight after each one.",
    "- There are two ways into a topic: practise it, or read its smart note first. The note is never compulsory.",
    "- Works for JAMB and for the UI Post-UTME, each with its own exam's questions. Free accounts can try a short set. Practising as much as you want comes with premium.",
    "- JAMB topics, by subject:",
    ...JAMB_SUBJECTS.map((subject) => `  - ${subject.fullName}: ${subject.syllabus.flatMap((part) => part.topics).join("; ")}.`),
    "",
    "## Smart notes: how they are made",
    `Page: ${url("/features/smart-notes")}`,
    "A smart note teaches one JAMB topic in about 10 minutes. How each one is made:",
    "1. Read the papers. We go through the real UTME papers in the subject, back to 1978, and mark the topic each question tests and what it asks.",
    "2. Sort the questions. Questions from different years fall into a few kinds, and the note spends the most time on the kind that comes up most.",
    "3. Write only the facts that answer them. Each fact links to the past questions it answers.",
    "4. Take the common mistakes from the wrong options in the real papers, and explain each one.",
    "5. Keep some real questions back. The note ends with a check of past questions it never solved, so a good score means the student understood.",
    "What a student gets in a note: a start from zero, new words with their meanings and units, facts with worked examples, drawings, the common slips, and the check. It can be read as cards or as one long page, and it keeps the student's place. Some topics also have a video lesson.",
    "How a topic grows: New (not started), Learning (passed the note's check), Solid (keeps getting its questions right in practice), Mastered (still right when the questions come back days later).",
    "Smart notes cover JAMB topics in Physics, Chemistry, Biology and Use of English, with more topics added as they are finished. They come with JAMB premium. They don't replace a textbook.",
    "",
    "## Which part of StudyBond to use",
    "- Wants to know their score and speed: sit a full timed paper.",
    "- Keeps missing one kind of question: practise that topic in Study Mode.",
    "- Doesn't understand a topic: read its smart note, then practise it.",
    "- Finds reading hard: watch the video lessons.",
    "- Studies better with other people: duel a friend, or join the weekly league.",
    "",
    "## Free and premium",
    "- Free, for any exam: one full paper with up to 3 tries, the daily challenge every day, one taster duel a week (one subject, 15 questions), the daily streak and freezes, the weekly league and Word of the Day. No card needed.",
    `- Premium is paid for one exam at a time: JAMB premium covers only JAMB (${jamb}), UI premium covers only the UI Post-UTME (${ui}).`,
    "- Premium gives full papers up to 5 a day, or single subjects up to 20 a day, Study Mode (any topic), smart notes on JAMB, full-paper duels, and saved questions and words.",
    ...(withGroup.length > 0
      ? [`- ${withGroup.join(" and ")} premium ${withGroup.length > 1 ? "each come" : "comes"} with a private WhatsApp group for that exam's premium students.`]
      : []),
    "",
    "## Features",
    "- Every answer explained, step by step, like a tutor sitting next to you.",
    "- Duels: a live practice race between two students with the same real questions and the same clock. Each can see which question the other is on, and whoever gets more marks wins (speed alone doesn't). Challenge a friend with a link or code on WhatsApp, get matched with another student writing the same exam, or race a \"ghost\" built from real students' saved answers and times.",
    "- Video lessons: short free videos that each solve one real JAMB past question. Inside StudyBond, a question that has a video shows it under the written explanation.",
    "- Weekly league, one per exam: papers, the daily challenge and duels earn Study Points (SP). A new week starts every Sunday at 11:59 pm, and the week's Top 10 stay on show all of the next week.",
    "- Report card: each subject's average over the student's last 10 papers, a WAEC-style grade and which way it is heading. It shows what the student actually scored, never a made-up prediction.",
    "- Daily challenge: one question from each of the student's subjects, three minutes, free for everyone, worth up to 40 league points.",
    "- Daily streak: study on any day to grow it; reaching day 7 earns a freeze that covers one missed day.",
    "- Word of the Day: a word, an idiom and a phrasal verb from real UTME English papers, the same three for everyone, new at midnight (Nigerian time).",
    "- Network drops during a paper: answers stay saved on the phone and the paper can be sent once back online.",
    "",
    "## Main pages",
    `- [Home](${url("/")}): what StudyBond is, both exams, duels, the league, pricing and FAQ`,
    `- [Features](${url("/features")}): everything StudyBond does, and what is free`,
    `- [Study Mode](${url("/features/study-mode")}): practise JAMB past questions topic by topic, with every topic listed`,
    `- [Smart notes](${url("/features/smart-notes")}): notes built from real past questions, how they are made, and one to try`,
    `- [Duel](${url("/features/duel")}): how a live duel works, the free weekly duel, ghosts and scoring`,
    `- [Video lessons](${url("/videos")}): real JAMB questions explained on video, by subject`,
    `- [Word of the Day](${url("/word-of-the-day")}): today's word, idiom and phrasal verb from real JAMB English papers`,
    `- [JAMB UTME](${url("/jamb")}): how the UTME works, the ${JAMB_CALENDAR.cycle} dates, cut-off marks, subject combinations, and a real past question from every subject`,
    `- [UI Post-UTME](${url("/ui-post-utme")}): the University of Ibadan screening exam and how to practise for it`,
    `- [Guides](${url("/blog")}): articles, grouped by exam`,
    `- [Sign up free](${url("/signup")})`,
    "",
    "## JAMB UTME by subject",
    ...JAMB_SUBJECTS.map(
      (subject) => `- [JAMB ${subject.fullName}](${url(`/jamb/${subject.slug}`)}): ${subject.questions} questions. ${subject.short}`,
    ),
    "",
    `## ${JAMB_CALENDAR.cycle} dates (as of ${JAMB_CALENDAR.asOf})`,
    ...JAMB_CALENDAR.dates.map((row) => `- ${row.label}: ${row.value}`),
    `- ${JAMB_CALENDAR.datesNote}`,
    "",
    "## Video lessons",
    ...VIDEO_LESSONS.map((video) => `- [${video.heading}](${url(`/videos/${video.slug}`)}): ${video.source}. ${video.summary}`),
    "",
    "## UI Post-UTME by subject",
    ...UI_SUBJECT_PAGES.map((subject) => `- [UI Post-UTME ${titleCase(subject)}](${url(`/ui-post-utme/${subject}`)})`),
    "",
    "## UI Post-UTME by year",
    ...[...UI_PAST_QUESTION_YEARS]
      .reverse()
      .map((year) => `- [UI Post-UTME ${year}](${url(`/ui-post-utme/past-questions/${year}`)})`),
    "",
    ...GUIDE_EXAM_ORDER.flatMap((exam) => {
      const guides = articlesForExam(exam);
      return guides.length > 0
        ? [
            `## ${EXAM_HUBS[exam].name} guides`,
            ...guides.map((article) => `- [${article.title}](${url(`/blog/${article.slug}`)})`),
            "",
          ]
        : [];
    }),
  ];

  if (recentWords.length > 0) {
    lines.push(
      "## Recent Word of the Day cards",
      ...recentWords.map(
        (card) => `- [${card.headword}](${url(`/word-of-the-day/${card.slug}`)}) (${card.kind.toLowerCase()}): ${card.meaning}`,
      ),
      `- Every past card has its own page, all listed in the [sitemap](${url("/sitemap.xml")}).`,
      "",
    );
  }

  lines.push(
    "## Questions students ask",
    ...LANDING_FAQ.flatMap((item) => [`### ${item.question}`, faqPlainText(item), ""]),
    "## Contact",
    `- Website: ${url("/")}`,
    "- Email: studybondapp@gmail.com",
    "",
  );

  return lines.join("\n");
}
