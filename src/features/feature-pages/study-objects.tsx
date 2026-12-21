/* The drawings that explain Study Mode and smart notes. Used by
   /features/smart-notes, /features/study-mode, /features and the homepage.
   Every question, year and drawing here is real: the questions are JAMB's
   own words and the drawings come out of the notes themselves
   (public/note-art, copied from content-pipeline/notes/figures). */

/** Five real papers that test one idea, and the fact in the note that answers them. */
const TENSION_QUESTIONS: { year: number; before: string; mark: string; after: string }[] = [
  { year: 1989, before: "When the ", mark: "tension in a sonometer wire is doubled", after: ", the ratio of the new frequency to the initial frequency is" },
  { year: 2000, before: "A sonometer wire is vibrating at frequency f₀. If the ", mark: "tension in the wire is doubled", after: "…" },
  { year: 2007, before: "The fundamental frequency of a plucked wire ", mark: "under a tension of 400N", after: " is 250Hz…" },
  { year: 2011, before: "A length of wire has a frequency of 225Hz when ", mark: "stretched by a force of 225N", after: "…" },
  { year: 2024, before: "…what is the new frequency when the ", mark: "tension is four times the original", after: "?" },
];

export function FromQuestions() {
  return (
    <figure className="fq" aria-label="Five JAMB Physics questions from different years test the same idea. One fact in the smart note answers all five.">
      <ol className="fq-strips">
        {TENSION_QUESTIONS.map((q) => (
          <li key={q.year}>
            <b>{q.year}</b>
            <span>
              {q.before}
              <mark>{q.mark}</mark>
              {q.after}
            </span>
          </li>
        ))}
      </ol>
      <div className="fq-fact">
        <span>One fact in the note</span>
        <b>Tighter string, higher note</b>
        <p className="fq-eq">
          f ∝ √T
        </p>
        <p>To double the note, you need four times the tension.</p>
      </div>
      <figcaption>Five JAMB papers, one idea.</figcaption>
    </figure>
  );
}

type Opt = { text: string; state?: "bad" | "good" };

export function MiniQuestion({ source, words, options }: { source: string; words: string; options: Opt[] }) {
  return (
    <div className="ml-q">
      <small>{source}</small>
      <p>{words}</p>
      <ol>
        {options.map((option, i) => (
          <li key={option.text} className={option.state}>
            <b>{"ABCD"[i]}</b>
            <span>{option.text}</span>
            {option.state === "bad" ? <em>Your pick</em> : null}
            {option.state === "good" ? <em>Right</em> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** A miss, the card that teaches it, then the same idea from another year. */
export function MissLoop() {
  return (
    <ol className="ml" aria-label="How Study Mode turns a wrong answer into a right one">
      <li>
        <h3>You miss one</h3>
        <MiniQuestion
          source="JAMB 2000 Physics"
          words="A sonometer wire is vibrating at frequency f₀. If the tension in the wire is doubled while the length and the mass per unit length are kept constant, the new frequency of vibration is"
          options={[{ text: "f₀/2" }, { text: "2f₀", state: "bad" }, { text: "f₀/√2" }, { text: "f₀√2", state: "good" }]}
        />
      </li>
      <li className="mid">
        <h3>The note shows you why</h3>
        <div className="ml-card">
          <small>Where people slip</small>
          <b>Double the tension doesn&apos;t double the note</b>
          <p className="ml-eq">f ∝ √T</p>
          <p>
            The tension sits under a square root. Two times the tension gives √2, about <strong>1.41 times</strong> the
            note.
          </p>
          <div className="ml-bars" aria-hidden="true">
            <span style={{ ["--w" as string]: "100%" }}>tension × 2</span>
            <span style={{ ["--w" as string]: "70.5%" }}>note × 1.41</span>
          </div>
        </div>
      </li>
      <li>
        <h3>You get the next one</h3>
        <MiniQuestion
          source="JAMB 1989 Physics"
          words="When the tension in a sonometer wire is doubled, the ratio of the new frequency to the initial frequency is"
          options={[{ text: "1/√2" }, { text: "1/2" }, { text: "√2", state: "good" }, { text: "2" }]}
        />
      </li>
    </ol>
  );
}

export const LEVELS = [
  { name: "New", text: "You haven't worked on this topic yet." },
  { name: "Learning", text: "You've passed the short check at the end of its note." },
  { name: "Solid", text: "You keep getting its past questions right in practice." },
  { name: "Mastered", text: "The questions come back days later and you still get them." },
] as const;

export function Levels() {
  return (
    <ol className="lv">
      {LEVELS.map((level, i) => (
        <li key={level.name}>
          <div className="lv-bar" aria-hidden="true">
            {[0, 1, 2].map((n) => (
              <i key={n} className={n < i ? "on" : undefined} />
            ))}
          </div>
          <h3>{level.name}</h3>
          <p>{level.text}</p>
        </li>
      ))}
    </ol>
  );
}

export type Art = { file: string; w: number; h: number; subject: "physics" | "chemistry" | "biology" | "english"; title: string; alt: string };

export const NOTE_ART: readonly Art[] = [
  { file: "heart-section", w: 400, h: 350, subject: "biology", title: "Inside the heart", alt: "The heart cut open, with its four chambers, valves and the blood vessels that join it" },
  { file: "string-harmonics", w: 340, h: 226, subject: "physics", title: "Harmonics and overtones", alt: "A string swinging in 1, 2, 3 and 4 loops, with the harmonic, overtone and frequency of each" },
  { file: "faraday-road", w: 360, h: 372, subject: "chemistry", title: "From current to mass", alt: "The steps from current and time to charge, faradays, moles and mass, and back again" },
  { file: "concord-who", w: 360, h: 152, subject: "english", title: "“One of my friends who…”", alt: "In 'One of my friends who live here is ill', who live goes with friends and is goes with One" },
  { file: "circulation-loops", w: 360, h: 364, subject: "biology", title: "Two loops of blood", alt: "Blood goes from the heart to the lungs and back, then from the heart to the body and back" },
  { file: "power-rating", w: 360, h: 274, subject: "physics", title: "What 240 V, 60 W tells you", alt: "A bulb marked 240 V 60 W, and how to find its current and resistance" },
  { file: "conditionals-ladder", w: 360, h: 226, subject: "english", title: "If it rains, if it rained", alt: "Three kinds of conditional sentence: real, unreal now and unreal past" },
  { file: "cells-labelled", w: 360, h: 420, subject: "biology", title: "Plant cell, animal cell", alt: "A plant cell and an animal cell with their parts labelled" },
  { file: "half-squares", w: 340, h: 206, subject: "physics", title: "Half, and half again", alt: "Eight squares halving at each half-life: four left, then two, then one" },
];

export function ArtTile({ art, className = "" }: { art: Art; className?: string }) {
  return (
    <figure className={`art s-${art.subject} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- an SVG drawing, nothing to optimise */}
      <img src={`/note-art/${art.file}.svg`} alt={art.alt} width={art.w} height={art.h} loading="lazy" decoding="async" />
      <figcaption>{art.title}</figcaption>
    </figure>
  );
}

export function ArtWall() {
  return (
    <div className="wall">
      {NOTE_ART.map((art) => (
        <ArtTile key={art.file} art={art} />
      ))}
    </div>
  );
}
