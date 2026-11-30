import type { ReactNode } from "react";

import { deletionWindow } from "@/features/auth/lib/deletion-days";
import { ApiError } from "@/lib/api/client";

import { CalendarIcon } from "./auth-fields";
import { DeletionCalendar } from "./deletion-calendar";

/* "Your 7 days": the dated card on the auth pages (canvas YDsh5rjsoB41sybZzEtemq,
   boards 2 and 3). `showLeft` adds the big "5 days left" count. */
export function DeletionCard({
  scheduledFor,
  showLeft,
  leftWords = "to keep it",
  children,
}: {
  scheduledFor: string;
  showLeft?: boolean;
  leftWords?: string;
  children?: ReactNode;
}) {
  const { days, daysLeft } = deletionWindow(scheduledFor);
  return (
    <div className="au-dcard">
      <div className="au-dcard-band">
        <CalendarIcon />
        <span>Your 7 days</span>
      </div>
      <div className="au-dcard-main">
        {showLeft ? (
          <p className="au-left">
            {daysLeft === 0 ? (
              <>
                <b>Last</b>
                <span>day: keep it today</span>
              </>
            ) : (
              <>
                <b>{daysLeft}</b>
                <span>
                  {daysLeft === 1 ? "day" : "days"} left {leftWords}
                </span>
              </>
            )}
          </p>
        ) : null}
        <DeletionCalendar days={days} />
        {children}
      </div>
    </div>
  );
}

/** The delete date from a 409 ACCOUNT_DELETION_PENDING, or null for any other error. */
export function deletionPendingDate(error: unknown): string | null {
  if (!(error instanceof ApiError) || !error.payload || typeof error.payload !== "object") return null;
  const payload = error.payload as { code?: unknown; details?: { scheduledFor?: unknown } };
  if (payload.code !== "ACCOUNT_DELETION_PENDING") return null;
  const date = payload.details?.scheduledFor;
  return typeof date === "string" && !Number.isNaN(Date.parse(date)) ? date : "";
}
