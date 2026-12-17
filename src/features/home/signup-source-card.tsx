"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { parentConsentKey } from "@/features/auth/components/parent-consent-card";
import { ApiError } from "@/lib/api/client";
import type { SignupSourceAnswer, SignupSourcePayload } from "@/lib/api/types";
import { getParentConsent, getSignupSource, recordSignupSource } from "@/lib/api/users";
import "./signup-source-card.css";

/* "How did you hear about StudyBond?" (canvas 9jKmUxiYrVnKN2gHQ5KS2t,
   decided with the user 2026-12-07). New students see it once, on Home,
   right after sign-up. One tap saves the answer and closes it; Other opens a
   box to type; Skip closes it for good, with no note. Students from before
   the card are never asked (the backend says so). It waits while the parent
   or guardian card is open, and the WhatsApp sheet waits for it. */

export const signupSourceKey = ["users", "signup-source"] as const;

const OPTIONS: Array<{ answer: SignupSourceAnswer; label: string }> = [
  { answer: "TIKTOK", label: "TikTok" },
  { answer: "YOUTUBE", label: "YouTube" },
  { answer: "WHATSAPP", label: "WhatsApp" },
  { answer: "INSTAGRAM", label: "Instagram" },
  { answer: "FACEBOOK", label: "Facebook" },
  { answer: "X", label: "X (Twitter)" },
  { answer: "GOOGLE", label: "Google search" },
  { answer: "FRIEND", label: "A friend told me" },
  { answer: "SCHOOL", label: "My school or teacher" },
  { answer: "OTHER", label: "Other" },
];

/* Long enough for the shaded circle to be seen before the card goes. */
const CLOSE_DELAY_MS = 650;

export function useSignupSourceStatus() {
  return useQuery({ queryKey: signupSourceKey, queryFn: getSignupSource, staleTime: Infinity, retry: false });
}

export function SignupSourceCard() {
  const pathname = usePathname();
  const client = useQueryClient();
  const status = useSignupSourceStatus();
  const consent = useQuery({ queryKey: parentConsentKey, queryFn: getParentConsent, staleTime: Infinity, retry: false });
  const [picked, setPicked] = useState<SignupSourceAnswer | null>(null);
  const [otherText, setOtherText] = useState("");
  const [closing, setClosing] = useState<"thanks" | "quiet" | null>(null);
  const [thanks, setThanks] = useState(false);
  /* Set from the first tap until the card goes (or the save fails), so a
     double tap or a second answer sends nothing. */
  const [locked, setLocked] = useState(false);
  const card = useRef<HTMLElement>(null);
  const timer = useRef<number | null>(null);

  const save = useMutation({
    mutationFn: (payload: SignupSourcePayload) => recordSignupSource(payload),
  });

  const open =
    Boolean(status.data?.needed) &&
    !closing &&
    pathname === "/dashboard" &&
    !consent.isPending &&
    !consent.data?.needed;

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    card.current?.querySelector<HTMLElement>("button")?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  useEffect(() => {
    if (!thanks) return;
    const t = window.setTimeout(() => setThanks(false), 4000);
    return () => window.clearTimeout(t);
  }, [thanks]);

  const finish = (how: "thanks" | "quiet") => {
    setClosing(how);
    if (how === "thanks") setThanks(true);
    client.setQueryData(signupSourceKey, { needed: false });
  };

  const send = (payload: SignupSourcePayload, how: "thanks" | "quiet", delay: number) => {
    if (locked) return;
    setLocked(true);
    save.reset();
    /* Close once the answer is saved AND the shade has had its moment. */
    const gate = { saved: false, waited: delay === 0 };
    if (delay > 0) {
      timer.current = window.setTimeout(() => {
        gate.waited = true;
        if (gate.saved) finish(how);
      }, delay);
    }
    save.mutate(payload, {
      onSuccess: () => {
        gate.saved = true;
        if (gate.waited) finish(how);
      },
      onError: () => {
        if (timer.current) window.clearTimeout(timer.current);
        setLocked(false);
        if (payload && "answer" in payload && payload.answer !== "OTHER") setPicked(null);
      },
    });
  };

  if (thanks) {
    return (
      <div className="ssc-toast" role="status">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m5 12 5 5L20 7" />
        </svg>
        <span>Thanks. That helps us a lot.</span>
      </div>
    );
  }

  if (!open) return null;

  const choose = (answer: SignupSourceAnswer) => {
    if (locked) return;
    setPicked(answer);
    if (answer !== "OTHER") send({ answer }, "thanks", CLOSE_DELAY_MS);
  };

  const failed = save.isError
    ? save.error instanceof ApiError
      ? save.error.message
      : "Something went wrong. Please try again."
    : null;

  /* Keep Tab inside the card until it is answered or skipped. */
  const keepFocusInside = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Tab" || !card.current) return;
    const items = Array.from(card.current.querySelectorAll<HTMLElement>("input, button:not(:disabled)"));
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

  return (
    <div className="ssc-scrim">
      <section
        ref={card}
        className="ssc-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ssc-title"
        aria-describedby="ssc-body"
        onKeyDown={keepFocusInside}
      >
        <div className="ssc-band">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m5 12 5 5L20 7" />
          </svg>
          <span>Your account is ready</span>
        </div>
        <div className="ssc-main">
          <h2 id="ssc-title">How did you hear about StudyBond?</h2>
          <p id="ssc-body">Tap one. It shows us where to share more past questions, so other students can find us too.</p>
          <div className="ssc-grid" role="group" aria-labelledby="ssc-title">
            {OPTIONS.map((option) => {
              const on = picked === option.answer;
              const dim = picked !== null && picked !== "OTHER" && !on;
              return (
                <button
                  key={option.answer}
                  type="button"
                  className={`ssc-opt${on ? " on" : ""}${dim ? " dim" : ""}`}
                  aria-pressed={on}
                  onClick={() => choose(option.answer)}
                >
                  <span className="ssc-bub" aria-hidden="true" />
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
          {picked === "OTHER" ? (
            <form
              className="ssc-other"
              onSubmit={(event) => {
                event.preventDefault();
                send({ answer: "OTHER", otherText: otherText.trim() || undefined }, "thanks", 0);
              }}
            >
              <label htmlFor="ssc-other">Where did you hear about us?</label>
              <div>
                <input
                  id="ssc-other"
                  type="text"
                  maxLength={60}
                  autoComplete="off"
                  placeholder="For example, a Telegram group"
                  value={otherText}
                  onChange={(event) => setOtherText(event.target.value)}
                  autoFocus
                />
                <button type="submit" className="ssc-save" disabled={locked}>
                  {save.isPending ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          ) : null}
          {failed ? (
            <p className="ssc-err" role="alert">
              {failed}
            </p>
          ) : null}
          <div className="ssc-foot">
            <span>We only ask once.</span>
            <button type="button" className="ssc-skip" disabled={locked} onClick={() => send({ skip: true }, "quiet", 0)}>
              Skip
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
