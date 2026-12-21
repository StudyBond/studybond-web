import type { Metadata, Route } from "next";
import Link from "next/link";

import { JsonLdScript } from "@/components/seo/json-ld-script";
import { Arrow, Close, Crumbs, Faq, SectionHead } from "@/features/exam-pages/parts";
import { NoteDeck } from "@/features/feature-pages/note-deck";
import { VideoPosters } from "@/features/feature-pages/parts";
import { ArtWall, FromQuestions, Levels } from "@/features/feature-pages/study-objects";
import { getPublicAppUrl } from "@/lib/env/server";
import { breadcrumbJsonLd, faqJsonLd, learningResourceJsonLd } from "@/lib/seo/json-ld";
import { publicPageMeta } from "@/lib/seo/page-meta";
import { VIDEO_LESSONS } from "@/lib/seo/video-lessons";

/* What a smart note is and how one is made. The method here is the real
   one (StudyBond/study-notes-build.md and content-pipeline/notes): change
   this page if the method changes. */

const TITLE = "JAMB Smart Notes: Built From Real Past Questions | StudyBond";
const DESCRIPTION =
  "StudyBond smart notes teach one JAMB topic at a time and are built from the past questions themselves. See how each note is made, turn through a real one, and check yourself with real questions.";

export function generateMetadata(): Metadata {
  return publicPageMeta({
    appUrl: getPublicAppUrl(),
    path: "/features/smart-notes",
    title: TITLE,
    description: DESCRIPTION,
    ogTitle: "Notes made from the questions",
    ogText: "We read the JAMB papers first, then wrote only what answers them.",
  });
}

const FAQ = [
  {
    question: "What is a StudyBond smart note?",
    answer:
      "A short lesson on one JAMB topic, built from the real past questions on that topic. It starts from zero, gives the facts those questions need, works real examples, shows the traps JAMB sets, and ends with a short check of real past questions. Most take about 10 minutes.",
  },
  {
    question: "How do you decide what goes into a note?",
    answer:
      "The past papers decide. We read the real UTME papers in a subject, going back to 1978, and mark the topic each question tests and what it asks. Then we write the facts that answer those questions. Every fact in a note links to the past questions it answers.",
  },
  {
    question: "Do I have to read the note before I practise a topic?",
    answer: "No. You can go straight to the questions on any topic in [Study Mode](/features/study-mode). The note is there when you want the topic taught, or when you keep missing the same thing.",
  },
  {
    question: "Can a smart note replace my textbook?",
    answer:
      "No, and it doesn't try to. A textbook covers a whole subject. A smart note covers what the JAMB papers we have read ask on one topic. If a topic is completely new to you, use both.",
  },
  {
    question: "Which subjects have smart notes?",
    answer: "Physics, Chemistry, Biology and Use of English topics, and we add a new topic as soon as its note is finished and checked.",
  },
  {
    question: "Do the notes have videos?",
    answer: "Some topics also have a video lesson, for the things that are easier to see than to read. You can watch the public ones free on the [video lessons page](/videos).",
  },
  {
    question: "Are smart notes free?",
    answer: "Smart notes come with JAMB premium, along with topic practice, full papers and full-paper duels. You can try a real note free on this page.",
  },
];

const COMPARE = [
  ["Where it starts", "The real past questions on the topic", "A textbook chapter, made shorter"],
  ["What goes in", "Only facts that answer real questions", "Whatever the writer thinks matters"],
  ["Can you see the proof?", "Yes. Open the past questions behind each fact", "Usually not"],
  ["Common mistakes", "Taken from JAMB's own wrong options", "Rarely covered"],
  ["New words", "Explained with their units before they are used", "Often used without explaining"],
  ["At the end", "A check with real past questions, then practice on the topic", "You close the page"],
] as const;

export default function SmartNotesPage() {
  const appUrl = getPublicAppUrl();
  const url = `${appUrl}/features/smart-notes`;
  const videos = ["blood-group-ab-can-receive", "tyre-pressure-and-temperature", "what-is-rust-made-of", "it-is-high-time-you-stopped"].flatMap(
    (slug) => VIDEO_LESSONS.filter((video) => video.slug === slug),
  );

  return (
    <>
      <JsonLdScript data={faqJsonLd(FAQ)} />
      <JsonLdScript
        data={learningResourceJsonLd({
          appUrl,
          url,
          name: "StudyBond smart notes",
          description: DESCRIPTION,
          type: "Study notes",
          teaches: ["JAMB Physics", "JAMB Chemistry", "JAMB Biology", "JAMB Use of English"],
        })}
      />
      <JsonLdScript
        data={breadcrumbJsonLd([
          { name: "Home", url: appUrl },
          { name: "Features", url: `${appUrl}/features` },
          { name: "Smart notes", url },
        ])}
      />

      <div className="wrap">
        <Crumbs trail={[{ href: "/", label: "Home" }, { href: "/features", label: "Features" }, { label: "Smart notes" }]} />
        <header className="op">
          <div>
            <h1>
              Notes made <em>from the questions</em>
            </h1>
            <p className="op-lede">
              A smart note teaches one JAMB topic. We didn&apos;t start from a textbook and guess what might come out. We
              read <b>the real past questions</b> on the topic first, then wrote the facts that answer them.
            </p>
            <div className="xp-cta">
              <a className="btn btn-p" href="#try">
                Turn through a note
              </a>
              <a className="btn btn-s" href="#how">
                How we make them
              </a>
            </div>
          </div>
          <FromQuestions />
        </header>
      </div>

      <section className="band" id="how">
        <div className="wrap">
          <h2 className="big">How one note is made</h2>
          <p>
            It takes five steps, and <b>the writing only starts at step three</b>. This is the real path of our Physics
            note on stretched strings.
          </p>
          <ol className="mk-list">
            <li className="mk-step">
              <div>
                <h3>
                  <i>1</i> Read the papers
                </h3>
                <p>
                  We go through the real UTME papers in the subject, back to 1978, and mark every question with its topic
                  and what it asks you to do.
                </p>
              </div>
              <div className="mk-obj sheets" aria-hidden="true">
                {[1978, 1989, 1997, 2000, 2011, 2026].map((year, i) => (
                  <span key={year} style={{ ["--r" as string]: `${[-4, 2, -2, 3, -3, 2][i]}deg` }}>
                    {year}
                  </span>
                ))}
              </div>
            </li>
            <li className="mk-step">
              <div>
                <h3>
                  <i>2</i> Sort them by what they ask
                </h3>
                <p>
                  Put side by side, questions from different years fall into a few kinds. The note tells you the kinds and
                  spends the most time on the one that comes up most.
                </p>
              </div>
              <div className="mk-obj kinds">
                <span style={{ ["--w" as string]: "100%" }}>Change the tension, length or mass</span>
                <span style={{ ["--w" as string]: "62%" }}>Harmonics and overtones</span>
                <span style={{ ["--w" as string]: "50%" }}>Wavelength and wave speed</span>
              </div>
            </li>
            <li className="mk-step">
              <div>
                <h3>
                  <i>3</i> Write the facts that answer them
                </h3>
                <p>
                  Each fact is tied to the past questions it answers. In the note you can open them and see for yourself.
                </p>
              </div>
              <div className="mk-obj linked">
                <b>One loop is half a wave</b>
                <p>So the whole wave is twice the string: λ = 2l.</p>
                <div className="yrs" aria-label="Past questions it answers">
                  {[1978, 1998, 2001, 2002, 2026].map((year) => (
                    <i key={year}>{year}</i>
                  ))}
                </div>
              </div>
            </li>
            <li className="mk-step">
              <div>
                <h3>
                  <i>4</i> Learn from the wrong options
                </h3>
                <p>
                  JAMB&apos;s wrong options are not random. They are the answers you get when you make a common mistake, so
                  they tell us which mistakes to warn you about.
                </p>
              </div>
              <ol className="mk-obj wrongs" aria-label="Options from JAMB 2000 Physics, when the tension is doubled">
                <li>
                  <b>A</b> f₀/2
                </li>
                <li>
                  <b>B</b> <span className="trap">2f₀</span> <small>You forgot the square root</small>
                </li>
                <li>
                  <b>C</b> f₀/√2
                </li>
                <li>
                  <b>D</b> f₀√2 <small>Right</small>
                </li>
              </ol>
            </li>
            <li className="mk-step">
              <div>
                <h3>
                  <i>5</i> Keep some questions back
                </h3>
                <p>
                  The note ends with a check of real past questions. We never solve them earlier in the note, so a good
                  score means you understood it, not that you remembered it.
                </p>
              </div>
              <div className="mk-obj linked">
                <b>JAMB 1999</b>
                <p style={{ marginBottom: 0 }}>
                  The lowest note emitted by a stretched string has a frequency of 40Hz. How many overtones are there
                  between 40Hz and 180 Hz?
                </p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="sec" id="try">
        <div className="wrap open-note">
          <div>
            <h2 className="big">Open one</h2>
            <p>These are real cards from the stretched-string note. Make the string swing, then try the check at the end.</p>
            <ul className="plain">
              <li>
                <b>It starts from zero.</b> New words come with their meaning and their unit before we use them.
              </li>
              <li>
                <b>One idea on a card.</b> Turn the cards, or switch to one long page if you like to scroll.
              </li>
              <li>
                <b>Every step is written out.</b> No “it is obvious that”.
              </li>
              <li>
                <b>It keeps your place.</b> Stop halfway and it offers to take you back.
              </li>
            </ul>
          </div>
          <NoteDeck />
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <h2 className="big">Drawn for the question</h2>
          <p>
            If a picture explains it faster, we draw it. These come straight out of the notes, and each one is there
            because a past question needs it.
          </p>
          <ArtWall />
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead title="Some things are easier to watch">
            Some topics have a video lesson too. It takes one real question and explains it with something you already know.
          </SectionHead>
          <VideoPosters videos={videos} />
          <Link className="fx-more" href={"/videos" as Route} style={{ marginTop: 16 }}>
            All the video lessons <Arrow />
          </Link>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <h2 className="big">Reading it once isn&apos;t knowing it</h2>
          <p>So every topic has a level, and only right answers move it up. You always know which topics still need you.</p>
          <Levels />
          <Link className="fx-more" href={"/features/study-mode" as Route} style={{ marginTop: 18 }}>
            How to practise a topic <Arrow />
          </Link>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead title="A smart note against an ordinary summary" />
          <div>
            <table className="xp-table cmp">
              <thead>
                <tr>
                  <th scope="col">What to look at</th>
                  <th scope="col">StudyBond smart note</th>
                  <th scope="col">Ordinary summary note</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map(([what, ours, theirs]) => (
                  <tr key={what}>
                    <td>{what}</td>
                    <td>{ours}</td>
                    <td>{theirs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead title="Questions about smart notes" />
          <Faq items={FAQ} />
        </div>
      </section>

      <Close
        title="Learn the topic."
        accent="Then beat its questions."
        text="Make a free account, sit your first paper and see which topics need you."
        href="/signup?board=JAMB"
        cta="Start free"
      />
    </>
  );
}
