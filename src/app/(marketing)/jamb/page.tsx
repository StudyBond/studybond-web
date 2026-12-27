import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";

import { JsonLdScript } from "@/components/seo/json-ld-script";
import { NovelLink } from "@/features/exam-pages/novel-link";
import { Arrow, Close, Crumbs, Faq, SectionHead, Tick } from "@/features/exam-pages/parts";
import { SampleScreen } from "@/features/exam-pages/sample-screen";
import { getPublicAppUrl } from "@/lib/env/server";
import { getPremiumPlans } from "@/lib/premium/get-premium-plans";
import { formatNaira, formatPlanLength, planForBoard } from "@/lib/premium/plans";
import { articlesForExam } from "@/lib/seo/blog-content";
import { EXAM_HUBS } from "@/lib/seo/exams";
import {
  JAMB_BROCHURE_NOTE,
  JAMB_CALENDAR,
  JAMB_COMBINATIONS,
  JAMB_SUBJECTS,
  jambPillarFaq,
  quizQuestion,
} from "@/lib/seo/jamb-content";
import { breadcrumbJsonLd, courseJsonLd, faqJsonLd, quizJsonLd } from "@/lib/seo/json-ld";

/* The FAQ and the receipt quote JAMB's admin-set premium price. Rebuilt
   when an admin saves a price, and at least hourly (see getPremiumPlans). */
export const revalidate = 3600;

const TITLE = "JAMB UTME Past Questions & CBT Practice";
const DESCRIPTION =
  "Practise real JAMB UTME past questions in a timed CBT: Use of English, Mathematics, Physics, Chemistry, Biology, Government, Economics, Accounts, Literature, CRS and IRS. 180 questions, one 2-hour clock, every answer explained. 2027 UTME dates and cut-off marks. Free to start.";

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
      "jamb crs past questions",
      "jamb irs past questions",
      "jamb islamic religious studies past questions",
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

const ON_STUDYBOND = [
  { title: "Real UTME questions only.", text: "Every question comes from a real past UTME paper. Your JAMB practice never includes a Post-UTME question." },
  { title: "Every answer explained.", text: "Why the right option is right, and why each trap is wrong, step by step." },
  { title: "The real exam screen.", text: "Four papers on one 2-hour clock, a tab for each subject, and a tick that shows if you're on pace." },
  { title: "One subject at a time, too.", text: "When one subject is weak, sit it on its own clock instead of a full paper." },
  { title: "Duels.", text: "Race a friend or another JAMB candidate live, on the same questions and the same clock. More marks wins, not more speed." },
  { title: "The JAMB League.", text: "Papers, duels and the daily challenge earn points in a weekly league for JAMB candidates only." },
  { title: "A report card that tells the truth.", text: "Each subject's average over your last 10 papers, a WAEC-style grade and its trend. Never a made-up prediction." },
  { title: "Network off? Keep going.", text: "Your answers stay saved on your phone during a paper. Send it when you're back online." },
];

const ROAD = [
  { when: "December to mid-January", what: "Register with JAMB and settle your four subjects with the brochure. Then read each subject's syllabus once, so you know what is in it." },
  { when: "January", what: "Work topic by topic. After each topic, practise that subject's past questions and read the explanation of every one you got wrong." },
  { when: "February", what: "Sit full four-subject papers on the 2-hour clock, a few each week. If you registered for JAMB's mock on 20 February, treat it as one more full paper." },
  { when: "March, up to your exam day", what: "Full timed papers, then your weakest topics. In the last few days, stop learning new things and go over what you already know." },
];

export default async function JambPage() {
  const appUrl = getPublicAppUrl();
  const plan = planForBoard(await getPremiumPlans(), "JAMB");
  const faq = jambPillarFaq(plan);
  const guides = articlesForExam("JAMB");

  return (
    <>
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

      {/* ── Hero: the words, and the paper itself ── */}
      <div className="wrap">
        <Crumbs trail={[{ href: "/", label: "Home" }, { label: "JAMB UTME" }]} />
        <header className="xp-hero">
          <div>
            <h1>
              JAMB UTME past questions and <em>CBT practice</em>
            </h1>
            <p className="xp-lede">
              Real past UTME questions on a screen built like the real exam: <b>Use of English plus your three
              subjects, 180 questions on one 2-hour clock</b>, every answer explained. This page covers how the UTME
              works, the 2027 dates, cut-off marks and how to choose your subjects, with a real question from every
              subject to try.
            </p>
            <div className="xp-cta">
              <Link className="btn btn-p" href={"/signup?board=JAMB" as Route}>
                Start your free JAMB paper
              </Link>
              <a className="btn btn-s" href="#try">
                Try a real question
              </a>
            </div>
            <p className="xp-hand">Updated for the 2027 UTME</p>
          </div>

          <article className="slip">
            <div className="slip-band">
              <b>The paper you&apos;ll write</b>
              <span className="seal">
                <Tick />
                Real UTME questions only
              </span>
            </div>
            <div className="slip-main">
              <h3>
                JAMB UTME<small>Unified Tertiary Matriculation Examination</small>
              </h3>
              <div className="fields">
                <div className="field">
                  <span>Papers</span>
                  <b>4</b>
                </div>
                <div className="field">
                  <span>Questions</span>
                  <b>180</b>
                </div>
                <div className="field">
                  <span>Time</span>
                  <b>2 hours</b>
                </div>
                <div className="field">
                  <span>Marked out of</span>
                  <b>400</b>
                </div>
              </div>
              <p className="subj">
                <b>Use of English</b> (60 questions) plus three subjects that match your course (40 questions each).
              </p>
            </div>
          </article>
        </header>
      </div>

      {/* ── What the UTME is ── */}
      <section className="sec">
        <div className="wrap two">
          <div>
            <SectionHead title="What is the JAMB UTME?" />
            <div className="xp-prose">
              <p>
                The <b>Unified Tertiary Matriculation Examination (UTME)</b> is the entrance exam the Joint Admissions
                and Matriculation Board (JAMB) runs once a year for admission into Nigerian universities, polytechnics
                and colleges. It is a computer-based test, written at a JAMB-accredited centre.
              </p>
              <p>
                You write <b>four subjects</b>: Use of English, which everyone takes, and three that match the course
                you want. All four share <b>one 2-hour clock</b>, and you can move between them as you like.
              </p>
              <p>
                Each subject is marked out of 100, so your score is out of <b>400</b>. There is no negative marking: a
                wrong answer scores nothing but takes nothing away. After the UTME, most universities run their own
                screening, the Post-UTME, and combine the two scores (the{" "}
                <Link href="/ui-post-utme">University of Ibadan Post-UTME</Link> is one).
              </p>
            </div>
          </div>
          <div className="xp-notice">
            <h3>
              How the 400 marks add up<small>All on one clock</small>
            </h3>
            <table className="xp-table">
              <thead>
                <tr>
                  <th>Paper</th>
                  <th className="num">Questions</th>
                  <th className="num">Marks</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Use of English</td>
                  <td className="num">60</td>
                  <td className="num">100</td>
                </tr>
                {["Your second subject", "Your third subject", "Your fourth subject"].map((label) => (
                  <tr key={label}>
                    <td>{label}</td>
                    <td className="num">40</td>
                    <td className="num">100</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td>In 2 hours</td>
                  <td className="num">180</td>
                  <td className="num">400</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </section>

      {/* ── Dates and cut-offs (dated) ── */}
      <section className="sec">
        <div className="wrap">
          <SectionHead title={`The ${JAMB_CALENDAR.cycle}: dates and cut-off marks`}>
            What JAMB has announced so far. Check jamb.gov.ng before you plan around a date.
          </SectionHead>
          <div className="xp-notices">
            <div className="xp-notice">
              <h3>
                {JAMB_CALENDAR.cycle} timetable<small>As of {JAMB_CALENDAR.asOf}</small>
              </h3>
              <div className="lines">
                {JAMB_CALENDAR.dates.map((row) => (
                  <p key={row.label} className="ln">
                    {row.label}
                    <b>{row.value}</b>
                  </p>
                ))}
              </div>
              <p className="xp-note">{JAMB_CALENDAR.datesNote}</p>
            </div>
            <div className="xp-notice">
              <h3>
                Cut-off marks<small>2026/2027 admissions</small>
              </h3>
              <div className="lines">
                {JAMB_CALENDAR.cutOffs.map((row) => (
                  <p key={row.label} className="ln">
                    {row.label}
                    <b>{row.value}</b>
                  </p>
                ))}
              </div>
              <p className="xp-note">{JAMB_CALENDAR.cutOffNote}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Subjects ── */}
      <section className="sec">
        <div className="wrap">
          <SectionHead id="subjects" title="JAMB past questions by subject">
            Each subject has its own page: what the syllabus covers, how JAMB asks it, a real past question and tips.
            We keep adding subjects.
          </SectionHead>
          <nav className="toc" aria-label="JAMB subjects">
            {JAMB_SUBJECTS.map((subject) => (
              <Link key={subject.slug} href={`/jamb/${subject.slug}` as Route}>
                <span className="dot" style={{ background: subject.color, width: 10, height: 10 }} />
                <span>
                  <b>{subject.fullName}</b>
                  <small>{subject.short}</small>
                </span>
                <span className="toc-n">
                  {subject.questions} Qs{subject.compulsory ? " · all" : ""}
                </span>
                <Arrow className="ic toc-go" />
              </Link>
            ))}
          </nav>

          <div style={{ marginTop: 40 }}>
            <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>The Use of English novel</h3>
            <p className="xp-note" style={{ fontSize: 15, maxWidth: 680, marginBottom: 18 }}>
              Every candidate writes Use of English, and about 10 of its questions come from a novel JAMB sets for the
              year.
            </p>
            <NovelLink />
          </div>

          <div style={{ marginTop: 48 }}>
            <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Choosing your subject combination</h3>
            <p className="xp-note" style={{ fontSize: 15, maxWidth: 680, marginBottom: 18 }}>
              {JAMB_BROCHURE_NOTE} Some common examples:
            </p>
            <table className="xp-table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Usual UTME subjects</th>
                </tr>
              </thead>
              <tbody>
                {JAMB_COMBINATIONS.map((row) => (
                  <tr key={row.course}>
                    <td>{row.course}</td>
                    <td>{row.subjects}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── Real questions ── */}
      <section className="sec" id="try">
        <div className="wrap">
          <SectionHead title="Try a real JAMB question">
            One real past UTME question from each subject, on the screen you&apos;ll practise on. Pick an answer,
            submit it, and see how StudyBond explains it.
          </SectionHead>
          <SampleScreen
            items={JAMB_SUBJECTS.map((subject) => ({
              key: subject.slug,
              label: subject.name,
              color: subject.color,
              sample: subject.sample,
            }))}
          />
        </div>
      </section>

      {/* ── The road to the exam ── */}
      <section className="sec">
        <div className="wrap">
          <SectionHead title="From registration to exam day">
            A simple plan for the 2027 UTME. Move it earlier or later to fit your own exam date.
          </SectionHead>
          <ol className="xp-road">
            {ROAD.map((step, i) => (
              <li key={step.when} className="step-t">
                <i>{i + 1}</i>
                <h3>{step.when}</h3>
                <p>{step.what}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── What StudyBond gives a JAMB candidate ── */}
      <section className="sec">
        <div className="wrap">
          <SectionHead title="Practising for JAMB on StudyBond">
            Pick JAMB and everything you see is JAMB: its questions, its timing, its league.
          </SectionHead>
          <ul className="ticks xp-ticks2">
            {ON_STUDYBOND.map((item) => (
              <li key={item.title}>
                <Tick />
                <span>
                  <b>{item.title}</b> {item.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Free and premium ── */}
      <section className="sec">
        <div className="wrap">
          <SectionHead title="Start free. Pay for JAMB only.">
            Premium is paid for one exam at a time. JAMB premium covers JAMB.
          </SectionHead>
          <div className="prices xp-two">
            <div className="freebox">
              <h3>
                Free <span>for any exam</span>
              </h3>
              <p>
                One full JAMB paper, with up to 3 tries. The daily challenge, every day. Taster duels. Your streak,
                freezes, the JAMB League and today&apos;s words.
              </p>
              <p>No card needed.</p>
              <Link className="btn btn-s" href={"/signup?board=JAMB" as Route}>
                Start free
              </Link>
            </div>
            <article className="receipt">
              <div className="rc-h">
                <b>
                  Study<span>Bond</span>
                </b>
                <em>Premium</em>
              </div>
              <p className="rc-for">
                JAMB UTME<small>For JAMB candidates</small>
              </p>
              <div className="lines">
                <p className="ln">
                  Full papers<b>up to 5 a day</b>
                </p>
                <p className="ln">
                  Or single subjects<b>up to 20 a day</b>
                </p>
                <p className="ln">
                  Full-paper duels<b>included</b>
                </p>
                <p className="ln">
                  Saved questions and words<b>included</b>
                </p>
                <p className="ln">
                  Valid for<b>{formatPlanLength(plan.durationMonths)}</b>
                </p>
              </div>
              <div className="total">
                <span>Total</span>
                <b>{formatNaira(plan.priceNaira)}</b>
              </div>
              <Link className="btn btn-p" href={"/signup?board=JAMB" as Route}>
                Get JAMB premium
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* ── JAMB guides (once there are some) ── */}
      {guides.length > 0 ? (
        <section className="sec">
          <div className="wrap">
            <SectionHead title="JAMB guides" />
            <nav className="toc" aria-label="JAMB guides">
              {guides.map((guide) => (
                <Link key={guide.slug} href={`/blog/${guide.slug}` as Route}>
                  <span />
                  <span>
                    <b>{guide.title}</b>
                  </span>
                  <span />
                  <Arrow className="ic toc-go" />
                </Link>
              ))}
            </nav>
            <Link className="link" href={EXAM_HUBS.JAMB.guides as Route}>
              All JAMB guides <Arrow />
            </Link>
          </div>
        </section>
      ) : null}

      {/* ── FAQ ── */}
      <section className="sec" id="faq">
        <div className="wrap">
          <SectionHead title="Questions about JAMB" />
          <Faq items={faq} />
        </div>
      </section>

      <Close
        title="Practise the UTME"
        accent="before you write it."
        text="Your first full JAMB paper is free: real past questions, four subjects, one 2-hour clock."
        href="/signup?board=JAMB"
        cta="Start free"
      />
    </>
  );
}
