/* This week on the streak, Monday to Sunday. Dates are Lagos days ("YYYY-MM-DD"). */

const DAY_MS = 24 * 60 * 60 * 1000;

function addDays(dateKey: string, by: number): string {
  return new Date(Date.parse(`${dateKey}T00:00:00Z`) + by * DAY_MS).toISOString().slice(0, 10);
}

function mondayOf(today: string): string {
  return addDays(today, -((new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7));
}

/** The month before, when this week began in it. Its studied days aren't in the current month's reply. */
export function weekStartsInMonth(today: string): string | null {
  const month = mondayOf(today).slice(0, 7);
  return month === today.slice(0, 7) ? null : month;
}

type StudiedDays = { studied: string[]; frozen: string[] };

export type WeekDay = {
  date: string;
  letter: string;
  number: number;
  /** "unknown" while last month's days haven't loaded: a studied day must not look missed. */
  mark: "studied" | "freeze" | "today" | "later" | "none" | "unknown";
};

/** `lastMonth` is only needed when `weekStartsInMonth` names a month. */
export function weekDays(today: string, thisMonth: StudiedDays, lastMonth?: StudiedDays): WeekDay[] {
  const studied = new Set([...thisMonth.studied, ...(lastMonth?.studied ?? [])]);
  const frozen = new Set([...thisMonth.frozen, ...(lastMonth?.frozen ?? [])]);
  const monday = mondayOf(today);
  const markOf = (date: string): WeekDay["mark"] => {
    if (studied.has(date)) return "studied";
    if (frozen.has(date)) return "freeze";
    if (date === today) return "today";
    if (date > today) return "later";
    return !lastMonth && date.slice(0, 7) !== today.slice(0, 7) ? "unknown" : "none";
  };
  return [..."MTWTFSS"].map((letter, i) => {
    const date = addDays(monday, i);
    return { date, letter, number: Number(date.slice(8)), mark: markOf(date) };
  });
}
