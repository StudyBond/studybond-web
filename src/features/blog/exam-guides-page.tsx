import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen } from "lucide-react";

import { JsonLdScript } from "@/components/seo/json-ld-script";
import { GuideCards } from "@/features/blog/guide-cards";
import { getPublicAppUrl } from "@/lib/env/server";
import { articlesForExam } from "@/lib/seo/blog-content";
import { EXAM_HUBS, type GuideExam } from "@/lib/seo/exams";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";

/* /blog/jamb and /blog/ui-post-utme: one exam's guides and nothing else.
   An exam with no guides yet has no page (404) until its first guide. */

export function examGuidesMetadata(exam: GuideExam): Metadata {
  const hub = EXAM_HUBS[exam];
  const appUrl = getPublicAppUrl();
  const title = `${hub.name} guides`;
  const description = `StudyBond's ${hub.name} guides: the exam, its format, cut-off marks, registration and how to prepare.`;
  return {
    title,
    description,
    alternates: { canonical: `${appUrl}${hub.guides}` },
    openGraph: { title, description, url: `${appUrl}${hub.guides}` },
    // Nothing to index until the exam has a guide.
    ...(articlesForExam(exam).length === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

export function ExamGuidesPage({ exam }: { exam: GuideExam }) {
  const hub = EXAM_HUBS[exam];
  const articles = articlesForExam(exam);
  if (articles.length === 0) notFound();
  const appUrl = getPublicAppUrl();

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      <JsonLdScript
        data={breadcrumbJsonLd([
          { name: "Home", url: appUrl },
          { name: "Guides", url: `${appUrl}/blog` },
          { name: `${hub.name} guides`, url: `${appUrl}${hub.guides}` },
        ])}
      />
      <div className="mx-auto max-w-6xl px-5 py-10 md:py-16">
        <Link href="/blog" className="mb-8 inline-flex items-center gap-2 text-sm text-white/40 transition-colors hover:text-[#e09040]">
          <ArrowLeft className="h-4 w-4" /> All guides
        </Link>
        <header className="mb-12 max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#e09040]/20 bg-[#e09040]/5 px-3 py-1 text-xs font-medium text-[#e09040]">
            <BookOpen className="h-3.5 w-3.5" /> {hub.name}
          </div>
          <h1 className="mb-4 text-3xl font-bold leading-tight tracking-tight md:text-5xl">{hub.name} guides</h1>
          <p className="text-sm leading-relaxed text-white/50 md:text-base">
            Everything we&apos;ve written for {hub.name} candidates. For past questions, subjects and exam dates, see the{" "}
            <Link href={hub.pillar as Route} className="text-[#e09040] hover:underline">
              {hub.name} page
            </Link>
            .
          </p>
        </header>
        <GuideCards articles={articles} />
      </div>
    </div>
  );
}
