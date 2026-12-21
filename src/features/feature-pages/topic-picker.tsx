"use client";

import Link from "next/link";
import type { Route } from "next";
import { useState } from "react";

/* Study Mode in small: pick a subject, pick a topic, answer a real past
   question and see why straight away. The questions come from the page
   (built from VIDEO_LESSONS), so nothing here fetches anything. */

export type PickerTopic = {
  name: string;
  slug: string;
  source: string;
  question: string;
  options: readonly string[];
  key: number;
  why: readonly string[];
};
export type PickerSubject = { slug: string; name: string; color: string; topics: PickerTopic[] };

export function TopicPicker({ subjects }: { subjects: PickerSubject[] }) {
  const [subjectAt, setSubjectAt] = useState(0);
  const [topicAt, setTopicAt] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const subject = subjects[subjectAt];
  const topic = subject.topics[topicAt];

  const open = (s: number, t: number) => {
    setSubjectAt(s);
    setTopicAt(t);
    setPicked(null);
  };

  return (
    <div className="tpick" style={{ ["--c" as string]: subject.color }}>
      <div className="tp-subs" role="group" aria-label="Subject">
        {subjects.map((s, i) => (
          <button key={s.slug} type="button" aria-pressed={i === subjectAt} style={{ ["--c" as string]: s.color }} onClick={() => open(i, 0)}>
            {s.name}
          </button>
        ))}
      </div>
      <div className="tp-topics" role="group" aria-label="Topic">
        {subject.topics.map((t, i) => (
          <button key={t.slug} type="button" aria-pressed={i === topicAt} onClick={() => open(subjectAt, i)}>
            {t.name}
          </button>
        ))}
      </div>
      <div className="tp-q">
        <p className="nd-src">{topic.source}</p>
        <p className="nd-ask">{topic.question}</p>
        <div className="nd-opts one">
          {topic.options.map((option, i) => {
            const cls = picked === null ? "" : i === topic.key ? "good" : i === picked ? "bad" : "dim";
            return (
              <button key={option} type="button" className={cls} disabled={picked !== null} onClick={() => setPicked(i)}>
                <b>{"ABCDE"[i]}</b> {option}
              </button>
            );
          })}
        </div>
        {picked !== null ? (
          <div className="tp-why" aria-live="polite">
            <b className={picked === topic.key ? "yes" : "no"}>{picked === topic.key ? "Right." : `The answer is ${"ABCDE"[topic.key]}.`}</b>
            <ol>
              {topic.why.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
            <div className="tp-end">
              {topicAt < subject.topics.length - 1 ? (
                <button type="button" className="btn btn-p btn-sm" onClick={() => open(subjectAt, topicAt + 1)}>
                  Next topic
                </button>
              ) : (
                <Link className="btn btn-p btn-sm" href="/signup">
                  Keep practising
                </Link>
              )}
              <Link className="btn btn-s btn-sm" href={`/videos/${topic.slug}` as Route}>
                Watch it explained
              </Link>
            </div>
          </div>
        ) : (
          <p className="tp-hint">No clock. Pick an answer to see why.</p>
        )}
      </div>
    </div>
  );
}
