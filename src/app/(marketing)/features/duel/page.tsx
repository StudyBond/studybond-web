import type { Metadata, Route } from "next";
import Link from "next/link";

import { JsonLdScript } from "@/components/seo/json-ld-script";
import { Arrow, Close, Crumbs, Faq, SectionHead } from "@/features/exam-pages/parts";
import { DuelRace, DuelResult, DuelSlip } from "@/features/landing/duel-objects";
import { getPublicAppUrl } from "@/lib/env/server";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo/json-ld";

/* What a duel is and how to play one. The rules here are the backend's:
   src/modules/duel (duel.constants, free-duel, ghost, duel-sp) and
   src/modules/duel-matchmaking. If one of those changes, change this page. */

const TITLE = "JAMB Duel: Practise Past Questions Live Against a Friend";
const DESCRIPTION =
  "A StudyBond duel is a live practice race between two students: the same real past questions, the same clock, and whoever gets more marks wins. How it works, how to challenge a friend, and what is free.";

export function generateMetadata(): Metadata {
  const appUrl = getPublicAppUrl();
  const url = `${appUrl}/features/duel`;
  const ogUrl = `${appUrl}/api/og?title=${encodeURIComponent("What is a StudyBond duel?")}&desc=${encodeURIComponent("Same real past questions. Same clock. Whoever gets more marks wins.")}`;
  return {
    title: { absolute: TITLE },
    description: DESCRIPTION,
    alternates: { canonical: url },
    openGraph: { title: TITLE, description: DESCRIPTION, url, type: "website", images: [{ url: ogUrl, width: 1200, height: 630, alt: TITLE }] },
    twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [ogUrl] },
  };
}

const FAQ = [
  {
    question: "What is a duel on StudyBond?",
    answer:
      "A duel is a live practice race between two students writing the same exam. You both get the same questions and the same clock, you can see which question the other person is on, and whoever gets more marks wins.",
  },
  {
    question: "Does the faster person win?",
    answer: "No. Marks decide a duel. If you finish first with fewer marks, you lose. The race only shows which question each of you is on.",
  },
  {
    question: "Is Duel free?",
    answer:
      "Yes, free accounts get **one duel a week** on each exam: a taster of one subject and 15 questions. You can use it to challenge a friend or race a ghost. A new one comes every Sunday. Full-paper duels and live matching come with premium.",
  },
  {
    question: "How do I challenge a friend to a duel?",
    answer:
      "Open Duel, pick your subjects and make a slip. Send it on WhatsApp as a link, or give your friend the 6-character code. The slip lasts 30 minutes. When your friend accepts and you are both ready, the duel starts.",
  },
  {
    question: "Can my friend see my answers during the duel?",
    answer:
      "No. During the race you only see each other's question number and reactions. Answers open after the duel is marked. With premium you can then see what your rival picked on every question.",
  },
  {
    question: "What if my friend stops halfway?",
    answer: "Finish and submit your paper. If their time runs out and they never submitted, you win the duel.",
  },
  {
    question: "What is a ghost?",
    answer:
      "A ghost is a rival you can race at any hour. It is built from real students' saved answers and times, one question at a time, with no names shown. If nobody at that level has answered a question yet, the ghost plays it at the level's usual rate.",
  },
  {
    question: "Can a JAMB student duel a UI Post-UTME student?",
    answer:
      "No. Each exam is kept on its own, so you only duel someone writing the same exam, on that exam's questions. See [JAMB UTME](/jamb) and [UI Post-UTME](/ui-post-utme).",
  },
];

const FREE_OR_PREMIUM = [
  ["Duel a friend", "1 a week, one subject, 15 questions", "Full papers"],
  ["Race a ghost", "Counts as the week's free duel", "3 a day"],
  ["Get matched with someone online", "Not included", "Included"],
  ["Read every explanation after", "Included", "Included"],
  ["See what your rival picked", "Not included", "Included"],
] as const;

export default function DuelPage() {
  const appUrl = getPublicAppUrl();
  const url = `${appUrl}/features/duel`;

  return (
    <>
      <JsonLdScript data={faqJsonLd(FAQ)} />
      <JsonLdScript
        data={breadcrumbJsonLd([
          { name: "Home", url: appUrl },
          { name: "Features", url: `${appUrl}/features` },
          { name: "Duel", url },
        ])}
      />

      <div className="du">
      <div className="wrap">
        <Crumbs trail={[{ href: "/", label: "Home" }, { href: "/features", label: "Features" }, { label: "Duel" }]} />
        <header className="op">
          <div>
            <h1>
              Duel: practise live <em>against a friend</em>
            </h1>
            <p className="op-lede">
              A duel is a live practice race between two students. You both get <b>the same real past questions</b> and{" "}
              <b>the same clock</b>. You can see which question the other person is on, and whoever gets more marks wins.
              It&apos;s the bond in StudyBond.
            </p>
            <div className="xp-cta">
              <Link className="btn btn-p" href="/signup">
                Play a free duel
              </Link>
              <a className="btn btn-s" href="#how">
                How it works
              </a>
            </div>
          </div>
          <div className="du-play">
            <DuelSlip />
            <DuelRace />
          </div>
        </header>
      </div>
      </div>

      <section className="sec" id="how">
        <div className="wrap">
          <SectionHead title="How a duel works">From the slip to the final mark.</SectionHead>
          <div className="fx-pair flip">
            <div className="wa" aria-label="A duel slip sent on WhatsApp">
              <div className="wa-m">
                <div className="wa-card">
                  <b>Tobi A. wants to duel you</b>
                  <small>JAMB · Physics, Chemistry · 80 questions · 60 min</small>
                </div>
                <p>Oya, let&apos;s see who knows Physics pass 😄</p>
              </div>
              <div className="wa-m in">
                <p>Send it. You will hear from me.</p>
              </div>
            </div>
            <div>
              <h3>Send a slip, then race</h3>
              <p>
                Pick your subjects and StudyBond makes a duel slip with a 6-character code. Send it on WhatsApp. Your
                friend sees who sent it and what is on the paper before they accept. <b>A slip lasts 30 minutes.</b>
              </p>
              <p>
                When you are both ready, the paper opens for the two of you together. The bar shows the question each of
                you is on, and you can send a reaction: Omo!, Oya!, No shaking.
              </p>
            </div>
          </div>
          <div className="fx-pair">
            <DuelResult />
            <div>
              <h3>Marked one subject at a time</h3>
              <p>
                When both papers are in, the marks come out subject by subject, so you watch the lead swing.{" "}
                <b>Speed doesn&apos;t win. Marks do.</b>
              </p>
              <p>
                Then go through every question with its explanation. That is where most of the learning happens: you
                remember a question better when it cost you a duel. Want it back? Ask for a rematch.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead title="Three ways to get a duel" />
          <div className="ways" style={{ marginTop: 0, paddingTop: 0, borderTop: 0 }}>
            <div className="way">
              <h3>Challenge a friend</h3>
              <p>
                Send your slip to someone in your class, your tutorial or your WhatsApp group. If they are new, they can
                open a free account from the link.
              </p>
            </div>
            <div className="way">
              <h3>Find a challenger</h3>
              <p>
                Choose the subjects you are happy to play and we look for another student who is online now, writing the
                same exam. You both have 30 seconds to tap Ready. This one comes with premium.
              </p>
            </div>
            <div className="way">
              <h3>Race a ghost</h3>
              <p>
                Nobody online? Race a ghost at any hour. It replays real students&apos; answers and times, question by
                question. Pick how hard you want it.
              </p>
            </div>
          </div>
          <div className="gh" aria-label="Ghost levels">
            <div style={{ ["--w" as string]: "55%" }}>
              Steady ghost <b>about 55%</b>
            </div>
            <div style={{ ["--w" as string]: "75%" }}>
              Strong ghost <b>about 75%</b>
            </div>
            <div style={{ ["--w" as string]: "100%" }}>
              Top ghost <b>Top 1%</b>
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead title="What is free, and what premium adds" />
          <div style={{ maxWidth: 780, overflowX: "auto" }}>
            <table className="xp-table">
              <thead>
                <tr>
                  <th scope="col">Duel</th>
                  <th scope="col">Free</th>
                  <th scope="col">Premium</th>
                </tr>
              </thead>
              <tbody>
                {FREE_OR_PREMIUM.map(([what, free, premium]) => (
                  <tr key={what}>
                    <td>{what}</td>
                    <td>{free}</td>
                    <td>{premium}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="xp-note" style={{ marginTop: 16, maxWidth: 700 }}>
            A free duel is a 14-minute taster and never uses up your free exam paper. To join a full-paper duel, both
            students need premium on that exam and at least 2 finished exams.{" "}
            <Link href="/#pricing" style={{ textDecoration: "underline" }}>
              See the prices
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2 className="big">Winning pays more</h2>
          <p>
            Every right answer in a duel earns <b>Study Points (SP)</b> for the weekly league, the same as when you practise
            alone. Win the duel and yours count one and a half times. A draw pays you both the higher rate.
          </p>
          <div className="pay" aria-label="What each duel result pays">
            <div>
              You win <b>1.5×</b>
            </div>
            <div>
              You draw <b>1.5×</b>
            </div>
            <div>
              You lose <b>1×</b>
            </div>
            <div>
              You race a ghost <b>1×</b>
            </div>
          </div>
          <Link className="fx-more" href={"/features#league" as Route}>
            How the weekly league works <Arrow />
          </Link>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead title="Questions students ask about Duel" />
          <Faq items={FAQ} />
        </div>
      </section>

      <Close
        title="Who do you want"
        accent="to beat first?"
        text="Your first duel is free. No card needed."
        href="/signup"
        cta="Start free"
      />
    </>
  );
}
