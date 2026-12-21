import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";
import { notFound } from "next/navigation";

import { JsonLdScript } from "@/components/seo/json-ld-script";
import { Close, Crumbs, Faq, SectionHead, Tick } from "@/features/exam-pages/parts";
import { VideoList } from "@/features/feature-pages/parts";
import { SampleScreen } from "@/features/exam-pages/sample-screen";
import { getPublicAppUrl } from "@/lib/env/server";
import { JAMB_BROCHURE_NOTE, JAMB_SUBJECTS, jambSubject, quizQuestion } from "@/lib/seo/jamb-content";
import { videosForSubject } from "@/lib/seo/video-lessons";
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
  const videos = videosForSubject(subject.slug);
  const others = JAMB_SUBJECTS.filter((other) => other.slug !== subject.slug);

  return (
    <>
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

      {/* ── Hero: the words, and this subject's paper ── */}
      <div className="wrap">
        <Crumbs trail={[{ href: "/", label: "Home" }, { href: "/jamb", label: "JAMB UTME" }, { label: subject.fullName }]} />
        <header className="xp-hero">
          <div>
            <h1>
              JAMB {subject.fullName} <em>past questions</em>
            </h1>
            <p className="xp-lede">{subject.intro}</p>
            <div className="xp-cta">
              <Link className="btn btn-p" href={"/signup?board=JAMB" as Route}>
                Practise JAMB {subject.name} free
              </Link>
              <a className="btn btn-s" href="#try">
                Try a real question
              </a>
            </div>
          </div>

          <article className="slip">
            <div className="slip-band">
              <b>JAMB UTME paper</b>
              <span className="seal" style={{ color: subject.color }}>
                <span className="dot" style={{ background: subject.color }} />
                {subject.name}
              </span>
            </div>
            <div className="slip-main">
              <h3>
                {subject.fullName}
                <small>{subject.compulsory ? "Every candidate writes it" : "Written by candidates whose course needs it"}</small>
              </h3>
              <div className="fields">
                <div className="field">
                  <span>Questions</span>
                  <b>{subject.questions}</b>
                </div>
                <div className="field">
                  <span>Marked out of</span>
                  <b>100</b>
                </div>
                <div className="field">
                  <span>Clock</span>
                  <b>2 hours</b>
                </div>
                <div className="field">
                  <span>Shared with</span>
                  <b>3 papers</b>
                </div>
              </div>
              <p className="subj">
                The 2 hours cover all four of your UTME subjects, so plan your own time for {subject.name}.
              </p>
            </div>
          </article>
        </header>
      </div>

      {/* ── Syllabus ── */}
      <section className="sec">
        <div className="wrap">
          <SectionHead title={`What the JAMB ${subject.fullName} syllabus covers`}>
            Grouped the way JAMB&apos;s own syllabus groups it.
          </SectionHead>
          <div className="xp-parts">
            {subject.syllabus.map((part) => (
              <div key={part.heading} className="xp-part">
                <h3>{part.heading}</h3>
                <ul className="ticks">
                  {part.topics.map((topic) => (
                    <li key={topic}>
                      <Tick />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* English: how the 60 questions are shared out */}
          {subject.breakdown ? (
            <div className="xp-notice" style={{ marginTop: 32, maxWidth: 620 }}>
              <h3>
                How the {subject.questions} questions are shared out<small>The current pattern</small>
              </h3>
              <div className="lines">
                {subject.breakdown.map((row) => (
                  <p key={row.part} className="ln">
                    {row.part}
                    <b>{row.questions}</b>
                  </p>
                ))}
              </div>
              <div className="total">
                <span>Total</span>
                <b style={{ fontSize: 24 }}>{subject.questions}</b>
              </div>
              <p className="xp-note">Older papers were shared out a little differently.</p>
            </div>
          ) : null}
          <p className="xp-note" style={{ marginTop: 22, fontSize: 16 }}>
            Weak in one of these?{" "}
            <Link className="link" href={"/features/study-mode" as Route}>
              Practise {subject.fullName} topic by topic
            </Link>
          </p>
        </div>
      </section>

      {/* ── A real question ── */}
      <section className="sec" id="try">
        <div className="wrap">
          <SectionHead title={`A real JAMB ${subject.fullName} question`}>
            Pick an answer and submit it to see how StudyBond explains it.
          </SectionHead>
          <div style={{ maxWidth: 820 }}>
            <SampleScreen items={[{ key: subject.slug, label: subject.name, color: subject.color, sample: subject.sample }]} />
          </div>
        </div>
      </section>

      {/* ── Videos ── */}
      {videos.length > 0 ? (
        <section className="sec">
          <div className="wrap">
            <SectionHead title={`JAMB ${subject.name} questions explained on video`}>
              Short and free to watch. Each one solves a real past question.
            </SectionHead>
            <VideoList videos={videos} />
          </div>
        </section>
      ) : null}

      {/* ── Tips ── */}
      <section className="sec">
        <div className="wrap">
          <SectionHead title={`How to prepare for JAMB ${subject.fullName}`} />
          <ol className="xp-road">
            {[
              ...subject.tips,
              `Practise with real past questions, and read the explanation of every one you get wrong. On StudyBond you can sit ${subject.fullName} on its own clock, or inside a full four-subject paper like the real UTME.`,
            ].map((tip, i) => (
              <li key={tip} className="step-t">
                <i>{i + 1}</i>
                <p style={{ gridColumn: 2, fontSize: 15.5, color: "var(--ink2)" }}>{tip}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Who writes it ── */}
      <section className="sec">
        <div className="wrap">
          <SectionHead title={`Who writes JAMB ${subject.fullName}?`}>{JAMB_BROCHURE_NOTE}</SectionHead>
          <ul className="ticks xp-ticks2">
            {subject.courses.map((course) => (
              <li key={course}>
                <Tick />
                <span>{course}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="sec">
        <div className="wrap">
          <SectionHead title={`JAMB ${subject.fullName}: questions students ask`} />
          <Faq items={subject.faq} />
        </div>
      </section>

      {/* ── Other subjects ── */}
      <section className="sec">
        <div className="wrap">
          <SectionHead title="Other JAMB subjects" />
          <nav className="xp-chips" aria-label="Other JAMB subjects">
            {others.map((other) => (
              <Link key={other.slug} href={`/jamb/${other.slug}` as Route}>
                <span className="dot" style={{ background: other.color }} />
                {other.fullName}
              </Link>
            ))}
            <Link href="/jamb">All about the JAMB UTME</Link>
          </nav>
        </div>
      </section>

      <Close
        title={`Practise JAMB ${subject.name}`}
        accent="with real past questions."
        text="Your first full JAMB paper is free, with up to 3 tries. Every answer explained."
        href="/signup?board=JAMB"
        cta="Start free"
      />
    </>
  );
}
