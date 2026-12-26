"use client";

import type { Route } from "next";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { useNow } from "@/features/exam/hooks/use-exam-tick";
import { offlineStore } from "@/features/exam/stores/offline-store";
import { useStartPaperStore, type RunningPaper, type StartBlock } from "@/features/exam/stores/start-paper-store";
import { cn } from "@/lib/utils/cn";

import s from "./running-paper-dialog.module.css";
import tk from "./exam-tokens.module.css";

const KIND: Record<string, string> = {
  REAL_PAST_QUESTION: "Past questions",
  PRACTICE: "Practice",
  MIXED: "Mixed",
  BOOKMARK_EXAM: "Saved questions",
};

const nameOf = (paper: RunningPaper) => paper.subjects.join(", ") || "Exam";

function timeLeft(ms: number) {
  if (ms <= 0) return "Time is up";
  if (ms < 60_000) return "Less than 1 min left";
  const mins = Math.floor(ms / 60_000);
  return mins < 60 ? `${mins} min left` : `${Math.floor(mins / 60)} hr ${mins % 60} min left`;
}

function endWarning(one: boolean, retake: boolean) {
  if (one) {
    return `If you end it, you get no score. The credits it used don’t come back.${retake ? " The retake it used doesn’t come back either." : ""}`;
  }
  return `If you end them, you get no score for them. The credits they used don’t come back.${retake ? " Retakes they used don’t come back either." : ""}`;
}

/** The papers this device has nothing saved for. */
function useNotSavedHere(papers: RunningPaper[]) {
  const [ids, setIds] = useState<number[]>([]);
  useEffect(() => {
    let live = true;
    Promise.all(
      papers.map(async ({ examId }) => {
        const saved = await offlineStore.getAnswerProgress(examId).catch(() => null);
        const cached = saved ?? (await offlineStore.getExamSession(examId).catch(() => null));
        return cached ? null : examId;
      }),
    ).then((found) => {
      if (live) setIds(found.filter((id): id is number => id !== null));
    });
    return () => {
      live = false;
    };
  }, [papers]);
  return ids;
}

function Running({ block, onClose }: { block: Extract<StartBlock, { kind: "running" }>; onClose: () => void }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const sending = useStartPaperStore((st) => st.sending);
  const send = useStartPaperStore((st) => st.send);
  const error = useStartPaperStore((st) => st.error);
  const now = useNow() + block.clockOffsetMs;
  const elsewhere = useNotSavedHere(block.papers);

  const { papers, canStartNew, reason } = block;
  const one = papers.length === 1;
  const left = papers.map((paper) => Date.parse(paper.endsAt) - now);
  const allUp = left.every((ms) => ms <= 0);
  const retake = papers.some((paper) => paper.isRetake);

  const carryOn = (examId: number) => {
    // Fetched again, so the clock is right.
    queryClient.removeQueries({ queryKey: ["exam-session", examId] });
    onClose();
    router.push(`/exams/${examId}` as Route);
  };

  return (
    <>
      <h2 id="running-paper-title">
        {allUp ? "Time is up" : one ? "You have an exam running" : `You have ${papers.length} exams running`}
      </h2>
      <ul className={s.papers}>
        {papers.map((paper, i) => (
          <li key={paper.examId} className={s.paper}>
            <span className={s.name}>
              {nameOf(paper)}
              <span className={s.meta}>
                {[KIND[paper.examType], paper.isRetake ? "Retake" : null, timeLeft(left[i])].filter(Boolean).join(" · ")}
              </span>
            </span>
            {!one && left[i] > 0 ? (
              <button
                type="button"
                className={s.ghost}
                onClick={() => carryOn(paper.examId)}
                disabled={sending}
                aria-label={`Continue ${nameOf(paper)}`}
              >
                Continue
              </button>
            ) : null}
            {left[i] > 0 && elsewhere.includes(paper.examId) ? (
              <span className={s.note}>Answers saved on another device won&rsquo;t show here.</span>
            ) : null}
          </li>
        ))}
      </ul>

      <p className={s.lede} id="running-paper-text">
        {allUp
          ? "You can start your new exam now."
          : !canStartNew
            ? `You can’t start a new exam now. ${reason ?? ""}`
            : endWarning(one, retake)}
      </p>
      {error ? (
        <p className={s.error} role="alert">
          {error}
        </p>
      ) : null}

      <div className={s.actions}>
        {allUp ? (
          <button type="button" className={s.primary} onClick={() => void send()} disabled={sending}>
            {sending ? "Starting…" : "Start new exam"}
          </button>
        ) : (
          <>
            {one ? (
              <button type="button" className={s.primary} onClick={() => carryOn(papers[0].examId)} disabled={sending}>
                Continue that exam
              </button>
            ) : null}
            {canStartNew ? (
              <button
                type="button"
                className={s.danger}
                onClick={() => void send(papers.map((paper) => paper.examId))}
                disabled={sending}
                aria-describedby="running-paper-text"
              >
                {sending
                  ? "Starting…"
                  : one
                    ? "End it and start the new one"
                    : "End them all and start the new one"}
              </button>
            ) : null}
          </>
        )}
        <button type="button" className={s.ghost} onClick={onClose} disabled={sending}>
          Close
        </button>
      </div>
    </>
  );
}

function Waiting({ block, onClose }: { block: Exclude<StartBlock, { kind: "running" }>; onClose: () => void }) {
  const sending = useStartPaperStore((st) => st.sending);
  const send = useStartPaperStore((st) => st.send);
  const endIds = useStartPaperStore((st) => st.endIds);
  const error = useStartPaperStore((st) => st.error);
  const now = useNow();
  const handingIn = block.kind === "handing-in";
  const wait = block.kind === "handing-in" ? Math.max(0, Math.ceil((block.retryAt - now) / 1000)) : 0;

  return (
    <>
      <h2 id="running-paper-title">{handingIn ? "Your last exam is being handed in" : "That exam could not be ended"}</h2>
      <p className={s.lede} id="running-paper-text">
        {handingIn ? "Its time is up. Wait a little, then try again." : "Nothing was closed. Try again."}
      </p>
      {error ? (
        <p className={s.error} role="alert">
          {error}
        </p>
      ) : null}
      <div className={s.actions}>
        <button
          type="button"
          className={s.primary}
          onClick={() => void send(handingIn ? endIds : undefined)}
          disabled={sending || wait > 0}
        >
          {sending ? "Starting…" : wait > 0 ? `Try again in ${wait}s` : "Try again"}
        </button>
        <button type="button" className={s.ghost} onClick={onClose} disabled={sending}>
          Close
        </button>
      </div>
    </>
  );
}

/** Mounted once. It stays up even if the button that asked leaves the page. */
export function RunningPaperDialog() {
  const block = useStartPaperStore((st) => st.block);
  const reset = useStartPaperStore((st) => st.reset);
  const opening = useStartPaperStore((st) => st.opening);
  const sending = useStartPaperStore((st) => st.sending);
  const opener = useStartPaperStore((st) => st.opener);
  const pathname = usePathname();
  const boxRef = useRef<HTMLDivElement>(null);
  const open = block !== null;

  useEffect(() => {
    reset();
  }, [pathname, reset]);

  // In case the exam page never loads, let the buttons work again.
  useEffect(() => {
    if (!opening) return;
    const timer = window.setTimeout(reset, 15_000);
    return () => window.clearTimeout(timer);
  }, [opening, reset]);

  // The buttons inside change with the message and while sending.
  useEffect(() => {
    const box = boxRef.current;
    if (!box || box.contains(document.activeElement)) return;
    box.focus();
  }, [block, sending]);

  useEffect(() => {
    if (!open) return;
    return () => {
      // After the button behind has been enabled again.
      window.setTimeout(() => opener?.isConnected && opener.focus(), 0);
    };
  }, [open, opener]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      const box = boxRef.current;
      if (!box) return;
      if (event.key === "Escape") {
        event.stopPropagation();
        if (!useStartPaperStore.getState().sending) reset();
        return;
      }
      if (event.key !== "Tab") return;
      const buttons = [...box.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
      const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const next = event.shiftKey ? (at <= 0 ? buttons.length - 1 : at - 1) : (at + 1) % buttons.length;
      event.preventDefault();
      (buttons[next] ?? box).focus();
    }
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, reset]);

  if (!block) return null;

  const close = () => {
    if (!sending) reset();
  };

  return createPortal(
    <div className={cn(tk.tokens, s.scrim)} onClick={close}>
      <div
        ref={boxRef}
        tabIndex={-1}
        className={s.dialog}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="running-paper-title"
        aria-describedby="running-paper-text"
        onClick={(event) => event.stopPropagation()}
      >
        {block.kind === "running" ? <Running block={block} onClose={reset} /> : <Waiting block={block} onClose={reset} />}
      </div>
    </div>,
    document.body,
  );
}
