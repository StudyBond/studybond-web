/* Dates for the 7-day wait before an account is deleted (privacy policy,
   2026-11-29). Everything is counted in Lagos days, the way the backend's
   daily job and its emails count them. The backend sets the delete date 7
   days after the ask; the job removes the account at the first 04:10 after
   that, so the date we show is never later than the real delete. */

const ZONE = "Africa/Lagos";
const DAY_MS = 24 * 60 * 60 * 1000;
export const DELETION_GRACE_DAYS = 7;

/** "2026-12-07" for the Lagos calendar day of this instant. */
function lagosDayKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

/** Noon UTC on a Lagos day: safe to add whole days to (Lagos has no clock changes). */
function noonOf(key: string): Date {
  return new Date(`${key}T12:00:00Z`);
}

function part(date: Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options }).format(date);
}

/** "Monday 7 December" */
export function longDay(iso: string): string {
  const day = noonOf(lagosDayKey(new Date(iso)));
  return `${part(day, { weekday: "long" })} ${part(day, { day: "numeric" })} ${part(day, { month: "long" })}`;
}

/** "Mon 7 Dec" */
export function shortDay(iso: string): string {
  const day = noonOf(lagosDayKey(new Date(iso)));
  return `${part(day, { weekday: "short" })} ${part(day, { day: "numeric" })} ${part(day, { month: "short" })}`;
}

export type DeletionDay = {
  key: string;
  weekday: string;
  date: number;
  month: string;
  isToday: boolean;
  isPast: boolean;
  isEnd: boolean;
};

export type DeletionWindow = {
  days: DeletionDay[];
  /** Whole Lagos days from today to the delete day. 0 = it's the last day. */
  daysLeft: number;
};

/**
 * The 8 days from the ask to the delete day, for the calendar strip.
 * `scheduledFor` is the backend's date; with none, the strip shows what
 * would happen if the student deleted now.
 */
export function deletionWindow(scheduledFor: string | null, now: Date = new Date()): DeletionWindow {
  const todayKey = lagosDayKey(now);
  const endKey = scheduledFor ? lagosDayKey(new Date(scheduledFor)) : lagosDayKey(new Date(now.getTime() + DELETION_GRACE_DAYS * DAY_MS));
  const end = noonOf(endKey);
  const today = noonOf(todayKey);
  const days: DeletionDay[] = [];
  for (let back = DELETION_GRACE_DAYS; back >= 0; back -= 1) {
    const day = new Date(end.getTime() - back * DAY_MS);
    const key = day.toISOString().slice(0, 10);
    days.push({
      key,
      weekday: part(day, { weekday: "short" }),
      date: day.getUTCDate(),
      month: part(day, { month: "short" }),
      isToday: key === todayKey,
      isPast: day.getTime() < today.getTime(),
      isEnd: back === 0,
    });
  }
  const daysLeft = Math.max(0, Math.round((end.getTime() - today.getTime()) / DAY_MS));
  return { days, daysLeft };
}
