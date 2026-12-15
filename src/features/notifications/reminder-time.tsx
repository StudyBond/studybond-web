"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

import { getStreakSummary } from "@/lib/api/streaks";
import { cn } from "@/lib/utils/cn";

import { ExampleAlert, Sheet } from "./asks";
import { useSetAlertSwitch } from "./hooks";
import s from "./notifications.module.css";

// Hours are Lagos time. Keep these rules and words in step with the backend's
// streak job (notifications.constants.ts and notifications.service.ts).

export const DEFAULT_REMINDER_HOUR = 21;

const HOUR_GROUPS = [
  { name: "Morning", from: 6, to: 11 },
  { name: "Afternoon", from: 12, to: 16 },
  { name: "Evening", from: 17, to: 22 },
];

export function hourLabel(hour: number) {
  if (hour < 12) return `${hour} am`;
  if (hour === 12) return "12 pm";
  return `${hour - 12} pm`;
}

function clockLabel(hour: number) {
  return hourLabel(hour).replace(" ", ":00 ");
}

function lastCallHour(hour: number) {
  return hour <= 18 ? 21 : 23;
}

export function useStreakDays() {
  const streak = useQuery({ queryKey: ["dashboard", "streak"], queryFn: getStreakSummary, staleTime: 60_000 });
  const data = streak.data;
  if (!data || data.currentStreak <= 0 || data.status === "BROKEN" || data.status === "INACTIVE") return 0;
  return data.currentStreak;
}

export function reminderTitle(hour: number, days: number) {
  if (days > 0) return hour >= 17 ? `Your ${days}-day streak ends at midnight` : `Keep your ${days}-day streak going today`;
  return hour >= 17 ? "Start a streak tonight" : "Start a streak today";
}

function lastCallTitle(hour: number, days: number) {
  const left = 24 - lastCallHour(hour);
  const words = left === 1 ? "1 hour left" : `${left} hours left`;
  return days > 0 ? `${words} to keep your ${days}-day streak` : `${words} to start a streak today`;
}

export function reminderWhen(hour: number) {
  return `${hourLabel(hour)} on days you haven't studied, and ${hourLabel(lastCallHour(hour))} if you still haven't.`;
}

function errorText(error: unknown) {
  return error instanceof Error && error.message ? error.message : "Could not save that. Try again.";
}

export function ReminderSheet({ hour, onClose }: { hour: number; onClose: () => void }) {
  const [picked, setPicked] = useState(hour);
  const days = useStreakDays();
  const set = useSetAlertSwitch();

  function save() {
    onClose();
    if (picked === hour) return;
    set.mutate(
      { streakReminderHour: picked },
      {
        onSuccess: () => toast.success(`We'll remind you at ${hourLabel(picked)}`),
        onError: (error) => toast.error(errorText(error)),
      },
    );
  }

  const last = lastCallHour(picked);
  return (
    <Sheet label="When should we remind you?" onDismiss={onClose}>
      <h2 tabIndex={-1}>When should we remind you?</h2>
      <p className={s.lead}>
        Pick the time you usually study. We only remind you on days you <b>haven&apos;t studied yet</b>.
      </p>

      {HOUR_GROUPS.map((group) => (
        <div key={group.name}>
          <div className={s.cap}>{group.name}</div>
          <div className={s.hrs}>
            {Array.from({ length: group.to - group.from + 1 }, (_, i) => group.from + i).map((h) => (
              <button
                key={h}
                type="button"
                className={cn(s.hr, h === picked && s.hrOn)}
                aria-pressed={h === picked}
                onClick={() => setPicked(h)}
              >
                {hourLabel(h)}
              </button>
            ))}
          </div>
        </div>
      ))}

      <div className={s.cap} style={{ marginTop: 18 }}>At {hourLabel(picked)}</div>
      <ExampleAlert
        title={reminderTitle(picked, days)}
        text={days > 0 ? "One quick paper keeps it. Today's challenge takes 3 minutes." : "One quick paper starts it. Today's challenge takes 3 minutes."}
        time={clockLabel(picked)}
        actions={["Start today's challenge"]}
      />
      <div className={s.cap}>At {hourLabel(last)}, only if you still haven&apos;t studied</div>
      <ExampleAlert
        title={lastCallTitle(picked, days)}
        text="Still time for one quick paper. Today's challenge takes 3 minutes."
        time={clockLabel(last)}
        actions={["Start today's challenge"]}
      />

      <p className={s.fine} style={{ textAlign: "left" }}>
        10 pm is the latest, so there&apos;s still time for a paper before the day ends.
      </p>
      <button type="button" className={cn(s.btn, s.wide)} style={{ marginTop: 12 }} onClick={save}>
        Remind me at {hourLabel(picked)}
      </button>
    </Sheet>
  );
}
