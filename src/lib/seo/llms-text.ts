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
import { NOVEL, NOVEL_CHAPTERS } from "@/lib/seo/novel-content";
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
    "> StudyBond is a Nigerian exam practice website. It has real past questions in timed CBT practice for the JAMB UTME and the University of Ibadan (UI) Post-UTME, with every answer explained step by step. Each exam is kept on its own: JAMB practice holds only real UTME questions, and UI practice holds only questions from UI's own screening exams. It is free to start, works in the browser on any phone or laptop, and an Android app is coming.",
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
    "## Free and premium",
    "- Free, for any exam: one full paper with up to 3 tries, the daily challenge every day, taster duels (one subject, 15 questions), the daily streak and freezes, the weekly league and Word of the Day. No card needed.",
    `- Premium is paid for one exam at a time: JAMB premium covers only JAMB (${jamb}), UI premium covers only the UI Post-UTME (${ui}).`,
    "- Premium gives full papers up to 5 a day, or single subjects up to 20 a day, Study Mode and study notes, full-paper duels, and saved questions and words.",
    ...(withGroup.length > 0
      ? [`- ${withGroup.join(" and ")} premium ${withGroup.length > 1 ? "each come" : "comes"} with a private WhatsApp group for that exam's premium students.`]
      : []),
    "",
    "## Features",
    "- Every answer explained, step by step, like a tutor sitting next to you.",
    "- Duels: a live practice race between two students with the same real questions and the same clock. Each can see which question the other is on, and whoever gets more marks wins (speed alone doesn't). Challenge a friend with a link or code on WhatsApp, get matched with another student writing the same exam, or race a \"ghost\": a real student's earlier run replayed answer by answer.",
    "- Weekly league, one per exam: papers, the daily challenge and duels earn Study Points (SP). A new week starts on Sunday night at midnight, and the week's Top 10 stay on show all of the next week.",
    "- Report card: each subject's average over the student's last 10 papers, a WAEC-style grade and which way it is heading. It shows what the student actually scored, never a made-up prediction.",
    "- Daily challenge: one question from each of the student's subjects, three minutes, free for everyone, worth up to 40 league points.",
    "- Daily streak: study on any day to grow it; reaching day 7 earns a freeze that covers one missed day.",
    "- Word of the Day: a word, an idiom and a phrasal verb from real UTME English papers, the same three for everyone, new at midnight (Nigerian time).",
    "- Network drops during a paper: answers stay saved on the phone and the paper can be sent once back online.",
    "",
    "## Main pages",
    `- [Home](${url("/")}): what StudyBond is, both exams, duels, the league, pricing and FAQ`,
    `- [Word of the Day](${url("/word-of-the-day")}): today's word, idiom and phrasal verb from real JAMB English papers`,
    `- [Wounds to Wings](${url(`/jamb/${NOVEL.slug}`)}): a chapter-by-chapter guide to the JAMB novel for the ${NOVEL.exam}`,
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
    `## The JAMB novel for the ${NOVEL.exam}`,
    `- [${NOVEL.title} by ${NOVEL.author}: summary, characters and themes](${url(`/jamb/${NOVEL.slug}`)}): StudyBond's free study guide to the prescribed reading text for ${NOVEL.exam} Use of English. Full title: ${NOVEL.title}: ${NOVEL.subtitle}. Published by ${NOVEL.publisher}.`,
    "- The story: Ade, an orphan who dreams of becoming an eye doctor, is mistreated by his uncle's family, thrown out over drugs found in his bag, refuses his friend Jerry's offer to join a gang of robbers, and helps clear Mrs Bunmi of murder with a chance recording. She adopts him, he becomes an ophthalmologist, and he ends by restoring the sight of the aunt who sent him away.",
    `- ${NOVEL.chapterCount} chapters: ${NOVEL_CHAPTERS.map((chapter) => chapter.title).join(", ")}.`,
    "- Told by Ade in the first person and set in present-day Nigeria (no city is named). Main theme: triumph over adversity. Others: discipline and hard work, the get-rich-quick spirit, family beyond blood, forgiveness, speaking up against wrong, respect for culture, purpose, and love and marriage.",
    "- In the UTME, usually about 10 of the 60 Use of English questions come from the novel.",
    "- StudyBond's JAMB English papers include practice questions StudyBond wrote on the book, marked as StudyBond's own, each with the answer explained.",
    "",
    `## ${JAMB_CALENDAR.cycle} dates (as of ${JAMB_CALENDAR.asOf})`,
    ...JAMB_CALENDAR.dates.map((row) => `- ${row.label}: ${row.value}`),
    `- ${JAMB_CALENDAR.datesNote}`,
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
