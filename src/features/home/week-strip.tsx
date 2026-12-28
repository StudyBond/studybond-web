import { useQuery } from "@tanstack/react-query";

import { cn } from "@/lib/utils/cn";

import { getMonthDays, homeKeys, type DashboardHome } from "./api";
import { FreezeIcon, TickIcon } from "./icons";
import { weekDays, weekStartsInMonth, type WeekDay } from "./week";
import h from "./home.module.css";

const DAY_CLASS: Record<WeekDay["mark"], string> = {
  studied: h.dayDone,
  freeze: h.dayFreeze,
  today: h.dayToday,
  later: h.dayLater,
  none: "",
  unknown: h.dayLater,
};

/** This week, Monday to Sunday. A week that began last month needs that month's days too. */
export function WeekStrip({ data, className }: { data: DashboardHome; className: string }) {
  const today = data.clock.date;
  const before = weekStartsInMonth(today);
  const lastMonth = useQuery({
    queryKey: homeKeys.month(before ?? "none"),
    queryFn: () => getMonthDays(before!),
    enabled: before !== null,
    staleTime: 5 * 60_000,
  });
  return (
    <div className={className} aria-label="This week">
      {weekDays(today, data.month, lastMonth.data).map((day, i) => (
        <div key={day.date} className={cn(h.day, DAY_CLASS[day.mark])}>
          <span className={h.mark} style={{ animationDelay: `${i * 60}ms` }}>
            {day.mark === "studied" ? <TickIcon /> : day.mark === "freeze" ? <FreezeIcon /> : <span className={h.num}>{day.number}</span>}
          </span>
          {day.letter}
        </div>
      ))}
    </div>
  );
}
