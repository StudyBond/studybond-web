import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";
import { notFound } from "next/navigation";
import { BookOpen, CheckCircle2 } from "lucide-react";

import { JsonLdScript } from "@/components/seo/json-ld-script";
import {
  ClosingCta,
  FaqList,
  PrimaryLink,
  SampleQuestion,
  SecondaryLink,
  SectionTitle,
} from "@/features/exam-pages/parts";
import { getPublicAppUrl } from "@/lib/env/server";
import { JAMB_BROCHURE_NOTE, JAMB_SUBJECTS, jambSubject, quizQuestion } from "@/lib/seo/jamb-content";
import { breadcrumbJsonLd, courseJsonLd, faqJsonLd, quizJsonLd } from "@/lib/seo/json-ld";

type SubjectPageProps = { params: Promise<{ subject: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return JAMB_SUBJECTS.map((subject) => ({ subject: subject.slug }));
}

export async function generateMetadata({ params }: SubjectPageProps): Promise<Metadata> {
  const subject = jambSubject((await params).subject);
  if (!subject) return {};

  const appUrl = getPublicAppUrl();
  const title = `JAMB ${subject.fullName} Past Questions & Practice`;
  const description = `Practise real JAMB UTME ${subject.fullName} past questions in a timed CBT, every answer explained. The ${subject.questions}-question paper, its syllabus, a real question to try, and how to prepare. Free to start.`;
  const ogUrl = `${appUrl}/api/og?title=${encodeURIComponent(title)}&desc=${encodeURIComponent(`Real past UTME ${subject.fullName} questions, every answer explained.`)}`;
  const names = [subject.name, subject.fullName].map((name) => name.toLowerCase());

  return {
    title,
    description,
    alternates: { canonical: `${appUrl}/jamb/${subject.slug}` },
    keywords: [...new Set(names.flatMap((name) => [`jamb ${name} past questions`, `utme ${name} past questions`, `jamb ${name} syllabus`, `jamb ${name} questions and answers`]))],
    openGraph: {
      title: `${title} — StudyBond`,
      description,
      url: `${appUrl}/jamb/${subject.slug}`,
      images: [{ url: ogUrl, width: 1200, height: 630, alt: title }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — StudyBond`,
      description: `Real past UTME ${subject.fullName} questions, every answer explained.`,
      images: [ogUrl],
    },
  };
}

export default async function JambSubjectPage({ params }: SubjectPageProps) {
  const subject = jambSubject((await params).subject);
  if (!subject) notFound();

  const appUrl = getPublicAppUrl();
  const url = `${appUrl}/jamb/${subject.slug}`;
  const others = JAMB_SUBJECTS.filter((other) => other.slug !== subject.slug);

  const facts = [
    { value: String(subject.questions), label: "Questions" },
    { value: "100", label: "Marks" },
    { value: "2 hrs", label: "Shared clock, 4 subjects" },
    { value: subject.compulsory ? "Yes" : "By course", label: "Compulsory" },
  ];

  return (
    <article>
      <JsonLdScript
        data={courseJsonLd({
          appUrl,
          name: `JAMB ${subject.fullName} practice`,
          description: subject.intro,
          url,
          subject: subject.fullName,
        })}
      />
      <JsonLdScript data={faqJsonLd(subject.faq)} />
      <JsonLdScript
        data={breadcrumbJsonLd([
          { name: "Home", url: appUrl },
          { name: "JAMB UTME", url: `${appUrl}/jamb` },
          { name: subject.fullName, url },
        ])}
      />
      <JsonLdScript
        data={quizJsonLd({
          name: `JAMB ${subject.fullName} sample past question`,
          description: `A real past UTME ${subject.fullName} question with the answer and StudyBond's explanation.`,
          url,
          about: `JAMB UTME ${subject.fullName} past questions`,
          questions: [quizQuestion(subject.sample)],
        })}
      />

      {/* ── Hero ── */}
      <header className="mb-10">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#e09040]/20 bg-[#e09040]/5 px-3 py-1 text-xs font-medium text-[#e09040]">
          <BookOpen className="h-3.5 w-3.5" /> JAMB UTME · {subject.fullName}
        </div>
        <h1 className="mb-4 text-3xl font-bold leading-tight tracking-tight md:text-4xl">
          JAMB {subject.fullName} Past Questions
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-white/50 md:text-base">{subject.intro}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <PrimaryLink href="/signup?board=JAMB">Practise JAMB {subject.name} free</PrimaryLink>
          <SecondaryLink href="/jamb">← All JAMB subjects</SecondaryLink>
        </div>
      </header>

      <div className="mb-10 grid grid-cols-2 gap-3 md:grid-cols-4">
        {facts.map((fact) => (
          <div key={fact.label} className="rounded-xl border border-white/6 bg-white/2 p-4 text-center">
            <span className="block font-mono text-xl font-bold text-[#e09040]">{fact.value}</span>
            <span className="text-xs text-white/30">{fact.label}</span>
          </div>
        ))}
      </div>

      {/* ── Syllabus ── */}
      <section className="mb-10">
        <SectionTitle lead="Grouped the way JAMB's own syllabus groups it.">
          What the JAMB {subject.fullName} syllabus covers
        </SectionTitle>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {subject.syllabus.map((part) => (
            <div key={part.heading} className="rounded-xl border border-white/6 bg-white/2 p-5">
              <h3 className="mb-3 text-sm font-semibold text-white/80">{part.heading}</h3>
              <ul className="space-y-1.5">
                {part.topics.map((topic) => (
                  <li key={topic} className="flex items-start gap-2 text-sm text-white/55">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#e09040]/60" />
                    {topic}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ── English: how the 60 questions are shared ── */}
      {subject.breakdown ? (
        <section className="mb-10">
          <SectionTitle lead="The current pattern. Older papers were shared out a little differently.">
            How the {subject.questions} questions are shared out
          </SectionTitle>
          <div className="overflow-hidden rounded-xl border border-white/6">
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-white/6 text-white/60">
                {subject.breakdown.map((row) => (
                  <tr key={row.part}>
                    <td className="px-4 py-3">{row.part}</td>
                    <td className="px-4 py-3 text-right font-mono text-white/75">{row.questions}</td>
                  </tr>
                ))}
                <tr className="bg-white/2 font-semibold text-white/80">
                  <td className="px-4 py-3">Total</td>
                  <td className="px-4 py-3 text-right font-mono">{subject.questions}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* ── A real question ── */}
      <section className="mb-10">
        <SectionTitle lead="Try it, then open the answer to see how StudyBond explains it.">
          A real JAMB {subject.fullName} question
        </SectionTitle>
        <SampleQuestion {...subject.sample} />
      </section>

      {/* ── Tips ── */}
      <section className="mb-10">
        <SectionTitle>How to prepare for JAMB {subject.fullName}</SectionTitle>
        <ol className="space-y-3">
          {subject.tips.map((tip, i) => (
            <li key={tip} className="flex gap-3 rounded-xl border border-white/6 bg-white/2 p-4 text-sm leading-relaxed text-white/55">
              <span className="font-mono text-xs text-[#e09040]/60">{i + 1}.</span>
              {tip}
            </li>
          ))}
          <li className="flex gap-3 rounded-xl border border-white/6 bg-white/2 p-4 text-sm leading-relaxed text-white/55">
            <span className="font-mono text-xs text-[#e09040]/60">{subject.tips.length + 1}.</span>
            Practise with real past questions, and read the explanation of every one you get wrong. On StudyBond you can
            sit {subject.fullName} on its own clock, or inside a full four-subject paper like the real UTME.
          </li>
        </ol>
      </section>

      {/* ── Who writes it ── */}
      <section className="mb-10">
        <SectionTitle lead={JAMB_BROCHURE_NOTE}>Who writes JAMB {subject.fullName}?</SectionTitle>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {subject.courses.map((course) => (
            <li key={course} className="rounded-lg border border-white/6 bg-white/2 px-4 py-3 text-sm text-white/60">
              {course}
            </li>
          ))}
        </ul>
      </section>

      {/* ── FAQ ── */}
      <section className="mb-10">
        <SectionTitle>JAMB {subject.fullName}: questions students ask</SectionTitle>
        <FaqList items={subject.faq} />
      </section>

      {/* ── Other subjects ── */}
      <section className="mb-10">
        <SectionTitle>Other JAMB subjects</SectionTitle>
        <div className="flex flex-wrap gap-2">
          {others.map((other) => (
            <Link
              key={other.slug}
              href={`/jamb/${other.slug}` as Route}
              className="rounded-lg border border-white/8 bg-white/3 px-4 py-2 text-sm font-medium text-white/60 transition-colors hover:border-[#e09040]/20 hover:text-[#e09040]"
            >
              {other.fullName}
            </Link>
          ))}
        </div>
      </section>

      <ClosingCta
        title={`Practise JAMB ${subject.fullName} with real past questions`}
        text="Your first full JAMB paper is free, with up to 3 tries. Every answer explained."
        href="/signup?board=JAMB"
        cta="Start free"
      />
    </article>
  );
}
