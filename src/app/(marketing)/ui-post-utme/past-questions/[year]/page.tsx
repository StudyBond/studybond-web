import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, BookOpen } from "lucide-react";
import { notFound } from "next/navigation";
import { getPublicAppUrl } from "@/lib/env/server";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo/json-ld";
import { UI_NEWEST_LIVE_YEAR, UI_PAST_QUESTION_YEARS, UI_YEARS_COMING_SOON } from "@/lib/seo/public-pages";

/* ── Valid years ── */
const validYears = UI_PAST_QUESTION_YEARS;
type ValidYear = (typeof validYears)[number];

/* ── Year-specific content ── */
function getYearContent(year: number) {
  const comingSoon = UI_YEARS_COMING_SOON.includes(year);

  if (year === 2026) {
    return {
      comingSoon,
      intro: comingSoon
        ? "The University of Ibadan's 2026 Post-UTME, for the 2026/2027 session, was written as a computer-based test from 27 to 29 July 2026, and the results came out at the end of July. We're adding the 2026 questions to StudyBond soon. Until then, practise with real questions from UI's earlier screening exams, on the same 100-question, 90-minute clock."
        : "Practise the real questions from the University of Ibadan's 2026 Post-UTME, written as a computer-based test from 27 to 29 July 2026. Sit them on the same 100-question, 90-minute clock, with every answer explained.",
      faq: [
        {
          question: "When was the UI Post-UTME 2026?",
          answer: "The CBT screening ran from Monday 27 to Wednesday 29 July 2026, for admission into the 2026/2027 session. Registration ran from 22 June to 19 July 2026 on admissions.ui.edu.ng, and results came out at the end of July.",
        },
        {
          question: "Are the UI Post-UTME 2026 questions on StudyBond?",
          answer: comingSoon
            ? "Not yet. We're adding them soon, and this page will say so when they're in. Until then, you can practise UI's earlier screening exams."
            : "Yes. The 2026 questions are on StudyBond, in the same timed format as the real screening, with every answer explained. Your first full paper is free.",
        },
        {
          question: "When is the next UI Post-UTME?",
          answer: "UI hasn't announced its 2027/2028 screening yet. It comes some months after the UTME, and JAMB has set the 2027 UTME for 15 to 25 March 2027. Watch admissions.ui.edu.ng for the form. As of December 2026.",
        },
      ],
    };
  }

  return {
    comingSoon,
    intro: `Practise with real UI Post-UTME ${year} past questions on StudyBond. These are questions from the ${year} University of Ibadan screening exam, in a timed CBT, with every answer explained. Use them to learn the exam pattern, see which topics come up, and measure yourself against the real difficulty of that year's exam.`,
    faq: [
      {
        question: `Where can I find UI Post-UTME ${year} past questions?`,
        answer: `StudyBond has real UI Post-UTME ${year} past questions in a timed CBT, with every answer explained and your score broken down by subject. Your first full paper is free.`,
      },
      {
        question: `How many questions were in the UI Post-UTME ${year}?`,
        answer: `The UI Post-UTME ${year} had 100 multiple-choice questions across 4 subjects, to be answered in 90 minutes. StudyBond uses the same format.`,
      },
      {
        question: `What was the UI Post-UTME ${year} cut-off mark?`,
        answer: `Cut-off marks vary by course. Competitive courses like Medicine and Law need higher aggregate scores. See our cut-off marks guide for each department.`,
      },
    ],
  };
}

/* ── Static Params ── */
export function generateStaticParams() {
  return validYears.map((year) => ({ year: String(year) }));
}

/* ── Metadata ── */
type YearPageProps = { params: Promise<{ year: string }> };

export async function generateMetadata({ params }: YearPageProps): Promise<Metadata> {
  const { year: yearStr } = await params;
  const year = parseInt(yearStr, 10);
  if (!validYears.includes(year as ValidYear)) return {};

  const appUrl = getPublicAppUrl();
  const title = `UI Post-UTME ${year} Past Questions`;
  const description = `Practice with real University of Ibadan Post-UTME ${year} past questions on StudyBond. Free timed CBT simulation with 100 questions in 90 minutes. English, Chemistry, Physics, Biology.`;
  const ogUrl = `${appUrl}/api/og?title=${encodeURIComponent(title)}&desc=${encodeURIComponent(description)}`;

  return {
    title,
    description,
    alternates: { canonical: `${appUrl}/ui-post-utme/past-questions/${year}` },
    keywords: [
      `UI post utme ${year}`,
      `UI post utme ${year} past questions`,
      `university of ibadan post utme ${year}`,
      `UI past questions ${year}`,
      ...(year === 2026 ? [
        "ui 2026 post utme date",
        "ui post utme 2026 date",
        "ui post utme exam date 2026",
        "is ui post utme form out 2026",
        "ui post utme 2026 registration date",
        "ui post utme registration deadline 2026",
        "ui post utme registration portal 2026",
        "university of ibadan post utme 2026/2027 form",
        "ui post utme form 2026",
      ] : []),
    ],
    openGraph: {
      title: `${title} — StudyBond`,
      description: `Real UI Post-UTME ${year} past questions in CBT format. Practice free on StudyBond.`,
      url: `${appUrl}/ui-post-utme/past-questions/${year}`,
      images: [{ url: ogUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — StudyBond`,
      description: `Real UI Post-UTME ${year} past questions in CBT format. Practice free on StudyBond.`,
      images: [ogUrl],
    },
  };
}

/* ── Page ── */
export default async function YearPage({ params }: YearPageProps) {
  const { year: yearStr } = await params;
  const year = parseInt(yearStr, 10);
  if (!validYears.includes(year as ValidYear)) notFound();

  const appUrl = getPublicAppUrl();
  const content = getYearContent(year);
  const adjacentYears = validYears.filter((y) => y !== year);

  return (
    <article>
      {/* Structured Data */}
      <JsonLdScript
        data={breadcrumbJsonLd([
          { name: "Home", url: appUrl },
          { name: "UI Post-UTME", url: `${appUrl}/ui-post-utme` },
          { name: `${year} Past Questions`, url: `${appUrl}/ui-post-utme/past-questions/${year}` },
        ])}
      />
      <JsonLdScript data={faqJsonLd(content.faq)} />

      {/* Hero */}
      <header className="mb-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#e09040]/20 bg-[#e09040]/5 px-3 py-1 text-xs font-medium text-[#e09040] mb-4">
          <Calendar className="h-3.5 w-3.5" /> {year} Exam
        </div>

        {/* Banner for old years pointing to current */}
        {year !== UI_NEWEST_LIVE_YEAR && (
          <div className="mb-4 rounded-lg border border-[#e09040]/15 bg-[#e09040]/5 px-4 py-3 text-sm text-white/60">
            {content.comingSoon ? "The newest year you can practise now →" : "Looking for the latest? →"}{" "}
            <Link href={`/ui-post-utme/past-questions/${UI_NEWEST_LIVE_YEAR}`} className="font-medium text-[#e09040] hover:underline">
              UI Post-UTME {UI_NEWEST_LIVE_YEAR} Past Questions
            </Link>
          </div>
        )}

        <h1 className="text-3xl md:text-4xl font-bold tracking-tight leading-tight mb-4">
          UI Post-UTME {year} Past Questions
        </h1>
        <p className="text-sm md:text-base text-white/50 leading-relaxed max-w-3xl">
          {content.intro}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-xl bg-[#e09040] px-6 py-3 text-sm font-semibold text-[#09090b] hover:bg-[#e09040]/90 transition-colors"
          >
            {content.comingSoon ? "Practise UI past questions free" : `Practise ${year} questions free`} <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/ui-post-utme"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-medium text-white/70 hover:bg-white/10 transition-colors"
          >
            ← All past questions
          </Link>
        </div>
      </header>

      {/* How the 2026 screening ran */}
      {year === 2026 && (
        <section className="mb-10 rounded-2xl border border-[#e09040]/30 bg-[#e09040]/5 p-6">
          <h2 className="text-lg font-bold text-white/95 mb-4">How the UI Post-UTME 2026 ran</h2>
          <div className="space-y-3">
            {[
              ["Registration", "22 June to 19 July 2026"],
              ["CBT screening", "Monday 27 to Wednesday 29 July 2026"],
              ["Results", "End of July 2026, on the admissions portal"],
              ["Questions on StudyBond", content.comingSoon ? "Coming soon" : "Live now"],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-b border-white/5 pb-2 text-sm last:border-b-0">
                <span className="text-white/40">{label}</span>
                <span className="text-right font-semibold text-white/80">{value}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* What to Expect */}
      <section className="mb-10">
        <h2 className="text-xl font-bold tracking-tight mb-4">
          UI Post-UTME {year} Exam Format
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Questions", value: "100" },
            { label: "Duration", value: "90 min" },
            { label: "Format", value: "CBT" },
            { label: "Subjects", value: "4" },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-white/6 bg-white/2 p-4 text-center">
              <span className="block font-mono text-xl font-bold text-[#e09040]">{item.value}</span>
              <span className="text-xs text-white/30">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Subjects */}
      <section className="mb-10">
        <h2 className="text-xl font-bold tracking-tight mb-4">
          Subjects in the {year} UI Post-UTME
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { name: "English Language", slug: "english", note: "Compulsory for all candidates" },
            { name: "Chemistry", slug: "chemistry", note: "Required for science courses" },
            { name: "Physics", slug: "physics", note: "Required for engineering & sciences" },
            { name: "Biology", slug: "biology", note: "Required for medical & life sciences" },
          ].map((subj) => (
            <Link
              key={subj.slug}
              href={`/ui-post-utme/${subj.slug}`}
              className="group rounded-xl border border-white/6 bg-white/2 p-4 hover:border-[#e09040]/20 transition-colors"
            >
              <div className="flex items-center gap-2 mb-1">
                <BookOpen className="h-4 w-4 text-[#e09040]/60" />
                <span className="text-sm font-semibold text-white/80 group-hover:text-[#e09040] transition-colors">{subj.name}</span>
              </div>
              <p className="text-xs text-white/35">{subj.note}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Preparation Tips for This Year (once its questions are live) */}
      {!content.comingSoon && (
      <section className="mb-10">
        <h2 className="text-xl font-bold tracking-tight mb-4">
          How to Prepare with {year} Past Questions
        </h2>
        <div className="space-y-3 text-sm text-white/50 leading-relaxed">
          <p>
            Practicing with <strong className="text-white/70">UI Post-UTME {year} past questions</strong> helps you understand the exact difficulty level, question patterns, and topic distribution of that year&apos;s exam. Here&apos;s how to use them effectively:
          </p>
          <ol className="list-decimal list-inside space-y-2 pl-2">
            <li><strong className="text-white/70">Take a full timed exam first</strong> — Don&apos;t cherry-pick questions. Simulate real conditions with 100 questions in 90 minutes.</li>
            <li><strong className="text-white/70">Review your score by subject</strong> — StudyBond breaks down your performance so you know exactly where to focus.</li>
            <li><strong className="text-white/70">Retake to improve</strong> — Your first attempt sets a baseline. Aim to improve by 10-15% on retakes.</li>
            <li><strong className="text-white/70">Practice across multiple years</strong> — Don&apos;t rely on a single year. Each year has different emphasis areas.</li>
            <li><strong className="text-white/70">Focus on weak subjects</strong> — Use subject-specific practice (premium) to drill into your problem areas.</li>
          </ol>
        </div>
      </section>
      )}

      {/* Other Years */}
      <section className="mb-10">
        <h2 className="text-xl font-bold tracking-tight mb-4">
          Other Years
        </h2>
        <div className="flex flex-wrap gap-2">
          {adjacentYears.map((y) => (
            <Link
              key={y}
              href={`/ui-post-utme/past-questions/${y}`}
              className="rounded-lg border border-white/8 bg-white/3 px-4 py-2 text-sm font-medium text-white/60 hover:border-[#e09040]/20 hover:text-[#e09040] transition-colors"
            >
              {y}
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mb-10">
        <h2 className="text-xl font-bold tracking-tight mb-4">
          UI Post-UTME {year} FAQ
        </h2>
        <div className="divide-y divide-white/6">
          {content.faq.map((item) => (
            <details key={item.question} className="group">
              <summary className="flex cursor-pointer items-center justify-between py-4 text-sm font-medium text-white/80 select-none list-none [&::-webkit-details-marker]:hidden">
                {item.question}
                <ArrowRight className="h-4 w-4 shrink-0 text-white/20 transition-transform duration-200 group-open:rotate-90" />
              </summary>
              <div className="pb-4 text-sm leading-relaxed text-white/50">{item.answer}</div>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="rounded-2xl border border-[#e09040]/20 bg-gradient-to-br from-[#e09040]/8 to-transparent p-8 text-center">
        <h2 className="text-xl font-bold tracking-tight mb-2">
          {content.comingSoon ? "Practise for the UI Post-UTME" : `Practise UI Post-UTME ${year} questions`}
        </h2>
        <p className="text-sm text-white/40 mb-5">
          Free first exam. Real past questions. Timed CBT. Instant scoring.
        </p>
        <Link
          href="/signup"
          className="inline-flex items-center gap-2 rounded-xl bg-[#e09040] px-6 py-3 text-sm font-semibold text-[#09090b] hover:bg-[#e09040]/90 transition-colors"
        >
          Create free account <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </article>
  );
}
