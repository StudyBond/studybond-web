"use client";

import Link from "next/link";
import type { Route } from "next";
import { ChevronRight, Lock } from "lucide-react";

import type { NoteLevel, StudyNoteSummary } from "@/lib/api/study-notes";
import { cn } from "@/lib/utils/cn";
import { useStudyNotesList } from "./use-study-notes";

const LEVEL_NAME: Record<NoteLevel, string> = { NEW: "New", LEARNING: "Learning", SOLID: "Solid", MASTERED: "Mastered" };
const LEVEL_BARS: Record<NoteLevel, number> = { NEW: 0, LEARNING: 1, SOLID: 2, MASTERED: 3 };

function Level({ level }: { level: NoteLevel }) {
  const on = LEVEL_BARS[level];
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-[var(--ui-ink-2)]">
      <span className="inline-flex gap-[3px]" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <i key={i} className={cn("block h-[5px] w-[14px] rounded-[3px]", i < on ? "bg-[var(--ui-mark)]" : "bg-white/15")} />
        ))}
      </span>
      {LEVEL_NAME[level]}
    </span>
  );
}

function NoteRow({ note, locked }: { note: StudyNoteSummary; locked: boolean }) {
  const started = note.lastCard !== null && note.lastCard > 0;
  return (
    <Link
      href={`/dashboard/study/notes/${note.slug}` as Route}
      className="group flex items-center gap-3 border-t border-[var(--ui-rule-soft)] px-4 py-3.5 transition-colors first:border-t-0 hover:bg-[var(--ui-hover)]"
    >
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-[var(--ui-ink)]">{note.title}</p>
        <p className="mt-0.5 text-[13px] text-[var(--ui-ink-2)]">
          {note.subject} · Asked in {note.askedCount} of our {note.papersRead} past papers · {note.readMinutes} min
        </p>
      </div>
      {locked ? (
        <span className="inline-flex items-center gap-1 rounded-md border border-[var(--ui-mark-line)] bg-[var(--ui-mark-soft)] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[var(--ui-mark-ink)]">
          <Lock className="h-3 w-3" aria-hidden="true" /> Premium
        </span>
      ) : started ? (
        <span className="text-[13px] font-semibold text-[var(--ui-mark-ink)]">Continue</span>
      ) : (
        <Level level={note.level} />
      )}
      <ChevronRight className="h-4 w-4 shrink-0 text-[var(--ui-ink-3)] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}

/* The notes on the Study page. Hidden when the board has none yet. */
export function StudyNotesSection() {
  const { data } = useStudyNotesList();
  if (!data || data.notes.length === 0) return null;

  return (
    <section className="sb-ui space-y-3" aria-labelledby="study-notes-title">
      <div>
        <h3 id="study-notes-title" className="text-sm font-bold uppercase tracking-wider text-white font-mono">
          Read a note first
        </h3>
        <p className="mt-1 text-sm text-white/50">
          Each note teaches one topic from the start, shows what JAMB keeps asking, and ends with real past questions.
        </p>
      </div>
      <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[var(--ui-sheet)]" style={{ fontFamily: "var(--ui-body)" }}>
        {data.notes.map((note) => <NoteRow key={note.slug} note={note} locked={!data.isPremium} />)}
      </div>
    </section>
  );
}
