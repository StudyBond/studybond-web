import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";
import { ArrowRight, BookOpen } from "lucide-react";

import { JsonLdScript } from "@/components/seo/json-ld-script";
import { GuideCards } from "@/features/blog/guide-cards";
import { getPublicAppUrl } from "@/lib/env/server";
import { articlesForExam } from "@/lib/seo/blog-content";
import { EXAM_HUBS, GUIDE_EXAM_ORDER } from "@/lib/seo/exams";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";

const DESCRIPTION =
  "StudyBond's guides, sorted by exam: JAMB UTME and the University of Ibadan Post-UTME. Exam formats, cut-off marks, registration and how to prepare.";

export async function generateMetadata(): Promise<Metadata> {
  const appUrl = getPublicAppUrl();
  return {
    title: "Guides: JAMB UTME and UI Post-UTME",
    description: DESCRIPTION,
    alternates: { canonical: `${appUrl}/blog` },
    openGraph: { title: "Guides: JAMB UTME and UI Post-UTME — StudyBond", description: DESCRIPTION, url: `${appUrl}/blog` },
  };
}

/* Guides sorted by exam, one section each, so a JAMB candidate never has to
   read past UI material to find theirs. An exam shows up once it has a guide. */
export default function BlogIndexPage() {
  const appUrl = getPublicAppUrl();
  const sections = GUIDE_EXAM_ORDER.map((exam) => ({ hub: EXAM_HUBS[exam], articles: articlesForExam(exam) })).filter(
    (section) => section.articles.length > 0,
  );

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      <JsonLdScript
        data={breadcrumbJsonLd([
          { name: "Home", url: appUrl },
          { name: "Guides", url: `${appUrl}/blog` },
        ])}
      />

      <div className="mx-auto max-w-6xl px-5 py-10 md:py-16">
        <header className="mx-auto mb-12 max-w-2xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#e09040]/20 bg-[#e09040]/5 px-3 py-1 text-xs font-medium text-[#e09040]">
            <BookOpen className="h-3.5 w-3.5" /> Guides
          </div>
          <h1 className="mb-4 text-3xl font-bold leading-tight tracking-tight md:text-5xl">
            StudyBond{" "}
            <span className="bg-gradient-to-r from-[#e09040] to-[#78420d] bg-clip-text text-transparent">Guides</span>
          </h1>
          <p className="text-sm leading-relaxed text-white/50 md:text-base">
            Guides for each exam, kept apart like everything else on StudyBond. Pick yours.
          </p>
          {sections.length > 1 ? (
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {sections.map(({ hub }) => (
                <a
                  key={hub.code}
                  href={`#${hub.code.toLowerCase()}`}
                  className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-white/70 transition-colors hover:border-[#e09040]/30 hover:text-[#e09040]"
                >
                  {hub.name}
                </a>
              ))}
            </div>
          ) : null}
        </header>

        <div className="space-y-16">
          {sections.map(({ hub, articles }) => (
            <section key={hub.code} id={hub.code.toLowerCase()} className="scroll-mt-24">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <h2 className="text-2xl font-bold tracking-tight">{hub.name} guides</h2>
                <div className="flex gap-4 text-sm">
                  <Link href={hub.guides as Route} className="text-[#e09040] hover:underline">
                    Only {hub.name} guides
                  </Link>
                  <Link href={hub.pillar as Route} className="text-white/50 hover:text-[#e09040]">
                    {hub.name} practice →
                  </Link>
                </div>
              </div>
              <GuideCards articles={articles} />
            </section>
          ))}
        </div>

        <section className="mx-auto mt-16 max-w-4xl rounded-2xl border border-[#e09040]/20 bg-gradient-to-br from-[#e09040]/8 to-transparent p-8 text-center md:p-12">
          <h2 className="mb-2 text-2xl font-bold tracking-tight">Practise with real past questions</h2>
          <p className="mx-auto mb-6 max-w-xl text-sm text-white/40">
            Reading helps. Sitting real past questions on a clock is what gets you ready. Your first full paper is free.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href={"/jamb" as Route}
              className="inline-flex items-center gap-2 rounded-xl bg-[#e09040] px-6 py-3 text-sm font-semibold text-[#09090b] transition-colors hover:bg-[#e09040]/90"
            >
              JAMB UTME <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/ui-post-utme"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-medium text-white/70 transition-colors hover:bg-white/10"
            >
              UI Post-UTME
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
