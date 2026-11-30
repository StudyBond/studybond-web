import type { DeletionDay } from "@/features/auth/lib/deletion-days";
import { cn } from "@/lib/utils/cn";

import c from "./deletion-calendar.module.css";

/* The 7-day strip (canvas YDsh5rjsoB41sybZzEtemq): the day of the ask, the
   days the student can still keep the account, and the delete day in red.
   Used on the delete page, right after deleting, and at login. The strip is
   a picture of dates the text around it already says, so screen readers
   skip it. */
export function DeletionCalendar({ days, big = false }: { days: DeletionDay[]; big?: boolean }) {
  return (
    <div aria-hidden="true">
      <div className={cn(c.cal, big && c.big)}>
        {days.map((day) => (
          <div
            key={day.key}
            className={cn(c.day, day.isPast && c.past, day.isToday && c.today, day.isEnd && c.end)}
          >
            <small>{day.isToday ? "Today" : day.weekday}</small>
            <b>{day.date}</b>
            {big ? <small>{day.month}</small> : null}
          </div>
        ))}
      </div>
      <div className={c.key}>
        <span><i className={c.keyToday} />Today</span>
        <span><i className={c.keyEnd} />Deleted for good</span>
      </div>
    </div>
  );
}
