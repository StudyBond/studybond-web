import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  Flame,
  Swords,
  Trophy,
  WifiOff,
} from "lucide-react";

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
import { getPremiumPlans } from "@/lib/premium/get-premium-plans";
import { describePlan, planForBoard } from "@/lib/premium/plans";
import { articlesForExam } from "@/lib/seo/blog-content";
import { EXAM_HUBS } from "@/lib/seo/exams";
import {
  JAMB_BROCHURE_NOTE,
  JAMB_CALENDAR,
  JAMB_COMBINATIONS,
  JAMB_FORMAT,
  JAMB_SUBJECTS,
  jambPillarFaq,
  quizQuestion,
} from "@/lib/seo/jamb-content";
import { breadcrumbJsonLd, courseJsonLd, faqJsonLd, quizJsonLd } from "@/lib/seo/json-ld";

/* The FAQ and pricing quote JAMB's admin-set premium price. Rebuilt when an
   admin saves a price, and at least hourly (see getPremiumPlans). */
export const revalidate = 3600;

const TITLE = "JAMB UTME Past Questions & CBT Practice";
const DESCRIPTION =
  "Practise real JAMB UTME past questions in a timed CBT: Use of English, Mathematics, Physics, Chemistry, Biology, Government, Economics and CRS. 180 questions, one 2-hour clock, every answer explained. 2027 UTME dates and cut-off marks. Free to start.";

export async function generateMetadata(): Promise<Metadata> {
  const appUrl = getPublicAppUrl();
  const ogUrl = `${appUrl}/api/og?title=${encodeURIComponent(TITLE)}&desc=${encodeURIComponent("Real past UTME questions in a timed CBT, every answer explained. Free to start.")}`;
  return {
    title: `${TITLE} (2027 UTME)`,
    description: DESCRIPTION,
    alternates: { canonical: `${appUrl}/jamb` },
    keywords: [
      "jamb past questions",
      "jamb utme past questions",
      "jamb cbt practice",
      "jamb 2027",
      "utme 2027",
      "jamb 2027 registration",
      "jamb cut off mark",
      "jamb subject combination",
      "jamb english past questions",
      "jamb physics past questions",
      "jamb chemistry past questions",
      "jamb biology past questions",
      "jamb mathematics past questions",
    ],
    openGraph: {
      title: `${TITLE} — StudyBond`,
      description: DESCRIPTION,
      url: `${appUrl}/jamb`,
      images: [{ url: ogUrl, width: 1200, height: 630, alt: TITLE }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${TITLE} — StudyBond`,
      description: "Real past UTME questions in a timed CBT, every answer explained. Free to start.",
      images: [ogUrl],
    },
  };
}

const FEATURES = [
  { icon: <CheckCircle2 className="h-5 w-5" />, title: "Real UTME questions only", text: "Every question comes from a real past UTME paper. Your JAMB practice never includes a Post-UTME question." },
  { icon: <BookOpen className="h-5 w-5" />, title: "Every answer explained", text: "Step by step, like a tutor beside you: why the right option is right, and why each trap is wrong." },
  { icon: <Clock className="h-5 w-5" />, title: "The real exam screen", text: "Four papers on one 2-hour clock, a tab for each subject, and a pace tick that shows if you're on time." },
  { icon: <Swords className="h-5 w-5" />, title: "Duels", text: "Race a friend or another JAMB candidate live: same questions, same clock. More marks wins, not more speed." },
  { icon: <Trophy className="h-5 w-5" />, title: "The JAMB League", text: "Papers, duels and the daily challenge earn points in a weekly league for JAMB candidates only." },
  { icon: <BarChart3 className="h-5 w-5" />, title: "A report card that tells the truth", text: "Each subject's average over your last 10 papers, a WAEC-style grade and its trend. Never a made-up prediction." },
  { icon: <Flame className="h-5 w-5" />, title: "A little every day", text: "A three-minute daily challenge, a streak with freezes, and a word, idiom and phrasal verb from real UTME English papers." },
  { icon: <WifiOff className="h-5 w-5" />, title: "Network off? Keep going", text: "Your answers stay saved on your phone during a paper. Send it when you're back online." },
];

const PLAN = [
  { when: "December to mid-January", what: "Register with JAMB and settle your four subjects with the brochure. Then go through each subject's syllabus once, so you know what is in it." },
  { when: "January", what: "Work topic by topic. After each topic, practise that subject's past questions and read the explanation of every one you got wrong." },
  { when: "February", what: "Sit full four-subject papers on the 2-hour clock, at least a few a week. If you registered for JAMB's mock (20 February), treat it as one more full paper." },
  { when: "March, up to your exam day", what: "Full timed papers, then your weakest topics. Stop learning new material in the last few days and revise what you already know." },
];

export default async function JambPage() {
  const appUrl = getPublicAppUrl();
  const plan = planForBoard(await getPremiumPlans(), "JAMB");
  const faq = jambPillarFaq(plan);
  const guides = articlesForExam("JAMB");

  return (
    <article>
      <JsonLdScript
        data={courseJsonLd({
          appUrl,
          name: TITLE,
          description:
            "Real JAMB UTME past questions in a timed CBT: Use of English plus three subjects, 180 questions on one 2-hour clock, every answer explained.",
          url: `${appUrl}/jamb`,
        })}
      />
      <JsonLdScript data={faqJsonLd(faq)} />
      <JsonLdScript
        data={breadcrumbJsonLd([
          { name: "Home", url: appUrl },
          { name: "JAMB UTME", url: `${appUrl}/jamb` },
        ])}
      />
      <JsonLdScript
        data={quizJsonLd({
          name: "JAMB UTME sample past questions",
          description: "One real past UTME question from each subject, with the answer and StudyBond's explanation.",
          url: `${appUrl}/jamb`,
          about: "JAMB UTME past questions",
          questions: JAMB_SUBJECTS.map((subject) => quizQuestion(subject.sample)),
        })}
      />

      {/* ── Hero ── */}
      <header className="mb-12">
        <h1 className="text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
          JAMB UTME Past Questions &{" "}
          <span className="bg-gradient-to-r from-[#e09040] to-[#78420d] bg-clip-text text-transparent">CBT Practice</span>
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/50 md:text-lg">
          Practise <strong className="text-white/70">real past UTME questions</strong> on a screen built like the real exam:
          Use of English plus your three subjects, <strong className="text-white/70">180 questions on one 2-hour clock</strong>.
          Every answer is explained step by step. Below you&apos;ll find how the UTME works, the 2027 dates, cut-off marks, how to
          choose your subjects, and a real question from every subject to try.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <PrimaryLink href="/signup?board=JAMB">Start your free JAMB paper</PrimaryLink>
          <SecondaryLink href="#sample-questions">Try a real question first</SecondaryLink>
        </div>
      </header>

      {/* ── Format at a glance ── */}
      <div className="mb-12 grid grid-cols-2 gap-4 md:grid-cols-4">
        {JAMB_FORMAT.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-white/6 bg-white/2 p-4 text-center">
            <span className="block font-mono text-2xl font-bold text-[#e09040]">{stat.value}</span>
            <span className="text-xs text-white/30">{stat.label}</span>
          </div>
        ))}
      </div>

      {/* ── 2027 dates ── */}
      <section className="mb-12 rounded-2xl border border-[#e09040]/30 bg-[#e09040]/5 p-6 md:p-8">
        <div className="mb-4 flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-[#e09040]" />
          <h2 className="text-xl font-bold tracking-tight text-white/95 md:text-2xl">
            {JAMB_CALENDAR.cycle}: registration and exam dates
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {JAMB_CALENDAR.dates.map((row) => (
            <div key={row.label} className="rounded-xl border border-white/5 bg-white/2 p-4">
              <span className="mb-1 block text-xs text-white/40">{row.label}</span>
              <span className="text-sm font-semibold text-white/80 md:text-base">{row.value}</span>
            </div>
          ))}
        </div>
        <p className="mt-5 text-xs leading-relaxed text-white/45">
          {JAMB_CALENDAR.datesNote} As of {JAMB_CALENDAR.asOf}.
        </p>
      </section>

      {/* ── What the UTME is ── */}
      <section className="mb-12">
        <SectionTitle>What is the JAMB UTME?</SectionTitle>
        <div className="space-y-4 text-sm leading-relaxed text-white/50 md:text-base">
          <p>
            The <strong className="text-white/70">Unified Tertiary Matriculation Examination (UTME)</strong> is the entrance
            exam the Joint Admissions and Matriculation Board (JAMB) runs once a year for admission into Nigerian
            universities, polytechnics and colleges. It is a computer-based test (CBT), written at a JAMB-accredited centre.
          </p>
          <p>
            You write <strong className="text-white/70">four subjects</strong>: Use of English, which everyone takes, and
            three subjects that match the course you want. Use of English has 60 questions and each other subject has 40,
            so the paper has 180 questions. All four share <strong className="text-white/70">one 2-hour clock</strong>, and
            you can move between subjects as you like.
          </p>
          <p>
            Each subject is marked out of 100, so your UTME score is out of <strong className="text-white/70">400</strong>.
            There is no negative marking: a wrong answer scores nothing but takes nothing away. After the UTME, most
            universities run their own screening, the Post-UTME, and combine the two scores (see the{" "}
            <Link href="/ui-post-utme" className="text-[#e09040] hover:underline">
              University of Ibadan Post-UTME
            </Link>
            , for example).
          </p>
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-white/6">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/3 text-xs uppercase tracking-wider text-white/40">
              <tr>
                <th className="px-4 py-3 font-semibold">Paper</th>
                <th className="px-4 py-3 font-semibold">Questions</th>
                <th className="px-4 py-3 font-semibold">Marks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6 text-white/60">
              <tr>
                <td className="px-4 py-3">Use of English (compulsory)</td>
                <td className="px-4 py-3">60</td>
                <td className="px-4 py-3">100</td>
              </tr>
              {["Second subject", "Third subject", "Fourth subject"].map((label) => (
                <tr key={label}>
                  <td className="px-4 py-3">{label}</td>
                  <td className="px-4 py-3">40</td>
                  <td className="px-4 py-3">100</td>
                </tr>
              ))}
              <tr className="bg-white/2 font-semibold text-white/80">
                <td className="px-4 py-3">Total, on one 2-hour clock</td>
                <td className="px-4 py-3">180</td>
                <td className="px-4 py-3">400</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Subjects ── */}
      <section className="mb-12">
        <SectionTitle
          id="subjects"
          lead="Each subject has its own page: what the syllabus covers, how JAMB asks it, a real past question with its explanation, and tips."
        >
          JAMB past questions by subject
        </SectionTitle>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {JAMB_SUBJECTS.map((subject) => (
            <Link
              key={subject.slug}
              href={`/jamb/${subject.slug}` as Route}
              className="group rounded-xl border border-white/6 bg-white/2 p-6 transition-all hover:border-[#e09040]/20 hover:bg-[#e09040]/3"
            >
              <div className="mb-2 flex items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-white/90 transition-colors group-hover:text-[#e09040]">
                  JAMB {subject.fullName}
                </h3>
                <span className="shrink-0 rounded-full bg-white/5 px-2.5 py-0.5 text-xs text-white/45">
                  {subject.questions} questions
                </span>
              </div>
              <p className="text-sm leading-relaxed text-white/40">{subject.short}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs text-[#e09040]/70 group-hover:text-[#e09040]">
                {subject.compulsory ? "Compulsory · " : ""}See the syllabus and a real question <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          ))}
        </div>
        <p className="mt-4 text-xs text-white/35">We keep adding JAMB subjects.</p>
      </section>

      {/* ── Choosing subjects ── */}
      <section className="mb-12">
        <SectionTitle lead={JAMB_BROCHURE_NOTE}>Choosing your JAMB subject combination</SectionTitle>
        <div className="overflow-hidden rounded-xl border border-white/6">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/3 text-xs uppercase tracking-wider text-white/40">
              <tr>
                <th className="px-4 py-3 font-semibold">Course (examples)</th>
                <th className="px-4 py-3 font-semibold">Usual UTME subjects</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6 text-white/60">
              {JAMB_COMBINATIONS.map((row) => (
                <tr key={row.course}>
                  <td className="px-4 py-3 font-medium text-white/75">{row.course}</td>
                  <td className="px-4 py-3">{row.subjects}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Cut-off marks ── */}
      <section className="mb-12">
        <SectionTitle lead={JAMB_CALENDAR.cutOffNote}>JAMB cut-off marks for 2026/2027</SectionTitle>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {JAMB_CALENDAR.cutOffs.map((row) => (
            <div key={row.label} className="rounded-xl border border-white/6 bg-white/2 p-4">
              <span className="block font-mono text-2xl font-bold text-[#e09040]">{row.value}</span>
              <span className="text-xs text-white/40">{row.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Sample questions ── */}
      <section className="mb-12">
        <SectionTitle
          id="sample-questions"
          lead="One real past UTME question from each subject. Try it, then open the answer to see how StudyBond explains it."
        >
          Try real JAMB past questions
        </SectionTitle>
        <div className="space-y-4">
          {JAMB_SUBJECTS.map((subject) => (
            <SampleQuestion key={subject.slug} label={subject.fullName} {...subject.sample} />
          ))}
        </div>
        <div className="mt-6 text-center">
          <PrimaryLink href="/signup?board=JAMB">Sit a full JAMB paper free</PrimaryLink>
        </div>
      </section>

      {/* ── A plan to the exam ── */}
      <section className="mb-12">
        <SectionTitle lead="A simple plan from registration to the 2027 UTME. Move it earlier or later to fit your own exam day.">
          How to prepare for the 2027 UTME
        </SectionTitle>
        <ol className="space-y-3">
          {PLAN.map((step, i) => (
            <li key={step.when} className="flex gap-4 rounded-xl border border-white/6 bg-white/2 p-5">
              <span className="font-mono text-2xl font-bold text-[#e09040]/30">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="text-sm font-semibold text-white/80">{step.when}</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/45">{step.what}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ── What StudyBond gives a JAMB candidate ── */}
      <section className="mb-12">
        <SectionTitle lead="Pick JAMB and everything you see is JAMB: its questions, its timing, its league.">
          Practising for JAMB on StudyBond
        </SectionTitle>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="flex gap-3 rounded-xl border border-white/6 bg-white/2 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#e09040]/10 text-[#e09040]">
                {feature.icon}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white/80">{feature.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-white/40">{feature.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Free and premium ── */}
      <section className="mb-12">
        <SectionTitle>Free and premium for JAMB</SectionTitle>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-white/6 bg-white/2 p-6">
            <h3 className="mb-2 text-base font-semibold text-white/85">Free</h3>
            <p className="text-sm leading-relaxed text-white/45">
              One full JAMB paper with up to 3 tries. The daily challenge every day, taster duels (one subject, 15
              questions), your streak and freezes, the JAMB League and Word of the Day. No card needed.
            </p>
          </div>
          <div className="rounded-xl border border-[#e09040]/25 bg-[#e09040]/5 p-6">
            <h3 className="mb-2 text-base font-semibold text-white/85">
              JAMB premium: <span className="text-[#e09040]">{describePlan(plan)}</span>
            </h3>
            <p className="text-sm leading-relaxed text-white/45">
              Full papers up to 5 a day, or single subjects up to 20 a day. Full-paper duels, and saved questions and
              words. It covers JAMB only: premium is paid for one exam at a time.
            </p>
          </div>
        </div>
      </section>

      {/* ── JAMB guides (only once there are some) ── */}
      {guides.length > 0 ? (
        <section className="mb-12">
          <SectionTitle>JAMB guides</SectionTitle>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {guides.map((guide) => (
              <Link
                key={guide.slug}
                href={`/blog/${guide.slug}` as Route}
                className="group flex items-center gap-2 rounded-lg border border-white/6 bg-white/2 px-4 py-3 text-sm text-white/60 transition-colors hover:border-[#e09040]/20 hover:text-[#e09040]"
              >
                <ArrowRight className="h-3.5 w-3.5 text-white/20 transition-colors group-hover:text-[#e09040]" />
                {guide.title}
              </Link>
            ))}
          </div>
          <Link href={EXAM_HUBS.JAMB.guides as Route} className="mt-3 inline-block text-sm text-[#e09040] hover:underline">
            All JAMB guides →
          </Link>
        </section>
      ) : null}

      {/* ── FAQ ── */}
      <section id="faq" className="mb-12">
        <SectionTitle>Questions about JAMB and StudyBond</SectionTitle>
        <FaqList items={faq} />
      </section>

      <ClosingCta
        title="Practise the UTME before you write it."
        text="Your first full JAMB paper is free: real past questions, four subjects, one 2-hour clock, every answer explained."
        href="/signup?board=JAMB"
        cta="Start free"
      />
    </article>
  );
}
