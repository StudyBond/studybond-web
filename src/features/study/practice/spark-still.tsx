import { cn } from "@/lib/utils/cn";
import s from "./practice.module.css";

export type SparkStillMood =
  | "champion" | "correct" | "explaining" | "gift" | "got-it" | "its-okay" | "keep-going"
  | "lets-look" | "on-fire" | "searching" | "waiting" | "well-done" | "wink";

/** Spark as a still picture, for places too small or too quick for the live mascot. */
export function SparkStill({ mood, className, pop }: { mood: SparkStillMood; className?: string; pop?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element -- small, fixed files
  return <img src={`/spark/moods/${mood}.png`} alt="" className={cn(s.spark, pop && s.pop, className)} />;
}
