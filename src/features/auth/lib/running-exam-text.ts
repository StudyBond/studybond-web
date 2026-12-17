import type { RunningExamElsewhere } from "@/lib/api/auth";

/* The words for "you have an exam running on another device", shared by the
   login form, the code form and the parked screen, so all three say the
   same thing. */

function clockTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" });
}

function timeLeft(secondsLeft: number) {
  const minutes = Math.ceil(secondsLeft / 60);
  if (minutes <= 1) return "in its last minute";
  return `with about ${minutes} minutes left`;
}

/** One sentence per exam, e.g. "Tecno Spark 10 is in the middle of an exam. It started at 9:40 am, with about 29 minutes left." */
export function describeRunningExam(exam: RunningExamElsewhere) {
  const device = exam.deviceName?.trim() || "Your other device";
  return `${device} is in the middle of an exam. It started at ${clockTime(exam.startedAt)}, ${timeLeft(exam.secondsLeft)}.`;
}

export const RUNNING_EXAM_CONSEQUENCE =
  "If you carry on here, that device will hand in the answers it has so far, and the exam will end there.";
