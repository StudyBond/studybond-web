"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, ChevronLeft } from "lucide-react";

import { apiErrorCode } from "@/lib/api/errors";
import type { SetMix, TopicDetail, TopicPart } from "@/lib/api/topic-practice";
import { NoteText } from "@/features/study/notes/note-blocks";
import { cn } from "@/lib/utils/cn";
import { LEVEL, LevelRing } from "./level";
import { PremiumSheet, type PremiumAsk } from "./premium-sheet";
import { noteHref, subjectHref, topicHref, usePracticeTopic, useStartSet } from "./queries";
import { minutesFor, plural, previewMix } from "./set-logic";
import { Loading, Problem } from "./states";
import { levelLine } from "./topics-screen";
import s from "./practice.module.css";

export function TopicScreen() {
  const params = useSearchParams();
  const subject = params.get("subject") ?? "";
  const name = params.get("topic") ?? "";
  const topic = usePracticeTopic(subject, name);
  const missing = !subject || !name || apiErrorCode(topic.error) === "TOPIC_NOT_FOUND";

  return (
    <div className={cn("sb-ui", s.root)}>
      <Link href={subjectHref(subject)} className={s.back} aria-label="Back to topics"><ChevronLeft aria-hidden="true" /></Link>
      {missing ? (
        <Problem title="This topic is not here" text="Go back to pick another one." />
      ) : topic.isError ? (
        <Problem title="We could not load this topic" onRetry={() => void topic.refetch()} />
      ) : topic.data ? (
        <TopicPage key={`${subject}/${name}`} topic={topic.data} />
      ) : (
        <Loading label="Loading the topic" />
      )}
    </div>
  );
}

function TopicPage({ topic }: { topic: TopicDetail }) {
  const [parts, setParts] = useState<string[]>([]);
  const [ask, setAsk] = useState<PremiumAsk | null>(null);
  const start = useStartSet(() => setAsk({ for: "topics" }));
  const level = LEVEL[topic.level];
  // A topic with one part has nothing to choose between.
  const named = topic.parts.filter((p): p is NamedPart => p.name !== null);

  return (
    <>
      <header className={s.topicHead}>
        <div>
          <p className={s.muted}>{[topic.subject, topic.branch].filter(Boolean).join(" · ")}</p>
          <h1><NoteText text={topic.topic} /></h1>
          <p className={s.soft}><b style={{ color: level.ink }}>{level.name}</b> · {levelLine(topic)}</p>
        </div>
        <LevelRing
          level={topic.level}
          size={76}
          label={topic.answered > 0 ? `${Math.round((100 * topic.right) / topic.answered)}%` : "–"}
        />
      </header>

      <SetSlip
        topic={topic}
        parts={parts}
        starting={start.isPending || start.isSuccess}
        onStart={() => start.mutate({ subject: topic.subject, topic: topic.topic, parts })}
        onPremium={() => setAsk({ for: "topics" })}
      />
      {topic.notes.map((note) => (
        <NoteStack
          key={note.slug}
          note={note}
          free={topic.free !== null}
          onPremium={() => setAsk({ for: "note", noteTitle: note.title, cards: note.cards })}
        />
      ))}
      {named.length > 1 ? <Parts parts={named} chosen={parts} onChange={setParts} /> : null}
      {ask ? <PremiumSheet ask={ask} subject={topic.subject} onClose={() => setAsk(null)} /> : null}
    </>
  );
}

function SetSlip({ topic, parts, starting, onStart, onPremium }: {
  topic: TopicDetail;
  parts: string[];
  starting: boolean;
  onStart: () => void;
  onPremium: () => void;
}) {
  const { free, subject } = topic;
  const openHere = free?.set && !free.set.finished && free.set.topic === topic.topic;
  const openElsewhere = free?.set && !free.set.finished && !openHere ? free.set.topic : null;

  if (free?.set && !openHere) {
    return (
      <Slip
        head={openElsewhere ? "Your free set is open" : "10 questions"}
        text={openElsewhere ? <>Finish it in <NoteText text={openElsewhere} /> first.</> : `You have used your free ${subject} set.`}
      >
        {openElsewhere ? (
          <Link href={topicHref(subject, openElsewhere)} className={cn(s.btn, s.ink)}>Go to it</Link>
        ) : (
          <button type="button" className={cn(s.btn, s.ink)} onClick={onPremium}>Practise with Premium</button>
        )}
      </Slip>
    );
  }

  const from = parts.length > 0 ? topic.parts.filter((p) => p.name !== null && parts.includes(p.name)) : topic.parts;
  const mix = previewMix(from.map((p) => p.mix), topic.setSize);
  const size = mix.due + mix.unseen + mix.rest;
  return (
    <Slip
      head={openHere ? "Your free set" : `${plural(size, "question")}${parts.length > 0 ? ` on ${plural(parts.length, "part")}` : ""}`}
      aside={openHere ? undefined : `about ${minutesFor(size)} min`}
      text={openHere
        ? "You have started it. Carry on where you stopped."
        : free
          ? `Your one free ${subject} set. Use it on any topic.`
          : "Mixed for you, with an explanation after each one."}
      mix={openHere || topic.answered === 0 ? undefined : mix}
    >
      <button type="button" className={cn(s.btn, s.ink)} onClick={onStart} disabled={starting}>
        {starting ? "Starting…" : openHere ? "Carry on" : "Start practising"}
      </button>
    </Slip>
  );
}

const MIX_KEYS = [
  { key: "due", label: "to try again", colour: "#b3401f" },
  { key: "unseen", label: "you have not seen", colour: "rgba(28,19,5,.28)" },
  { key: "rest", label: "you have done", colour: "#2f9e5b" },
] as const;

function Slip({ head, aside, text, mix, children }: {
  head: string;
  aside?: string;
  text: React.ReactNode;
  mix?: SetMix;
  children: React.ReactNode;
}) {
  const kinds = mix ? MIX_KEYS.filter((k) => mix[k.key] > 0) : [];
  return (
    <section className={cn(s.slip, s.setSlip, s.in)} aria-label="Practise">
      <div className={s.slipTop}>
        <p className={s.slipHead}><b>{head}</b>{aside ? <span>{aside}</span> : null}</p>
        <p className={s.slipText}>{text}</p>
        {mix ? (
          <>
            <p className={s.squares} aria-hidden="true">
              {kinds.flatMap((k) => Array.from({ length: mix[k.key] }, (_, i) => <i key={k.key + i} style={{ background: k.colour }} />))}
            </p>
            <p className={s.mixKey}>
              {kinds.map((k) => <span key={k.key}><i style={{ background: k.colour }} />{mix[k.key]} {k.label}</span>)}
            </p>
          </>
        ) : null}
      </div>
      <div className={s.perf} />
      <div className={s.slipFoot}>{children}</div>
    </section>
  );
}

function NoteStack({ note, free, onPremium }: { note: TopicDetail["notes"][number]; free: boolean; onPremium: () => void }) {
  return (
    <section className={s.stack}>
      <div className={s.stackCard}>
        <p className={s.stackKicker}>Or read it first</p>
        <h2><NoteText text={note.title} /></h2>
        <p className={s.soft}>
          {free
            ? `${plural(note.cards, "card")}. Open 1 free from any question; the rest with Premium.`
            : `${plural(note.cards, "card")}, about ${plural(note.readMinutes, "minute")}`}
        </p>
      </div>
      {free ? (
        <button type="button" className={cn(s.btn, s.white)} onClick={onPremium}>See Premium</button>
      ) : (
        <Link href={noteHref(note.slug)} className={cn(s.btn, s.white)}>Read the note</Link>
      )}
    </section>
  );
}

type NamedPart = TopicPart & { name: string };

/** The part with the lowest share right, among those they have tried and not got all right. */
function weakestOf(parts: NamedPart[]): string | null {
  const [worst] = parts
    .filter((p) => p.answered > 0 && p.right < p.answered)
    .sort((a, b) => a.right / a.answered - b.right / b.answered);
  return worst?.name ?? null;
}

function Parts({ parts, chosen, onChange }: { parts: NamedPart[]; chosen: string[]; onChange: (parts: string[]) => void }) {
  const weakest = weakestOf(parts);
  return (
    <section className={s.parts}>
      <div className={s.partsHead}>
        <h2>Its parts</h2>
        {chosen.length > 0 ? <button type="button" onClick={() => onChange([])}>Clear</button> : <span>All parts</span>}
      </div>
      <p className={s.muted}>How you are doing. Tap parts to practise only those.</p>
      {parts.map((part) => {
        const on = chosen.includes(part.name);
        const share = part.answered > 0 ? part.right / part.answered : 0;
        return (
          <button
            key={part.name}
            type="button"
            className={cn(s.row, s.part)}
            aria-pressed={on}
            onClick={() => onChange(on ? chosen.filter((p) => p !== part.name) : [...chosen, part.name])}
          >
            <span className={cn(s.box, on && s.on)} aria-hidden="true">{on ? <Check className={s.pop} /> : null}</span>
            <span className={s.rowText}>
              <span className={s.partName}>
                <span><NoteText text={part.name} /></span>
                {part.name === weakest ? <span className={cn(s.tag, s.weak)}>Weakest</span> : null}
              </span>
              <span className={s.partScore}>
                <span className={s.bar}>
                  {part.answered > 0 ? (
                    <i className={cn(s.grow, share >= 0.75 ? s.good : share >= 0.5 ? s.fair : s.poor)} style={{ width: `${Math.max(6, share * 100)}%` }} />
                  ) : null}
                </span>
                <small>{part.answered > 0 ? `${part.right} of ${part.answered} right` : "Not tried"}</small>
              </span>
            </span>
          </button>
        );
      })}
    </section>
  );
}
