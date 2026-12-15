"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils/cn";

import { WhatsAppGlyph } from "./channel-sheet";
import {
  type Community,
  dismissGroupForSession,
  hasJoinedGroup,
  setJoinedGroup,
  setSeenWelcome,
} from "./community";
import { boardLabel, dayMonth, lagosKey } from "./format";
import s from "./home.module.css";

const PHONE_NOTE = "In the group, other members can see your phone number.";

/**
 * Board 1: the first Home visit after premium starts or is extended. A new
 * premium student is signed out when they pay, so this waits for Home rather
 * than showing on the Plan page. It shows once for each payment or grant.
 */
export function PremiumWelcomeSheet({ community: c, onClose }: { community: Community; onClose: () => void }) {
  const welcome = c.premiumWelcome!;
  // Worked out once: joining from this sheet must not change it while it closes.
  const [offerGroup] = useState(() => Boolean(c.groupUrl) && !hasJoinedGroup(c.boardCode));
  const label = boardLabel({ code: c.boardCode, examName: c.examName });
  const until = dayMonth(lagosKey(welcome.endsOn));

  useEffect(() => {
    setSeenWelcome(c.boardCode, welcome.id);
  }, [c.boardCode, welcome.id]);

  const later = () => {
    if (offerGroup) dismissGroupForSession(c.boardCode, false);
    onClose();
  };
  const joined = () => {
    setJoinedGroup(c.boardCode);
    onClose();
  };

  return createPortal(
    <div className={cn("sb-ui", s.scrim)} onClick={later}>
      <div className={s.sheet} role="dialog" aria-modal="true" aria-labelledby="premium-welcome-title" onClick={(event) => event.stopPropagation()}>
        <div className={s.paidK}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" />
            <path d="m7.5 12.5 3 3 6-6.5" />
          </svg>
          {welcome.source === "payment" ? "Payment confirmed" : "Added by the StudyBond team"}
        </div>
        <h2 id="premium-welcome-title" className={s.welcomeH}>
          {welcome.kind === "extended" ? `Premium is extended for ${label}` : `Premium is on for ${label}`}
        </h2>
        <p className={s.welcomeP}>
          {welcome.kind === "extended"
            ? `It now runs until ${until}.`
            : `It runs until ${until}. Full papers and explanations are open.`}
        </p>

        {offerGroup ? (
          <>
            <div className={s.tear} />
            <div className={s.grpRow}>
              <span className={s.waTile}><WhatsAppGlyph /></span>
              <span>
                <b>Your premium group</b>
                <span>A private WhatsApp group for {label} premium students. Ask questions, share tips and find people to Duel.</span>
              </span>
            </div>
            <a href={c.groupUrl!} target="_blank" rel="noopener noreferrer" className={cn(s.btn, s.sheetBtn)} onClick={joined}>
              Join the group
            </a>
            <button type="button" className={s.sheetClose} style={{ marginTop: 10 }} onClick={later}>Later</button>
            <button type="button" className={s.skip} style={{ display: "block", margin: "8px auto 0" }} onClick={joined}>
              I&rsquo;ve already joined
            </button>
            <p className={s.phoneNote}>{PHONE_NOTE}</p>
          </>
        ) : (
          <button type="button" className={cn(s.btn, s.sheetBtn)} onClick={onClose}>Done</button>
        )}
      </div>
    </div>,
    document.body,
  );
}

/**
 * Board 2: a premium student on a board with a group who hasn't joined it.
 * "Not now" holds for the session and counts; after three it stops asking.
 */
export function PremiumGroupReminderSheet({ community: c, onClose }: { community: Community; onClose: () => void }) {
  const label = boardLabel({ code: c.boardCode, examName: c.examName });
  const notNow = () => {
    dismissGroupForSession(c.boardCode, true);
    onClose();
  };
  const joined = () => {
    setJoinedGroup(c.boardCode);
    onClose();
  };

  return createPortal(
    <div className={cn("sb-ui", s.scrim)} onClick={notNow}>
      <div className={s.sheet} role="dialog" aria-modal="true" aria-labelledby="premium-group-title" onClick={(event) => event.stopPropagation()}>
        <span className={s.waTile}><WhatsAppGlyph /></span>
        <h2 id="premium-group-title" style={{ marginTop: 14 }}>Join the {label} premium group</h2>
        <p style={{ marginBottom: 0 }}>It comes with your premium. A private WhatsApp group where premium students ask questions, share tips and find people to Duel.</p>
        <p className={s.phoneLine}>{PHONE_NOTE}</p>
        <a href={c.groupUrl!} target="_blank" rel="noopener noreferrer" className={cn(s.btn, s.sheetBtn)} style={{ marginTop: 0 }} onClick={joined}>
          Join the group
        </a>
        <button type="button" className={s.sheetClose} onClick={notNow}>Not now</button>
        <button type="button" className={s.skip} style={{ display: "block", margin: "10px auto 0" }} onClick={joined}>
          I&rsquo;ve already joined
        </button>
      </div>
    </div>,
    document.body,
  );
}
