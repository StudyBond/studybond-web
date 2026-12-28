import type { MetadataRoute } from "next";

import { fetchWordSitemap } from "@/features/words/server";
import { articlesForExam, blogArticles } from "@/lib/seo/blog-content";
import { EXAM_HUBS, GUIDE_EXAM_ORDER } from "@/lib/seo/exams";
import { JAMB_SUBJECTS } from "@/lib/seo/jamb-content";
import { NOVEL } from "@/lib/seo/novel-content";
import { PAGE_UPDATED, UI_PAST_QUESTION_YEARS, UI_SUBJECT_PAGES } from "@/lib/seo/public-pages";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://studybond.app";

/* Built on each request, so a new day's words are listed that same day. */
export const dynamic = "force-dynamic";

/** The date of the newest guide in a list. */
function newestGuide(articles: { dateModified: string }[]): Date {
  return new Date(Math.max(...articles.map((article) => Date.parse(article.dateModified))));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: appUrl, lastModified: new Date(PAGE_UPDATED.home), changeFrequency: "weekly", priority: 1 },
    // The two exam pillar pages
    { url: `${appUrl}/jamb`, lastModified: new Date(PAGE_UPDATED.jamb), changeFrequency: "weekly", priority: 0.95 },
    { url: `${appUrl}/ui-post-utme`, lastModified: new Date(PAGE_UPDATED.uiPostUtme), changeFrequency: "weekly", priority: 0.95 },
    { url: `${appUrl}/blog`, lastModified: newestGuide(Object.values(blogArticles)), changeFrequency: "weekly", priority: 0.9 },
  ];

  const jambSubjectPages: MetadataRoute.Sitemap = JAMB_SUBJECTS.map((subject) => ({
    url: `${appUrl}/jamb/${subject.slug}`,
    lastModified: new Date(subject.updated),
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  // The JAMB set novel's study guide
  const novelPage: MetadataRoute.Sitemap = [
    { url: `${appUrl}/jamb/${NOVEL.slug}`, lastModified: new Date(NOVEL.dateModified), changeFrequency: "monthly", priority: 0.9 },
  ];

  const uiSubjectPages: MetadataRoute.Sitemap = UI_SUBJECT_PAGES.map((subject) => ({
    url: `${appUrl}/ui-post-utme/${subject}`,
    lastModified: new Date(PAGE_UPDATED.uiSubjects),
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  const uiYearPages: MetadataRoute.Sitemap = UI_PAST_QUESTION_YEARS.map((year) => ({
    url: `${appUrl}/ui-post-utme/past-questions/${year}`,
    lastModified: new Date(PAGE_UPDATED.uiPastQuestions),
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  // Each exam's guide list, once that exam has a guide.
  const guideHubs: MetadataRoute.Sitemap = GUIDE_EXAM_ORDER.filter((exam) => articlesForExam(exam).length > 0).map(
    (exam) => ({
      url: `${appUrl}${EXAM_HUBS[exam].guides}`,
      lastModified: newestGuide(articlesForExam(exam)),
      changeFrequency: "weekly" as const,
      priority: 0.85,
    }),
  );

  const guidePages: MetadataRoute.Sitemap = Object.values(blogArticles).map((article) => ({
    url: `${appUrl}/blog/${article.slug}`,
    lastModified: new Date(article.dateModified),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  // Word of the day: the page, and one page per card that has had its day.
  // Nothing is listed until the first card is shown.
  const words = await fetchWordSitemap();
  const wordPages: MetadataRoute.Sitemap = words && words.cards.length
    ? [
        { url: `${appUrl}/word-of-the-day`, lastModified: new Date(`${words.cards[0].lastShown}T00:00:00+01:00`), changeFrequency: "daily" as const, priority: 0.8 },
        ...words.cards.map((card) => ({
          url: `${appUrl}/word-of-the-day/${card.slug}`,
          lastModified: new Date(`${card.lastShown}T00:00:00+01:00`),
          changeFrequency: "monthly" as const,
          priority: 0.6,
        })),
      ]
    : [];

  return [
    ...staticPages,
    ...jambSubjectPages,
    ...novelPage,
    ...uiSubjectPages,
    ...uiYearPages,
    ...guideHubs,
    ...guidePages,
    ...wordPages,
  ];
}
