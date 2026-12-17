"use client";

import { useState } from "react";

import type { JambSample } from "@/lib/seo/jamb-content";

/* Real past questions on a drawing of the exam screen, like the homepage
   demo: pick an answer, submit, read our explanation. With more than one
   subject, a tab per subject sits in the rail. Every question and every
   explanation is in the page's HTML (only hidden), so search engines and
   AI tools read them all. Nothing is sent anywhere. */

const LETTERS = ["A", "B", "C", "D", "E"];

export type ScreenItem = { key: string; label: string; color: string; sample: JambSample };

function Check() {
  return (
    <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function Cross() {
  return (
    <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

function Question({ item, shown }: { item: ScreenItem; shown: boolean }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const { sample } = item;
  const right = picked === sample.answer;
  const answerText = sample.options[LETTERS.indexOf(sample.answer)];

  return (
    <div className="qa" hidden={!shown}>
      <p className="qa-h">
        <b style={{ color: item.color }}>{item.label}</b> · {sample.source}
      </p>
      {sample.instruction ? <p className="qa-inst">{sample.instruction}</p> : null}
      <p className="qa-stem">{sample.question}</p>
      <div className="xopts" role="radiogroup" aria-label="Options">
        {sample.options.map((option, i) => {
          const letter = LETTERS[i];
          let cls = "xopt";
          let tag: React.ReactNode = null;
          if (!submitted) {
            if (picked === letter) cls += " sel";
          } else if (letter === sample.answer) {
            cls += " good";
            tag = (
              <em>
                <Check /> Right
              </em>
            );
          } else if (letter === picked) {
            cls += " bad";
            tag = (
              <em>
                <Cross /> Your pick
              </em>
            );
          } else {
            cls += " dim";
          }
          return (
            <button
              key={letter}
              type="button"
              role="radio"
              aria-checked={picked === letter}
              className={cls}
              disabled={submitted}
              onClick={() => setPicked(letter)}
            >
              <b>{letter}</b>
              {option}
              {tag}
            </button>
          );
        })}
      </div>
      {!submitted ? (
        <div className="qa-go">
          <span>Pick an answer, then submit.</span>
          <button type="button" className="btn btn-p btn-sm" disabled={!picked} onClick={() => setSubmitted(true)}>
            Submit
          </button>
        </div>
      ) : null}
      <div className="ex" hidden={!submitted}>
        <h3>{submitted ? (right ? "Right. Here is why it works." : "Not this time. Here is why.") : "The answer and why"}</h3>
        <p className="ex-ans">
          The answer is {sample.answer}, {answerText}.
        </p>
        {sample.explanation.split("\n\n").map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <div>
          <button
            type="button"
            className="again"
            onClick={() => {
              setSubmitted(false);
              setPicked(null);
            }}
          >
            Try it again
          </button>
        </div>
      </div>
    </div>
  );
}

export function SampleScreen({ items }: { items: ScreenItem[] }) {
  const [current, setCurrent] = useState(0);
  const tabs = items.length > 1;

  return (
    <div className="screen">
      <div className="rail">
        <div className="xp-tabs" role={tabs ? "tablist" : undefined} aria-label={tabs ? "Subjects" : undefined}>
          {items.map((item, i) =>
            tabs ? (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={i === current}
                className={i === current ? "xp-tab on" : "xp-tab"}
                style={{ "--tab": `${item.color}73` } as React.CSSProperties}
                onClick={() => setCurrent(i)}
              >
                <span className="dot" style={{ background: item.color }} />
                {item.label}
              </button>
            ) : (
              <span
                key={item.key}
                className="xp-tab on"
                style={{ "--tab": `${item.color}73` } as React.CSSProperties}
              >
                <span className="dot" style={{ background: item.color }} />
                {item.label}
              </span>
            ),
          )}
        </div>
      </div>
      {items.map((item, i) => (
        <Question key={item.key} item={item} shown={i === current} />
      ))}
    </div>
  );
}
