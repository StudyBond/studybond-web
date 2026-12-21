import type { Metadata, Route } from "next";
import Link from "next/link";

import { JsonLdScript } from "@/components/seo/json-ld-script";
import { Arrow, Close, Crumbs, Faq, SectionHead } from "@/features/exam-pages/parts";
import { Levels, MissLoop } from "@/features/feature-pages/study-objects";
import { TopicPicker, type PickerSubject } from "@/features/feature-pages/topic-picker";
import { getPublicAppUrl } from "@/lib/env/server";
import { JAMB_SUBJECTS } from "@/lib/seo/jamb-content";
import { breadcrumbJsonLd, faqJsonLd, learningResourceJsonLd } from "@/lib/seo/json-ld";
import { publicPageMeta } from "@/lib/seo/page-meta";
import { videoLesson } from "@/lib/seo/video-lessons";

const TITLE = "Practise JAMB Past Questions Topic by Topic | StudyBond";
const DESCRIPTION =
  "Pick a JAMB subject, pick a topic and practise only its real past questions, with no clock and the reason after every answer. See every topic you can practise, and how a topic goes from New to Mastered.";

export function generateMetadata(): Metadata {
  return publicPageMeta({
    appUrl: getPublicAppUrl(),
    path: "/features/study-mode",
    title: TITLE,
    description: DESCRIPTION,
    ogTitle: "Practise JAMB topic by topic",
    ogText: "Pick a topic. Answer its real past questions. See why, straight away.",
  });
}

const FAQ = [
  {
    question: "Can I practise JAMB past questions by topic?",
    answer:
      "Yes. Open Study Mode, pick a subject and pick a topic, such as gas laws, heredity or concord. You get only real past questions on that topic.",
  },
  {
    question: "Do I have to read a note first?",
    answer: "No. Practice and notes are two separate doors into the same topic. Start with whichever you like and switch at any time.",
  },
  {
    question: "Is there a timer in Study Mode?",
    answer: "No. Study Mode is for understanding, so you take as long as you need. When you want the exam's own clock, sit a [full JAMB paper](/jamb).",
  },
  {
    question: "What happens when I get a question wrong?",
    answer:
      "You see the right answer and the reason straight away, worked step by step. If the topic has a [smart note](/features/smart-notes), you can open it and learn the idea behind the question.",
  },
  {
    question: "Does it work for the UI Post-UTME too?",
    answer: "Yes. Each exam is kept on its own. UI students practise topics with questions from UI's own screening exams, never JAMB's. Smart notes are built from JAMB papers, for JAMB students.",
  },
  {
    question: "Is topic practice free?",
    answer: "You can try a short set of questions free. Practising any topic as much as you want comes with premium for your exam.",
  },
];

/** The questions in the picker: real ones we have also explained on video. */
const PICKER: { subject: string; topics: [name: string, slug: string][] }[] = [
  { subject: "physics", topics: [["Heat transfer", "white-roof-cooler-than-black-roof"], ["Gas laws", "tyre-pressure-and-temperature"], ["Electric cells", "internal-resistance-of-a-battery"], ["Light and colour", "nigerian-flag-in-yellow-light"]] },
  { subject: "chemistry", topics: [["Soaps", "what-the-ash-does-in-black-soap"], ["Carbon and its oxides", "generator-in-the-house-carbon-monoxide"], ["Rusting of iron", "what-is-rust-made-of"]] },
  { subject: "biology", topics: [["Heredity", "as-and-as-genotype-probability"], ["Blood groups", "blood-group-ab-can-receive"], ["Diseases", "what-causes-yellow-fever"]] },
  { subject: "mathematics", topics: [["Probability", "probability-of-at-least-one-head"], ["Percentages", "percentage-gain-with-repairs"], ["Average speed", "average-speed-for-the-whole-journey"]] },
  { subject: "english", topics: [["Question tags", "question-tags"], ["Order of adjectives", "order-of-adjectives"], ["Mood", "it-is-high-time-you-stopped"]] },
];

function pickerSubjects(): PickerSubject[] {
  return PICKER.map(({ subject, topics }) => {
    const about = JAMB_SUBJECTS.find((s) => s.slug === subject)!;
    return {
      slug: subject,
      name: subject === "english" ? "English" : about.fullName,
      color: about.color,
      topics: topics.map(([name, slug]) => {
        const video = videoLesson(slug)!;
        return { name, slug, source: video.source, question: video.question, options: video.options, key: video.key, why: video.working };
      }),
    };
  });
}

const WHEN = [
  ["You keep missing the same kind of question", "Practise that topic"],
  ["You have just covered it in class or tutorial", "Practise that topic"],
  ["You don't understand the topic at all", "Read its smart note, then practise"],
  ["You want to know your score and your speed", "Sit a full timed paper"],
  ["The exam is close", "Sit full papers, then practise only what they show you are weak in"],
] as const;

export default function StudyModePage() {
  const appUrl = getPublicAppUrl();
  const url = `${appUrl}/features/study-mode`;

  return (
    <>
      <JsonLdScript data={faqJsonLd(FAQ)} />
      <JsonLdScript
        data={learningResourceJsonLd({
          appUrl,
          url,
          name: "StudyBond Study Mode",
          description: DESCRIPTION,
          type: "Practice problems",
          teaches: JAMB_SUBJECTS.map((subject) => `JAMB ${subject.fullName}`),
        })}
      />
      <JsonLdScript
        data={breadcrumbJsonLd([
          { name: "Home", url: appUrl },
          { name: "Features", url: `${appUrl}/features` },
          { name: "Study Mode", url },
        ])}
      />

      <div className="wrap">
        <Crumbs trail={[{ href: "/", label: "Home" }, { href: "/features", label: "Features" }, { label: "Study Mode" }]} />
        <header className="op">
          <div>
            <h1>
              Weak in one topic? <em>Practise that topic.</em>
            </h1>
            <p className="op-lede">
              Study Mode lets you practise JAMB <b>topic by topic</b>. Pick gas laws and you get gas laws: real past
              questions, no clock, and the reason after every answer.
            </p>
            <div className="xp-cta">
              <Link className="btn btn-p" href="/signup">
                Start free
              </Link>
              <a className="btn btn-s" href="#topics">
                See every topic
              </a>
            </div>
          </div>
          <TopicPicker subjects={pickerSubjects()} />
        </header>
      </div>

      <section className="sec">
        <div className="wrap">
          <h2 className="big">Two doors into every topic</h2>
          <p>
            Some days you want to be taught. Some days you just want questions. <b>You never have to read a note first.</b>
          </p>
          <div className="ways2">
            <div className="w2 a">
              <div>
                <h3>Practise</h3>
                <p>Straight to the past questions on the topic. Miss one and you see why before you go on.</p>
              </div>
              <div className="run" aria-hidden="true">
                <i className="y">1</i>
                <i className="y">2</i>
                <i className="x">3</i>
                <i className="y">4</i>
                <i>5</i>
                <i>6</i>
                <i>7</i>
                <i>8</i>
              </div>
            </div>
            <div className="w2 b">
              <div>
                <h3>Read the note</h3>
                <p>The topic taught from zero in short cards, built from its own past questions.</p>
                <Link className="fx-more" href={"/features/smart-notes" as Route}>
                  See how smart notes are made <Arrow />
                </Link>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element -- an SVG drawing, nothing to optimise */}
              <img src="/note-art/string-harmonics.svg" alt="A drawing from a smart note: a string swinging in 1, 2, 3 and 4 loops" width={340} height={226} loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <h2 className="big">Miss it once, get it next time</h2>
          <p>
            JAMB asks the same idea again in new clothes. These two questions are eleven years apart, with the same trap in
            both.
          </p>
          <MissLoop />
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <h2 className="big">Watch a topic grow</h2>
          <p>Each topic has its own level. You can see at a glance what is finished and what still needs work.</p>
          <Levels />
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead title="One topic, or a full paper?">Use both. They do different jobs.</SectionHead>
          <div style={{ maxWidth: 860 }}>
            <table className="xp-table">
              <thead>
                <tr>
                  <th scope="col">If this is you</th>
                  <th scope="col">Do this</th>
                </tr>
              </thead>
              <tbody>
                {WHEN.map(([you, then]) => (
                  <tr key={you}>
                    <td>{you}</td>
                    <td>{then}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="sec" id="topics">
        <div className="wrap">
          <h2 className="big">Every topic on the syllabus</h2>
          <p>These are the topics JAMB tests in each subject. Tap a subject to open its list.</p>
          <div className="all">
            {JAMB_SUBJECTS.map((subject, i) => (
              <details key={subject.slug} className="all-s" style={{ ["--c" as string]: subject.color }} open={i < 2}>
                <summary>
                  {subject.fullName}
                  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </summary>
                <ul>
                  {subject.syllabus.flatMap((part) => part.topics).map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ul>
                <Link className="fx-more" href={`/jamb/${subject.slug}` as Route}>
                  The JAMB {subject.fullName} paper <Arrow />
                </Link>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead title="Questions about topic practice" />
          <Faq items={FAQ} />
        </div>
      </section>

      <Close
        title="Pick the topic"
        accent="you've been avoiding."
        text="Your account is free, and so is your first full paper. No card needed."
        href="/signup"
        cta="Start free"
      />
    </>
  );
}
