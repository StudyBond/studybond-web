"use client";

import { useState } from "react";

/* A real smart note you can turn through: six cards out of "Notes from a
   stretched string" (Physics). All six are in the page's HTML and only
   hidden, so crawlers read the whole thing. */

function loopPath(loops: number, sign: 1 | -1) {
  const steps = loops * 24;
  const height = 40 / Math.sqrt(loops);
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const x = 10 + (280 * i) / steps;
    const y = sign * height * Math.sin((Math.PI * loops * i) / steps);
    d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${(-y).toFixed(1)}`;
  }
  return d;
}

const PATHS = [1, 2, 3, 4].map((n) => ({ up: loopPath(n, 1), down: loopPath(n, -1) }));
const ORDINAL = ["1st", "2nd", "3rd", "4th"];

function StringLab() {
  const [loops, setLoops] = useState(1);
  const path = PATHS[loops - 1];
  return (
    <div className="lab">
      <svg viewBox="0 -50 300 100" role="img" aria-label={`A string swinging in ${loops} ${loops === 1 ? "loop" : "loops"}`}>
        <path d={path.down} className="lab-ghost" />
        <path d={path.up} className="lab-ghost" />
        <path key={loops} d={path.up} className="lab-string" style={{ animationDuration: `${1.5 / loops}s` }} />
        {Array.from({ length: loops + 1 }, (_, i) => (
          <circle key={i} cx={10 + (280 * i) / loops} cy={0} r={i === 0 || i === loops ? 5 : 3.5} className="lab-node" />
        ))}
      </svg>
      <div className="lab-pick" role="group" aria-label="Number of loops">
        {[1, 2, 3, 4].map((n) => (
          <button key={n} type="button" aria-pressed={loops === n} onClick={() => setLoops(n)}>
            {n}
          </button>
        ))}
        <span>
          {loops === 1 ? "loop" : "loops"}: {ORDINAL[loops - 1]} harmonic, <b>{loops === 1 ? "f, the fundamental" : `${loops}f`}</b>
        </span>
      </div>
    </div>
  );
}

const CHECK = {
  words: "The lowest note emitted by a stretched string has a frequency of 40Hz. How many overtones are there between 40Hz and 180 Hz?",
  options: ["4", "3", "2", "1"],
  key: 1,
  why: "The notes go up in 40s: 80, 120 and 160 Hz fit. The next one, 200 Hz, is too high. So there are 3.",
};

function CheckCard() {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <>
      <p className="nd-src">JAMB 1999 Physics</p>
      <p className="nd-ask">{CHECK.words}</p>
      <div className="nd-opts">
        {CHECK.options.map((option, i) => {
          const cls = picked === null ? "" : i === CHECK.key ? "good" : i === picked ? "bad" : "dim";
          return (
            <button key={option} type="button" className={cls} disabled={picked !== null} onClick={() => setPicked(i)}>
              <b>{"ABCD"[i]}</b> {option}
            </button>
          );
        })}
      </div>
      <p className="nd-why" hidden={picked === null} aria-live="polite">
        {picked === CHECK.key ? <b>Right. </b> : <b className="no">Not this one. </b>}
        {CHECK.why}
      </p>
    </>
  );
}

const CARDS: { tab: string; title: string; body: React.ReactNode }[] = [
  {
    tab: "Start here",
    title: "Pluck a string and it swings in loops",
    body: (
      <>
        <StringLab />
        <p>
          The ends can&apos;t move, so they are always still points, called <b>nodes</b>. The middle of each loop swings
          most. Tap a number to change the loops.
        </p>
      </>
    ),
  },
  {
    tab: "Words",
    title: "Words you need",
    body: (
      <dl className="nd-words">
        <dt>Frequency, f</dt>
        <dd>
          Vibrations each second <i>hertz (Hz)</i>
        </dd>
        <dt>Wavelength, λ</dt>
        <dd>
          One whole wave: two loops <i>metre (m)</i>
        </dd>
        <dt>Tension, T</dt>
        <dd>
          How tightly the string is pulled <i>newton (N)</i>
        </dd>
        <dt>Fundamental</dt>
        <dd>The lowest note the string gives: one loop</dd>
      </dl>
    ),
  },
  {
    tab: "Fact",
    title: "Tighter string, higher note",
    body: (
      <>
        <p className="nd-eq">f ∝ √T</p>
        <p>
          Pull the string tighter and the note goes up, but more slowly than the tension. To double f, you need 2 × 2 ={" "}
          <b>4 times</b> the tension.
        </p>
        <p className="nd-years">
          <span>Past questions it answers</span>
          {[1979, 1989, 1990, 1993, 1997, 2000, 2007, 2011, 2024].map((year) => (
            <i key={year}>{year}</i>
          ))}
        </p>
      </>
    ),
  },
  {
    tab: "Example",
    title: "Worked from a real question",
    body: (
      <>
        <p className="nd-src">JAMB 2007</p>
        <p className="nd-ask">A wire gives 250 Hz at a tension of 400 N. What tension gives 500 Hz?</p>
        <ol className="nd-steps">
          <li>The frequency doubles: 500 ÷ 250 = 2</li>
          <li>Square it: the tension must go up 2² = 4 times</li>
          <li>
            T = 4 × 400 = <b>1 600 N</b>
          </li>
        </ol>
      </>
    ),
  },
  {
    tab: "Slip",
    title: "Overtone numbers run one behind",
    body: (
      <>
        <div className="nd-trap">
          <p>
            <s>2nd overtone = 2 loops</s>
          </p>
          <p>
            <b>2nd overtone = 3 loops</b>
          </p>
        </div>
        <p>
          The 1st overtone is the 2nd harmonic, the 2nd overtone is the 3rd, and so on. Count the loops before you work
          out λ. One of JAMB&apos;s wrong options in 2001 was made from this slip.
        </p>
      </>
    ),
  },
  { tab: "Check", title: "Now you", body: <CheckCard /> },
];

export function NoteDeck() {
  const [at, setAt] = useState(0);
  return (
    <div className="nd" role="group" aria-label="A smart note you can try: Notes from a stretched string">
      <div className="nd-top">
        <span>Physics</span>
        <b>Notes from a stretched string</b>
      </div>
      <div className="nd-tabs" role="tablist" aria-label="Cards">
        {CARDS.map((card, i) => (
          <button key={card.tab} type="button" role="tab" aria-selected={i === at} className={i < at ? "done" : undefined} onClick={() => setAt(i)}>
            {card.tab}
          </button>
        ))}
      </div>
      <div className="nd-cards">
        {CARDS.map((card, i) => (
          <section key={card.tab} className={i === at ? "nd-card on" : "nd-card"} aria-hidden={i !== at} inert={i !== at}>
            <h3>{card.title}</h3>
            {card.body}
          </section>
        ))}
      </div>
      <div className="nd-nav">
        <button type="button" className="btn btn-s" disabled={at === 0} onClick={() => setAt(at - 1)}>
          Back
        </button>
        <button type="button" className="btn btn-p" onClick={() => setAt(at === CARDS.length - 1 ? 0 : at + 1)}>
          {at === CARDS.length - 1 ? "Start again" : "Next"}
        </button>
      </div>
    </div>
  );
}
