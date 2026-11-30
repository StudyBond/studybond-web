"use client";

import type { Route } from "next";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { DELETION_GRACE_DAYS, longDay } from "@/features/auth/lib/deletion-days";

import { AuthFrame, AuthHead } from "./auth-frame";
import { DeletionCard } from "./deletion-card";

/* Right after "Delete my account" (canvas YDsh5rjsoB41sybZzEtemq, board 2).
   The student is already logged out; ?on= carries the backend's delete date.
   Without one (an old link), we count 7 days from now, which is what the
   backend did. */
export function AccountDeleted() {
  const searchParams = useSearchParams();
  const on = searchParams.get("on");
  const [fallback] = useState(() => new Date(Date.now() + DELETION_GRACE_DAYS * 24 * 60 * 60 * 1000).toISOString());
  const scheduledFor = on && !Number.isNaN(Date.parse(on)) ? on : fallback;
  const day = longDay(scheduledFor);

  return (
    <AuthFrame
      topQuestion="Changed your mind?"
      topLabel="Log in"
      topHref="/login"
      sideLabel="Your 7 days"
      side={
        <div className="au-side-in">
          <DeletionCard scheduledFor={scheduledFor} showLeft leftWords="to change your mind">
            <p>
              Until <b>{day}</b>, your papers, report card and plan are still here. Log in and keep them any day.
            </p>
          </DeletionCard>
        </div>
      }
    >
      <AuthHead title={`Your account will be deleted on ${day}`}>
        <p>We&apos;ve logged you out on every device and taken your name off the League. We sent this date to your email too.</p>
      </AuthHead>

      <div className="au-phone-only">
        <DeletionCard scheduledFor={scheduledFor} />
      </div>

      <div className="au-warn">
        <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v4M12 16h.01" />
        </svg>
        <span>
          <b>Changed your mind?</b> Log in any day before then and tap Keep my account. Nothing is gone until {day}.
        </span>
      </div>

      <div className="au-stack">
        <Link className="au-btn" href={"/" as Route}>
          Go to the homepage
        </Link>
        <p className="au-alt">
          Want it back? <Link href={"/login" as Route}>Log in to keep it</Link>
        </p>
      </div>
    </AuthFrame>
  );
}
