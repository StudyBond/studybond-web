/**
 * StudyBond — Centralized JSON-LD Structured Data Generators
 *
 * Every public page must use these generators to produce consistent,
 * validated schema.org markup. Render via <JsonLdScript />.
 */

import { YOUTUBE_CHANNEL } from "./video-lessons";

// ─── EducationalOrganization (root layout) ───────────────────────────

export function organizationJsonLd(appUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "StudyBond",
    url: appUrl,
    logo: `${appUrl}/icon-512.png`,
    description:
      "StudyBond is a Nigerian exam practice platform: real JAMB UTME and University of Ibadan Post-UTME past questions in timed CBT practice, each exam kept on its own, with every answer explained, practice topic by topic, smart notes built from the past questions, video lessons, live duels between students and a weekly league.",
    foundingDate: "2025",
    areaServed: {
      "@type": "Country",
      name: "Nigeria",
    },
    sameAs: [YOUTUBE_CHANNEL],
  };
}

// ─── WebSite (root layout) ───────────────────────────────────────────

export function websiteJsonLd(appUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "StudyBond",
    url: appUrl,
    description:
      "Real JAMB UTME and UI Post-UTME past questions in timed CBT practice, each exam kept on its own, free to start.",
  };
}

// ─── Course (pillar + subject pages) ─────────────────────────────────

export function courseJsonLd(params: {
  appUrl: string;
  name: string;
  description: string;
  url: string;
  subject?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: params.name,
    description: params.description,
    url: params.url,
    provider: {
      "@type": "EducationalOrganization",
      name: "StudyBond",
      url: params.appUrl,
    },
    educationalLevel: "University Entrance",
    inLanguage: "en",
    ...(params.subject && { about: params.subject }),
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "NGN",
      availability: "https://schema.org/InStock",
      description: "Free first exam — no credit card required",
    },
  };
}

// ─── FAQPage ─────────────────────────────────────────────────────────

export function faqJsonLd(items: ReadonlyArray<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => {
      let htmlAnswer = item.answer;

      // 1. Convert bold (**text** -> <strong>text</strong>)
      htmlAnswer = htmlAnswer.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

      // 2. Convert markdown links [text](url) to HTML absolute anchors <a href="...">text</a>
      htmlAnswer = htmlAnswer.replace(/\[(.+?)\]\((.+?)\)/g, (match, text, url) => {
        const fullUrl = url.startsWith("/") ? `https://studybond.app${url}` : url;
        return `<a href="${fullUrl}">${text}</a>`;
      });

      // 3. Convert italics (*text* -> <em>text</em>)
      htmlAnswer = htmlAnswer.replace(/\*(.+?)\*/g, "<em>$1</em>");

      // 4. Convert newlines to HTML break lines
      htmlAnswer = htmlAnswer.replace(/\n/g, "<br />");

      return {
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: htmlAnswer,
        },
      };
    }),
  };
}

// ─── BreadcrumbList ──────────────────────────────────────────────────

export function breadcrumbJsonLd(
  items: { name: string; url: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

// ─── Article / BlogPosting ───────────────────────────────────────────

export function articleJsonLd(params: {
  title: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified: string;
  appUrl: string;
  imageUrl?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: params.title,
    description: params.description,
    url: params.url,
    datePublished: params.datePublished,
    dateModified: params.dateModified,
    image: params.imageUrl || `${params.appUrl}/studybond-lockup.png`,
    author: {
      "@type": "Organization",
      name: "StudyBond",
      url: params.appUrl,
    },
    publisher: {
      "@type": "Organization",
      name: "StudyBond",
      logo: {
        "@type": "ImageObject",
        url: `${params.appUrl}/icon-512.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": params.url,
    },
  };
}

// ─── Quiz / Practice Problems ────────────────────────────────────────

export function quizJsonLd(params: {
  name: string;
  description: string;
  url: string;
  /** What the questions are about. Defaults to the UI Post-UTME, which this was first written for. */
  about?: string;
  questions: ReadonlyArray<{
    q?: string; // support both q and question keys
    question?: string;
    options: ReadonlyArray<string>;
    correctAnswer: string;
    explanation: string;
  }>;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Quiz",
    name: params.name,
    description: params.description,
    url: params.url,
    about: {
      "@type": "Thing",
      name: params.about ?? "University of Ibadan Post-UTME Past Questions",
    },
    hasPart: params.questions.map((quest) => {
      const questionText = quest.q || quest.question || "";
      const correctOptionLetter = quest.correctAnswer.charAt(0);
      return {
        "@type": "Question",
        name: questionText,
        suggestedAnswer: quest.options.map((opt) => {
          const isCorrect = opt.trim().startsWith(correctOptionLetter);
          return {
            "@type": "Answer",
            text: opt,
            value: isCorrect ? 1 : 0,
            ...(isCorrect && {
              correct: true,
            }),
            comment: {
              "@type": "Comment",
              text: quest.explanation,
            },
          };
        }),
      };
    }),
  };
}


// ─── VideoObject (a video's own page) ────────────────────────────────

export function videoJsonLd(params: {
  appUrl: string;
  url: string;
  name: string;
  description: string;
  thumbnailUrl: string;
  embedUrl: string;
  uploadDate: string;
  seconds: number;
  transcript?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: params.name,
    description: params.description,
    thumbnailUrl: [params.thumbnailUrl],
    uploadDate: params.uploadDate,
    duration: `PT${Math.floor(params.seconds / 60)}M${params.seconds % 60}S`,
    embedUrl: params.embedUrl,
    url: params.url,
    mainEntityOfPage: params.url,
    inLanguage: "en-NG",
    isAccessibleForFree: true,
    ...(params.transcript && { transcript: params.transcript }),
    publisher: { "@type": "Organization", name: "StudyBond", url: params.appUrl, logo: `${params.appUrl}/icon-512.png` },
  };
}

/** Something on the site that teaches: Study Mode, smart notes. */
export function learningResourceJsonLd(params: {
  appUrl: string;
  url: string;
  name: string;
  description: string;
  type: string;
  teaches: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: params.name,
    description: params.description,
    url: params.url,
    learningResourceType: params.type,
    teaches: params.teaches,
    inLanguage: "en-NG",
    educationalLevel: "Secondary school leavers preparing for the JAMB UTME",
    audience: { "@type": "EducationalAudience", educationalRole: "student" },
    provider: { "@type": "EducationalOrganization", name: "StudyBond", url: params.appUrl },
  };
}
