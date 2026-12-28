"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronRight } from "lucide-react";

import type { FreeUse, PracticeTopic, PracticeTopics } from "@/lib/api/topic-practice";
import { useExamProfile } from "@/features/institution/hooks/use-exam-profile";
import { NoteText } from "@/features/study/notes/note-blocks";
import { cn } from "@/lib/utils/cn";
import { LEVEL, LEVELS, LevelRing } from "./level";
import { subjectHref, topicHref, usePracticeTopics } from "./queries";
import { minutesFor, plural } from "./set-logic";
import { SparkStill } from "./spark-still";
import { Loading, Problem } from "./states";
import s from "./practice.module.css";

const LAST_SUBJECT = "sb-study-subject";

function lastSubject(): string | null {
  try {
    return window.localStorage.getItem(LAST_SUBJECT);
  } catch {
    return null;
  }
}

function rememberSubject(subject: string) {
  try {
    window.localStorage.setItem(LAST_SUBJECT, subject);
  } catch {
    // Storage is blocked: the page opens on the first subject next time.
  }
}

const FILTERS: ReadonlyArray<{ name: string; keep: (t: PracticeTopic) => boolean }> = [
  { name: "All", keep: () => true },
  { name: "To revise", keep: (t) => t.answered > 0 && LEVEL[t.level].step < LEVEL.SOLID.step },
  { name: "Not tried", keep: (t) => t.answered === 0 },
  { name: "With a note", keep: (t) => t.hasNote },
];

/** Topics under their branch, in the order the branches first appear. */
function byBranch(topics: PracticeTopic[]): Array<[string, PracticeTopic[]]> {
  const groups = new Map<string, PracticeTopic[]>();
  for (const topic of topics) {
    const branch = topic.branch ?? "Other topics";
    groups.set(branch, [...(groups.get(branch) ?? []), topic]);
  }
  return [...groups.entries()];
}

export function TopicsScreen() {
  const router = useRouter();
  const asked = useSearchParams().get("subject");
  const profile = useExamProfile();
  const [remembered] = useState(lastSubject);
  const subjects = (profile.data?.subjects ?? []).map((x) => x.name);
  const find = (name: string | null) => subjects.find((x) => x.toLowerCase() === name?.toLowerCase());
  const subject = find(asked) ?? find(remembered) ?? subjects[0] ?? null;
  const topics = usePracticeTopics(subject);

  function choose(name: string) {
    rememberSubject(name);
    router.replace(subjectHref(name), { scroll: false });
  }

  return (
    <div className={cn("sb-ui", s.root, s.topics)}>
      <h1 className={s.title}>Study by topic</h1>
      {subjects.length > 0 ? (
        <div className={s.tabs} role="group" aria-label="Subject">
          {subjects.map((name) => (
            <button key={name} type="button" className={cn(s.tab, name === subject && s.on)} aria-pressed={name === subject} onClick={() => choose(name)}>
              {name}
            </button>
          ))}
        </div>
      ) : null}
      {profile.isError ? (
        <Problem title="We could not load your subjects" onRetry={() => void profile.refetch()} />
      ) : topics.isError ? (
        <Problem title="We could not load these topics" onRetry={() => void topics.refetch()} />
      ) : topics.data ? (
        <SubjectTopics key={topics.data.subject} data={topics.data} />
      ) : (
        <Loading label="Loading the topics" />
      )}
    </div>
  );
}

function SubjectTopics({ data }: { data: PracticeTopics }) {
  const [filter, setFilter] = useState(FILTERS[0]);
  const { subject, topics, upNext, free } = data;
  const nextSize = Math.min(data.setSize, topics.find((t) => t.topic === upNext?.topic)?.questions ?? data.setSize);
  const groups = useMemo(() => byBranch(topics.filter(filter.keep)), [topics, filter]);

  if (topics.length === 0) return <p className={s.empty}>There are no {subject} topics to practise yet.</p>;

  return (
    <>
      <LevelSummary subject={subject} topics={topics} />
      {upNext ? (
        <section className={cn(s.slip, s.next, s.in)} aria-label="Up next for you">
          <div className={s.nextTop}>
            <div>
              <p className={s.slipKicker}>Up next for you</p>
              <h2 className={s.nextTopic}><NoteText text={upNext.topic} /></h2>
              <p className={s.slipText}>You missed {upNext.missed} of {upNext.of} on it in your last exam.</p>
            </div>
            <SparkStill mood="searching" className={s.nextSpark} />
          </div>
          <div className={s.perf} />
          <div className={s.nextFoot}>
            <p><b>{plural(nextSize, "question")}</b>about {plural(minutesFor(nextSize), "minute")}</p>
            <Link href={topicHref(subject, upNext.topic)} className={cn(s.btn, s.ink)}>Practise</Link>
          </div>
        </section>
      ) : null}
      {free ? <FreeBox subject={subject} free={free} /> : null}

      <div className={s.chips} role="group" aria-label="Show">
        {FILTERS.map((f) => (
          <button key={f.name} type="button" className={cn(s.chip, f === filter && s.on)} aria-pressed={f === filter} onClick={() => setFilter(f)}>
            {f.name} <b>{topics.filter(f.keep).length}</b>
          </button>
        ))}
      </div>
      {groups.length === 0 ? <p className={s.empty}>Nothing here yet. Try another filter.</p> : null}
      <div className={s.groups}>
        {groups.map(([branch, list]) => (
          <section key={branch}>
            <h2 className={s.branch}>{branch}</h2>
            {list.map((topic) => <TopicRow key={topic.topic} subject={subject} topic={topic} />)}
          </section>
        ))}
      </div>
    </>
  );
}

function LevelSummary({ subject, topics }: { subject: string; topics: PracticeTopic[] }) {
  const counts = [...LEVELS].reverse()
    .map((level) => ({ ...LEVEL[level], count: topics.filter((t) => t.level === level).length }))
    .filter((l) => l.count > 0);
  return (
    <div className={s.summary}>
      <p><b>{topics.filter((t) => t.answered > 0).length} of {topics.length}</b> {subject} topics tried</p>
      <div className={s.levelBar} aria-hidden="true">
        {counts.map((l) => <span key={l.name} className={s.grow} style={{ flexGrow: l.count, background: l.fill }} />)}
      </div>
      <p className={s.legend}>
        {counts.map((l) => <span key={l.name}><i style={{ background: l.fill }} />{l.count} {l.name}</span>)}
      </p>
    </div>
  );
}

function FreeBox({ subject, free }: { subject: string; free: NonNullable<FreeUse> }) {
  const { set, card } = free;
  const items = [
    set?.finished
      ? { used: true, count: free.setSize, name: `${free.setSize} questions, used`, line: `You did them in ${set.topic}.` }
      : set
        ? { used: false, count: free.setSize, name: `${free.setSize} questions, started`, line: `Finish them in ${set.topic}.` }
        : { used: false, count: free.setSize, name: `${free.setSize} questions on any topic`, line: "One set. It does not refill." },
    card
      ? { used: true, count: 1, name: "1 note card, used", line: `You opened "${card.title}".` }
      : { used: false, count: 1, name: "1 note card", line: "Open it from any question you answer." },
  ];
  return (
    <section className={cn(s.panel, s.freeBox, s.in)}>
      <div className={s.freeHead}><h2>Free in {subject}</h2><SparkStill mood="gift" /></div>
      {items.map((item) => (
        <div key={item.name} className={cn(s.freeItem, item.used && s.used)}>
          <span className={s.freeMark} aria-hidden="true">{item.used ? <Check /> : item.count}</span>
          <p><b>{item.name}</b><small><NoteText text={item.line} /></small></p>
        </div>
      ))}
    </section>
  );
}

export function levelLine(t: { right: number; answered: number }): string {
  return t.answered > 0 ? `${t.right} of ${t.answered} right so far` : "Not tried yet";
}

function TopicRow({ subject, topic }: { subject: string; topic: PracticeTopic }) {
  const level = LEVEL[topic.level];
  return (
    <Link href={topicHref(subject, topic.topic)} className={s.row}>
      <LevelRing level={topic.level} size={32} />
      <span className={s.rowText}>
        <b><NoteText text={topic.topic} /></b>
        <small><b style={{ color: level.ink }}>{level.name}</b> · {levelLine(topic)}</small>
      </span>
      {topic.hasNote ? <span className={s.tag}>Note</span> : null}
      <ChevronRight className={s.chevron} aria-hidden="true" />
    </Link>
  );
}
