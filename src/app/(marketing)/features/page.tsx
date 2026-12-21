import type { Metadata, Route } from "next";
import Link from "next/link";

import { JsonLdScript } from "@/components/seo/json-ld-script";
import { Arrow, Close, Crumbs, SectionHead } from "@/features/exam-pages/parts";
import { VideoPoster, VideoPosters } from "@/features/feature-pages/parts";
import { MiniQuestion } from "@/features/feature-pages/study-objects";
import { DuelRace, DuelSlip } from "@/features/landing/duel-objects";
import { getPublicAppUrl } from "@/lib/env/server";
import { FEATURES, feature } from "@/lib/seo/features";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { publicPageMeta } from "@/lib/seo/page-meta";
import { VIDEO_LESSONS, videoLesson } from "@/lib/seo/video-lessons";

const TITLE = "StudyBond Features: Topic Practice, Smart Notes, CBT, Duels";
const DESCRIPTION =
  "Everything StudyBond does for JAMB and UI Post-UTME students: timed past-question papers, practice topic by topic, smart notes, explained answers, video lessons, live duels and a weekly league, and which parts are free.";

export function generateMetadata(): Metadata {
  return publicPageMeta({
    appUrl: getPublicAppUrl(),
    path: "/features",
    title: TITLE,
    description: DESCRIPTION,
    ogTitle: "What StudyBond does",
    ogText: "Learn a topic, sit the paper, race a friend. All on real past questions.",
  });
}

/** One feature: its words from features.ts, and the thing itself drawn beside them. */
function Tile({ id, look = "", children }: { id: string; look?: string; children: React.ReactNode }) {
  const item = feature(id);
  return (
    <section id={id} className={`bt ${look}`}>
      <div className="bt-t">
        <h3>{item.name}</h3>
        <p>{item.text}</p>
        <p className="bt-who">
          <b>{item.who}.</b> {item.whoNote}
        </p>
        {item.href ? (
          <Link className="fx-more" href={item.href as Route}>
            {item.linkText} <Arrow />
          </Link>
        ) : null}
      </div>
      <div className="bt-o">{children}</div>
    </section>
  );
}

const TICK = (
  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export default function FeaturesPage() {
  const appUrl = getPublicAppUrl();

  return (
    <>
      <JsonLdScript
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "StudyBond",
          url: appUrl,
          applicationCategory: "EducationalApplication",
          operatingSystem: "Any (web browser)",
          description: DESCRIPTION,
          featureList: FEATURES.map((item) => `${item.name}: ${item.text}`),
        }}
      />
      <JsonLdScript
        data={breadcrumbJsonLd([
          { name: "Home", url: appUrl },
          { name: "Features", url: `${appUrl}/features` },
        ])}
      />
      <div className="wrap">
        <Crumbs trail={[{ href: "/", label: "Home" }, { label: "Features" }]} />
        <header className="op">
          <div>
            <h1>
              Learn it. <br />
              Sit it. <br />
              <em>Come back tomorrow.</em>
            </h1>
            <p className="op-lede">
              Everything on StudyBond is built on <b>real past questions</b>, for the JAMB UTME and the University of
              Ibadan Post-UTME. Here is all of it, and what is free.
            </p>
            <div className="xp-cta">
              <Link className="btn btn-p" href="/signup">
                Start free
              </Link>
              <a className="btn btn-s" href="#who-gets-what">
                Free or premium?
              </a>
            </div>
          </div>
          <div className="col">
            <MiniQuestion
              source="JAMB 1989 Physics"
              words="When the tension in a sonometer wire is doubled, the ratio of the new frequency to the initial frequency is"
              options={[{ text: "1/√2" }, { text: "1/2" }, { text: "√2", state: "good" }, { text: "2" }]}
            />
            <VideoPoster video={videoLesson("tyre-pressure-and-temperature")!} />
            <DuelSlip />
          </div>
        </header>

        <div style={{ paddingBottom: 72 }}>
          <h2 className="big">Learn it</h2>
          <div className="bento">
            <Tile id="study-mode" look="cream w4">
              <div className="tags" aria-label="Some JAMB topics">
                {["Gas laws", "Heredity", "Concord", "Probability", "Electrolysis", "Demand and supply", "Federalism", "Waves", "Mole concept", "Question tags"].map((topic, i) => (
                  <span key={topic} className={i === 2 ? "on" : undefined}>
                    {topic}
                  </span>
                ))}
              </div>
            </Tile>
            <Tile id="explanations" look="w2c green">
              <div className="saved">
                <span>
                  You picked <b>2f₀</b>
                </span>
                <span>
                  Right answer <b>f₀√2</b>
                </span>
                <span>
                  Why <b>f ∝ √T</b>
                </span>
              </div>
            </Tile>
            <Tile id="smart-notes" look="violet row w6">
              {/* eslint-disable-next-line @next/next/no-img-element -- an SVG drawing, nothing to optimise */}
              <img src="/note-art/heart-section.svg" alt="A drawing from the smart note on the heart, with its chambers, valves and vessels labelled" width={400} height={350} loading="lazy" style={{ width: "100%", height: "auto" }} />
            </Tile>
            <Tile id="videos" look="w4">
              <VideoPosters videos={["nigerian-flag-in-yellow-light", "what-is-rust-made-of", "question-tags"].flatMap((slug) => VIDEO_LESSONS.filter((v) => v.slug === slug))} />
            </Tile>
            <Tile id="words" look="amber w2c">
              <p className="bigclock" style={{ fontSize: 46, lineHeight: 1 }}>
                neck and neck
                <small>Level with each other in a race. An idiom from a real UTME English paper.</small>
              </p>
            </Tile>
          </div>
        </div>

        <div style={{ paddingBottom: 72 }}>
          <h2 className="big">Sit it</h2>
          <div className="bento">
            <Tile id="exams" look="amber row w6">
              <p className="bigclock">
                2:00:00
                <small>4 papers, 180 questions, one clock. The JAMB UTME as it really is.</small>
              </p>
            </Tile>
            <Tile id="report-card">
              <div className="report" aria-label="Example report card">
                <div className="rp-row"><i className="dot" style={{ width: 10, height: 10, background: "#a78bfa" }} /><b>Physics<small>10 papers</small></b><span className="avg">58%</span><span className="grade gC">C5</span><span className="trend up">+7</span></div>
                <div className="rp-row"><i className="dot" style={{ width: 10, height: 10, background: "#2dd4bf" }} /><b>Chemistry<small>8 papers</small></b><span className="avg">47%</span><span className="grade gD">D7</span><span className="trend down">−3</span></div>
                <div className="rp-row"><i className="dot" style={{ width: 10, height: 10, background: "#4ade80" }} /><b>Biology<small>10 papers</small></b><span className="avg">71%</span><span className="grade gA">B2</span><span className="trend up">+2</span></div>
              </div>
            </Tile>
            <Tile id="network" look="green">
              <div className="saved">
                <span>
                  Network <b>Off</b>
                </span>
                <span>
                  Your answers <b>Saved on this phone</b>
                </span>
                <span>
                  When you&apos;re back online <b>Send your paper</b>
                </span>
              </div>
            </Tile>
          </div>
        </div>

        <div style={{ paddingBottom: 88 }}>
          <h2 className="big">Come back tomorrow</h2>
          <div className="bento">
            <Tile id="duel" look="split row w6">
              <DuelRace />
            </Tile>
            <Tile id="league">
              <div className="board">
                <div className="bd-h"><b>JAMB League</b><span>An example week</span></div>
                <div className="mr"><span className="rk">1</span><span>Chiamaka O.</span><span className="sp">2,480<small>SP</small></span></div>
                <div className="mr"><span className="rk">2</span><span>Ibrahim S.</span><span className="sp">2,365<small>SP</small></span></div>
                <div className="mr me"><span className="rk">14</span><span>You</span><span className="sp">1,395<small>SP</small></span></div>
              </div>
            </Tile>
            <Tile id="daily-challenge" look="cream">
              <p className="bigclock">
                3:00
                <small>minutes, one question from each of your subjects</small>
              </p>
            </Tile>
            <Tile id="streak" look="row w6">
              <div className="week">
                {["M", "T", "W", "T", "F", "S", "S"].map((day, i) => (
                  <div className="wd" key={i}>
                    <span className="wm on">{TICK}</span>
                    {day}
                  </div>
                ))}
              </div>
            </Tile>
          </div>
        </div>
      </div>

      <section className="sec" id="who-gets-what">
        <div className="wrap">
          <SectionHead title="Free or premium?">
            Premium is paid for one exam at a time.{" "}
            <Link href="/#pricing" style={{ textDecoration: "underline" }}>
              See the prices
            </Link>
            .
          </SectionHead>
          <table className="xp-table">
            <thead>
              <tr>
                <th scope="col">Feature</th>
                <th scope="col">Who gets it</th>
              </tr>
            </thead>
            <tbody>
              {FEATURES.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>
                    <b style={{ color: "var(--ink)" }}>{item.who}.</b> {item.whoNote}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Close
        title="The best way to see it"
        accent="is to sit one paper."
        text="Your first full paper is free, with up to 3 tries. No card needed."
        href="/signup"
        cta="Start free"
      />
    </>
  );
}
