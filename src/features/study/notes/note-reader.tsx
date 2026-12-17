"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { AlignLeft, ChevronLeft, Crown, Layers, Loader2 } from "lucide-react";

import { ApiError } from "@/lib/api/errors";
import { cn } from "@/lib/utils/cn";
import { useExamPrefs, useSyncExamPrefs } from "@/features/exam/stores/exam-prefs-store";
import { buildCards } from "./note-cards";
import { NoteCardsView } from "./note-cards-view";
import { NoteScrollView } from "./note-scroll-view";
import { PastQuestionsSheet } from "./past-questions-sheet";
import { isPremiumRequired, useNotePractice, useSaveNotePlace, useStudyNote } from "./use-study-notes";
import s from "./note.module.css";

const TEXT_SCALE = { normal: 1, large: 1.15, larger: 1.3 } as const;
const STUDY = "/dashboard/study" as Route;
const PLAN = "/dashboard/settings?tab=subscription" as Route;

/** Back, what the note is on, and the switch between cards and one long page. */
function TopBar({ crumb, view, onViewChange }: {
  crumb: string;
  /** Missing until the note has loaded. */
  view?: "cards" | "scroll";
  onViewChange: (view: "cards" | "scroll") => void;
}) {
  const other = view === "scroll" ? "cards" : "scroll";
  const Icon = other === "cards" ? Layers : AlignLeft;
  return (
    <div className={s.topbar}>
      <Link href={STUDY} className={s.icon} aria-label="Back to Study">
        <ChevronLeft className="h-[22px] w-[22px]" aria-hidden="true" />
      </Link>
      <span className={s.crumb}>{crumb}</span>
      {view ? (
        <button
          type="button"
          className={s.viewBtn}
          aria-label={other === "cards" ? "Read it as cards" : "Read it as one long page"}
          onClick={() => onViewChange(other)}
        >
          <Icon className="h-4 w-4" aria-hidden="true" /> {other === "cards" ? "Cards" : "Scroll"}
        </button>
      ) : <span style={{ width: 44 }} aria-hidden="true" />}
    </div>
  );
}

function Message({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className={s.card} style={{ padding: 20, marginTop: 24, display: "flex", flexDirection: "column", gap: 8 }}>
      <h2 className={s.h2}>{title}</h2>
      <p className={s.muted}>{text}</p>
      {action}
    </div>
  );
}

export function NoteReader({ slug }: { slug: string }) {
  useSyncExamPrefs();
  const textSize = useExamPrefs((p) => p.textSize);
  const noteView = useExamPrefs((p) => p.noteView);
  const setNoteView = useExamPrefs((p) => p.setNoteView);

  const query = useStudyNote(slug);
  const savePlace = useSaveNotePlace(slug);
  const practice = useNotePractice(slug);
  const [sheetFact, setSheetFact] = useState<number | null>(null);

  const data = query.data;
  const cards = useMemo(() => (data ? buildCards(data.note.content) : []), [data]);

  // Save the card they are on, half a second after they stop moving.
  // (React Query keeps mutate the same function between renders.)
  const timer = useRef<number | null>(null);
  const { mutate: saveCard } = savePlace;
  const onCardChange = useCallback((card: number) => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => saveCard(card), 500);
  }, [saveCard]);
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);

  const onQuestions = useCallback((factIndex: number) => setSheetFact(factIndex), []);
  const closeSheet = useCallback(() => setSheetFact(null), []);
  const startCheck = useCallback(() => practice.mutate({ kind: "check" }), [practice]);
  const startFact = useCallback((factIndex: number) => practice.mutate({ kind: "fact", factIndex }), [practice]);

  const style = { "--ts": TEXT_SCALE[textSize] ?? 1 } as React.CSSProperties;
  const crumb = data ? `${data.note.subject} · ${data.note.topic}` : "Study notes";

  let body: React.ReactNode;
  if (query.isPending) {
    body = (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-[var(--ui-mark)]" aria-label="Loading the note" />
      </div>
    );
  } else if (query.isError) {
    if (isPremiumRequired(query.error)) {
      body = (
        <Message
          title="Study notes are part of Premium"
          text="Each note teaches one topic from the start, shows what JAMB keeps asking, and ends with real past questions to check yourself."
          action={
            <Link href={PLAN} className={cn(s.btn, s.btnP)} style={{ marginTop: 8 }}>
              <Crown className="h-4 w-4" aria-hidden="true" /> See Premium
            </Link>
          }
        />
      );
    } else if (query.error instanceof ApiError && query.error.status === 404) {
      body = <Message title="This note is not here" text="It may have moved. Go back to Study to find it." />;
    } else {
      body = (
        <Message
          title="We could not load this note"
          text="Check your connection, then try again."
          action={<button type="button" className={cn(s.btn, s.btnS)} onClick={() => query.refetch()}>Try again</button>}
        />
      );
    }
  } else if (data) {
    body = noteView === "scroll" ? (
      <NoteScrollView note={data.note} onQuestions={onQuestions} onCheck={startCheck} checkStarting={practice.isPending} />
    ) : (
      <NoteCardsView
        note={data.note}
        cards={cards}
        savedCard={data.progress.lastCard}
        onCardChange={onCardChange}
        onQuestions={onQuestions}
        onCheck={startCheck}
        checkStarting={practice.isPending}
        sheetOpen={sheetFact !== null}
      />
    );
  }

  return (
    <div className={cn(s.root, "sb-ui", data && noteView !== "scroll" && s.rootCards)} style={style}>
      <TopBar crumb={crumb} view={data ? (noteView === "scroll" ? "scroll" : "cards") : undefined} onViewChange={setNoteView} />
      <div style={{ marginTop: 12 }}>{body}</div>
      {data ? (
        <PastQuestionsSheet
          content={data.note.content}
          factIndex={sheetFact}
          onClose={closeSheet}
          onPractise={startFact}
          practising={practice.isPending}
        />
      ) : null}
    </div>
  );
}
