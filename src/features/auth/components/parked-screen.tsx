"use client";

import { describeRunningExam, RUNNING_EXAM_CONSEQUENCE } from "@/features/auth/lib/running-exam-text";
import {
  getSessionStatus,
  logout,
  runningExamsFromError,
  takeOverHere,
  type RunningExamElsewhere,
  type SessionStatus,
} from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { PARKED_EVENT, type ParkedDetail } from "@/lib/auth/signed-out";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import "../signed-out-notice.css";

/* Shown over any page when another premium device is using the account (the
   backend answered SESSION_PARKED; see lib/auth/signed-out.ts). Unlike the
   signed-out notice, the login here is still good: one tap on "Use it here"
   takes the account back, no password or code. If the other device is
   mid-exam, the student sees which one and how long is left before choosing.
   Same card as the signed-out notice, so it reuses its styles. */

export function ParkedScreen() {
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<ParkedDetail>({});
  const [status, setStatus] = useState<SessionStatus | null>(null);
  const [exams, setExams] = useState<RunningExamElsewhere[] | null>(null);
  const [busy, setBusy] = useState<"switch" | "signout" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const card = useRef<HTMLElement>(null);

  useEffect(() => {
    const onParked = (event: Event) => {
      const next = (event as CustomEvent<ParkedDetail>).detail ?? {};
      /* Keep "we handed in your exam" once it has been said. */
      setDetail((current) => ({ ...current, ...next }));
      setOpen(true);
    };
    window.addEventListener(PARKED_EVENT, onParked);
    return () => window.removeEventListener(PARKED_EVENT, onParked);
  }, []);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    getSessionStatus()
      .then((result) => {
        if (cancelled) return;
        /* Another tab already took the account back: this one is live too. */
        if (result.state === "LIVE") window.location.reload();
        else setStatus(result);
      })
      .catch(() => {
        /* The card still works without the device name. */
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    card.current?.querySelector<HTMLElement>("button")?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open, exams]);

  if (!open) return null;

  async function switchHere(confirmExamTakeover: boolean) {
    setBusy("switch");
    setError(null);
    try {
      await takeOverHere(confirmExamTakeover);
      /* A fresh load, so every part of the page reads as the live device. */
      window.location.reload();
    } catch (caught) {
      const running = runningExamsFromError(caught);
      if (running && !confirmExamTakeover) {
        setExams(running);
      } else {
        setError(caught instanceof ApiError ? caught.message : "Something went wrong. Please try again.");
      }
      setBusy(null);
    }
  }

  async function signOutHere() {
    setBusy("signout");
    try {
      await logout();
    } catch {
      /* Signed out or not, the login page is the next step. */
    }
    window.location.href = "/login";
  }

  /* Keep Tab inside the card: the page behind it doesn't work while parked. */
  const keepFocusInside = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Tab" || !card.current) return;
    const items = Array.from(card.current.querySelectorAll<HTMLElement>("button:not([disabled]), a"));
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const otherDevice = status?.liveDevice?.name?.trim() || "Another device";

  return (
    <div className="sbo-scrim">
      <section
        ref={card}
        className="sbo-card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="sbp-title"
        aria-describedby="sbp-body"
        onKeyDown={keepFocusInside}
      >
        <div className="sbo-band">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="6" y="3" width="12" height="18" rx="2" />
            <path d="M10 8v6M14 8v6" />
          </svg>
          <span>{exams ? "Exam in progress" : "Paused on this device"}</span>
        </div>

        {exams ? (
          <div className="sbo-main">
            <h2 id="sbp-title">You have an exam running on another device</h2>
            <div id="sbp-body" className="sbo-text">
              {exams.length > 0 ? (
                exams.map((exam) => <p key={exam.examId}>{describeRunningExam(exam)}</p>)
              ) : (
                <p>Your other device is in the middle of an exam.</p>
              )}
              <p>{RUNNING_EXAM_CONSEQUENCE}</p>
            </div>
            {error ? <p className="sbo-error" role="alert">{error}</p> : null}
            <button type="button" className="sbo-btn" onClick={() => void switchHere(true)} disabled={busy !== null}>
              {busy === "switch" ? "Switching..." : "Use it here anyway"}
            </button>
            <button
              type="button"
              className="sbo-link"
              onClick={() => {
                setExams(null);
                setError(null);
              }}
              disabled={busy !== null}
            >
              Cancel, let it finish there
            </button>
          </div>
        ) : (
          <div className="sbo-main">
            <h2 id="sbp-title">You&apos;re using StudyBond on another device</h2>
            <div id="sbp-body" className="sbo-text">
              {detail.examHandedIn ? (
                <p className="sbo-done">
                  We handed in your exam with the answers you had chosen. Use StudyBond here again to see your result.
                </p>
              ) : null}
              {detail.examHandInFailed ? (
                <p className="sbo-done">
                  We couldn&apos;t hand in your exam from this device. It will close when its time runs out.
                </p>
              ) : null}
              <p>
                {otherDevice} is using your account now. Premium works on one device at a time.
              </p>
            </div>
            {error ? <p className="sbo-error" role="alert">{error}</p> : null}
            <button type="button" className="sbo-btn" onClick={() => void switchHere(false)} disabled={busy !== null}>
              {busy === "switch" ? "Switching..." : "Use it here"}
            </button>
            <p className="sbo-small">The other device will be paused. You can switch back there with one tap.</p>
            <button type="button" className="sbo-link" onClick={() => void signOutHere()} disabled={busy !== null}>
              {busy === "signout" ? "Signing out..." : "Sign out of this device"}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
