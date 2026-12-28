import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";

import { JsonLdScript } from "@/components/seo/json-ld-script";
import { JourneyChart } from "@/features/exam-pages/journey-chart";
import { Close, Crumbs, Faq, SectionHead, Tick } from "@/features/exam-pages/parts";
import "@/features/exam-pages/novel-page.css";
import { getPublicAppUrl } from "@/lib/env/server";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo/json-ld";
import {
  NOVEL,
  NOVEL_CAST,
  NOVEL_CHAPTERS,
  NOVEL_FACTS,
  NOVEL_FAQ,
  NOVEL_JOURNEY,
  NOVEL_PLACES,
  NOVEL_QUESTION_KINDS,
  NOVEL_STYLE,
  NOVEL_THEMES,
  NOVEL_TIPS,
} from "@/lib/seo/novel-content";

const PATH = `/jamb/${NOVEL.slug}`;
const TITLE = "Wounds to Wings Summary, Characters and Themes";
const DESCRIPTION =
  "Wounds to Wings by Samuel Adekoya, the JAMB 2027 UTME novel: a chapter-by-chapter summary, the characters, themes, setting and style, and how JAMB tests it.";

export async function generateMetadata(): Promise<Metadata> {
  const appUrl = getPublicAppUrl();
  const ogUrl = `${appUrl}/api/og?title=${encodeURIComponent("Wounds to Wings: the JAMB 2027 novel")}&desc=${encodeURIComponent("Chapter-by-chapter summary, characters and themes.")}`;
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: `${appUrl}${PATH}` },
    keywords: [
      "wounds to wings",
      "wounds to wings summary",
      "wounds to wings by samuel adekoya",
      "wounds to wings jamb",
      "wounds to wings characters",
      "wounds to wings themes",
      "wounds to wings chapter summary",
      "jamb novel 2027",
      "jamb 2027 recommended novel",
      "utme 2027 novel",
      "jamb use of english novel",
    ],
    openGraph: {
      title: `${TITLE} — StudyBond`,
      description: DESCRIPTION,
      url: `${appUrl}${PATH}`,
      images: [{ url: ogUrl, width: 1200, height: 630, alt: "Wounds to Wings: the JAMB 2027 novel" }],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${TITLE} — StudyBond`,
      description: "The JAMB 2027 novel, chapter by chapter: summary, characters, themes and style.",
      images: [ogUrl],
    },
  };
}

function bookJsonLd(appUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Book",
    name: NOVEL.title,
    alternateName: `${NOVEL.title}: ${NOVEL.subtitle}`,
    author: { "@type": "Person", name: NOVEL.author },
    publisher: { "@type": "Organization", name: NOVEL.publisher },
    inLanguage: "en",
    bookFormat: "https://schema.org/Paperback",
    genre: "Novel",
    url: `${appUrl}${PATH}`,
  };
}

export default function WoundsToWingsPage() {
  const appUrl = getPublicAppUrl();

  return (
    <>
      <JsonLdScript data={bookJsonLd(appUrl)} />
      <JsonLdScript
        data={{
          ...articleJsonLd({
            title: TITLE,
            description: DESCRIPTION,
            url: `${appUrl}${PATH}`,
            datePublished: NOVEL.datePublished,
            dateModified: NOVEL.dateModified,
            appUrl,
          }),
          about: { "@type": "Book", name: NOVEL.title, author: { "@type": "Person", name: NOVEL.author } },
        }}
      />
      <JsonLdScript data={faqJsonLd(NOVEL_FAQ)} />
      <JsonLdScript
        data={breadcrumbJsonLd([
          { name: "Home", url: appUrl },
          { name: "JAMB UTME", url: `${appUrl}/jamb` },
          { name: "Use of English", url: `${appUrl}/jamb/english` },
          { name: NOVEL.title, url: `${appUrl}${PATH}` },
        ])}
      />

      {/* ── Hero: the words, and the book's reading card ── */}
      <div className="wrap">
        <Crumbs
          trail={[
            { href: "/", label: "Home" },
            { href: "/jamb", label: "JAMB UTME" },
            { href: "/jamb/english", label: "Use of English" },
            { label: NOVEL.title },
          ]}
        />
        <header className="xp-hero nv-hero">
          <div>
            <h1>
              Wounds to Wings: <em>summary, characters and themes</em>
            </h1>
            <p className="xp-lede">
              <b>Wounds to Wings</b> by Samuel Adekoya is the novel JAMB has set for Use of English in the{" "}
              <b>2027 UTME</b>. Here is the whole story, chapter by chapter, with the people in it, what it is really
              about, and how the writer tells it. Read the book itself first. Then use this page to revise.
            </p>
            <p className="nv-ours">
              Our JAMB English papers now include practice questions we wrote on Wounds to Wings, with every answer
              explained.
            </p>
            <div className="xp-cta">
              <a className="btn btn-p" href="#chapters">
                Read the chapter summaries
              </a>
              <Link className="btn btn-s" href={"/signup?board=JAMB" as Route}>
                Practise JAMB English free
              </Link>
            </div>
            <p className="xp-hand">The 2027 UTME novel</p>
          </div>

          <div className="nv-cards">
            <div className="nv-card nv-card-back" aria-hidden="true" />
            <article className="nv-card" aria-label="About the book">
              <div className="nv-card-top">
                <span>Use of English</span>
                <span>Reading text, 2027</span>
              </div>
              <h2 className="nv-card-title">
                Wounds to Wings
                <small>{NOVEL.subtitle}</small>
              </h2>
              <dl className="nv-card-rows">
                {NOVEL_FACTS.filter((fact) => fact.label !== "Subtitle").map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
              <span className="nv-card-hole" aria-hidden="true" />
            </article>
          </div>
        </header>
      </div>

      {/* ── The story in brief, and Ade's ups and downs ── */}
      <section className="sec">
        <div className="wrap nv-brief">
          <div>
            <SectionHead title="The story in brief" />
            <div className="xp-prose">
              <p>
                <b>Ade</b> has just passed WAEC with eight A&apos;s when his father dies suddenly. He goes to live with
                his uncle&apos;s family, where his aunt makes his life hard. He hawks on the street, holds on to his
                dream of becoming an eye doctor, and is finally thrown out over drugs he knows nothing about.
              </p>
              <p>
                Alone and hungry, he turns down his old friend <b>Jerry</b>&apos;s offer to join a gang of robbers.
                By chance he records a confession that frees an innocent woman, <b>Mrs Bunmi</b>, from a murder trial.
                She adopts him, and he becomes an eye surgeon. In the end, he gives the aunt who sent him away her
                sight back.
              </p>
              <p>
                The title says it all. Ade&apos;s <b>wounds</b> become his <b>wings</b>: the pain is what makes him
                rise.
              </p>
            </div>
          </div>
          <JourneyChart points={NOVEL_JOURNEY} />
        </div>
      </section>

      {/* ── Chapter by chapter ── */}
      <section className="sec" id="chapters" style={{ scrollMarginTop: 16 }}>
        <div className="wrap">
          <SectionHead title="Wounds to Wings, chapter by chapter">
            All 11 chapters, in order. Open a chapter to read what happens and what to remember from it.
          </SectionHead>
          <ol className="nv-chapters">
            {NOVEL_CHAPTERS.map((chapter) => (
              <li key={chapter.n}>
                <details>
                  <summary>
                    <span className="nv-ch-n">{String(chapter.n).padStart(2, "0")}</span>
                    <span className="nv-ch-h">
                      <b>{chapter.title}</b>
                      <small>{chapter.hook}</small>
                    </span>
                    <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </summary>
                  <div className="nv-ch-body">
                    <div className="xp-prose">
                      {chapter.summary.map((para) => (
                        <p key={para.slice(0, 24)}>{para}</p>
                      ))}
                    </div>
                    <aside className="nv-ch-note">
                      <p className="nv-ch-note-h">Remember</p>
                      <ul>
                        {chapter.remember.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    </aside>
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Who's who ── */}
      <section className="sec">
        <div className="wrap">
          <SectionHead title="The characters">
            Who is who in Wounds to Wings, and what each one does in Ade&apos;s story.
          </SectionHead>
          <div className="nv-cast">
            {NOVEL_CAST.map((group) => (
              <div key={group.group} className="nv-cast-group">
                <h3>{group.group}</h3>
                <dl>
                  {group.people.map((person) => (
                    <div key={person.name}>
                      <dt>{person.name}</dt>
                      <dd>{person.role}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          <p className="nv-foil">
            <b>Ade and Jerry.</b> The two boys start in the same place: classmates, best friends, both talented. When life
            gets hard, Jerry takes the shortcut and Ade refuses it. That makes Jerry Ade&apos;s <i>foil</i>, a character
            whose choices show up the hero&apos;s by contrast.
          </p>
        </div>
      </section>

      {/* ── Themes ── */}
      <section className="sec">
        <div className="wrap">
          <SectionHead title="The themes">
            What the novel is really about. Each theme comes with where you see it, so you can find it again in the
            book.
          </SectionHead>
          <ul className="nv-themes">
            {NOVEL_THEMES.map((theme, i) => (
              <li key={theme.name} className={i === 0 ? "nv-theme-main" : undefined}>
                <h3>{theme.name}</h3>
                <p>{theme.text}</p>
                <p className="nv-where">
                  <span>Where:</span> {theme.where}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Style and language ── */}
      <section className="sec">
        <div className="wrap">
          <SectionHead title="How the story is told">
            The narrative techniques and figures of speech worth knowing, with a line from the book for each figure.
          </SectionHead>
          <div className="nv-style">
            <ul className="nv-tech">
              {NOVEL_STYLE.filter((item) => !item.line).map((item) => (
                <li key={item.name}>
                  <h3>{item.name}</h3>
                  <p>{item.text}</p>
                </li>
              ))}
            </ul>
            <ul className="nv-lines">
              {NOVEL_STYLE.filter((item) => item.line).map((item) => (
                <li key={item.name}>
                  <blockquote>&ldquo;{item.line}&rdquo;</blockquote>
                  <p>
                    <b>{item.name}.</b> {item.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Setting ── */}
      <section className="sec">
        <div className="wrap two">
          <div>
            <SectionHead title="The setting" />
            <div className="xp-prose">
              <p>
                The novel is set in <b>Nigeria, in the present day</b>. No city is ever named, so read the clues: mobile
                phones and laptops, prices in naira, WAEC, the NDLEA, and characters who are Yoruba, Igbo and Hausa
                living side by side.
              </p>
              <p>
                The story moves through a few key places. Most of them stand for a stage in Ade&apos;s journey, from the
                hospital where he loses his father to the hospital where he heals.
              </p>
            </div>
          </div>
          <div className="xp-notice">
            <h3>
              Places in the story<small>In the order Ade meets them</small>
            </h3>
            <ol className="nv-places">
              {NOVEL_PLACES.map((row) => (
                <li key={row.place}>
                  <b>{row.place}</b>
                  <span>{row.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ── In the exam ── */}
      <section className="sec">
        <div className="wrap">
          <SectionHead title="How JAMB asks about the novel">
            The novel is part of the Use of English paper, which every UTME candidate writes.
          </SectionHead>
          <div className="nv-exam">
            <div className="xp-notice">
              <h3>
                In the exam<small>2027 UTME</small>
              </h3>
              <div className="lines">
                <p className="ln">
                  Paper<b>Use of English</b>
                </p>
                <p className="ln">
                  Part<b>The first part, with the passages</b>
                </p>
                <p className="ln">
                  Questions<b>Usually about 10 of the 60</b>
                </p>
              </div>
              <p className="xp-note">
                The rest of the paper is laid out on our <Link href="/jamb/english">JAMB Use of English page</Link>.
              </p>
              <p className="xp-note">
                On StudyBond, your JAMB English papers include questions we wrote on the book, marked as ours, with
                every answer explained. JAMB has not set any questions on it yet. You can leave them out before you
                start a paper.
              </p>
            </div>
            <div>
              <h3 className="nv-h3">What the questions ask about</h3>
              <ul className="ticks nv-ticks">
                {NOVEL_QUESTION_KINDS.map((kind) => (
                  <li key={kind}>
                    <Tick />
                    <span>{kind}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="nv-h3">How to prepare</h3>
              <ol className="nv-tips">
                {NOVEL_TIPS.map((tip, i) => (
                  <li key={tip}>
                    <i>{i + 1}</i>
                    <span>{tip}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* ── The author ── */}
      <section className="sec">
        <div className="wrap">
          <div className="nv-author">
            <SectionHead title="About the author" />
            <div className="xp-prose">
              <p>
                <b>Samuel Adekoya</b> is a writer and a registered nurse. He went to secondary school in Ijebu-Igbo,
                Ogun State, and trained as a nurse at the FCT College of Nursing Sciences, Gwagwalada. Wounds to Wings
                is his first book. It is published by {NOVEL.publisher}.
              </p>
              <p>
                It shows in the story. Ade&apos;s world is full of nurses, doctors and hospitals, and the medical details,
                from the cause of his father&apos;s death to Mrs Deji&apos;s eye surgery, are written by someone who
                knows them.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="sec">
        <div className="wrap">
          <SectionHead title="Questions students ask about Wounds to Wings" />
          {/* The FAQ block draws **bold** and links; the *italics* used for the JSON-LD are dropped here. */}
          <Faq items={NOVEL_FAQ.map((item) => ({ ...item, answer: item.answer.replace(/(?<!\*)\*(?!\*)([^*]+?)\*(?!\*)/g, "$1") }))} />
        </div>
      </section>

      <Close
        title="Know the book."
        accent="Then practise the paper."
        text="Real past UTME questions and our own questions on Wounds to Wings, on a screen built like the exam. Every answer explained. Free to start."
        href="/signup?board=JAMB"
        cta="Start your free JAMB paper"
      />
    </>
  );
}

