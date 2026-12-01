"use client";

import { useEffect, useState } from "react";
import { Alignment, Fit, Layout, useRive } from "@rive-app/react-canvas";

/* Spark, StudyBond's mascot, live from its Rive file (public/spark/spark.riv,
   built in the spark-mascot project). The app picks the mood with one
   number on the "Spark" view model, as in the 19 Nov web sample:
   0 idle, 1 Studying, 2 Thinking, 3 Focused, 4 Time's Up, 5 Got It!,
   6 Correct!, 7 Keep Going!, 8 Well Done!, 9 It's okay, 10 Welcome back.
   Never shown during an exam (the user's rule, 19 Nov 2026).

   Spark stays invisible until the file has loaded, then fades in, so the
   empty canvas never shows. On the free Rive plan the player then shows a
   short black splash with the Rive mark before Spark appears; that is
   Rive's branding and is left alone (a paid plan removes it). */

export const SPARK_MOOD = {
  idle: 0,
  studying: 1,
  thinking: 2,
  focused: 3,
  timesUp: 4,
  gotIt: 5,
  correct: 6,
  keepGoing: 7,
  wellDone: 8,
  itsOkay: 9,
  welcome: 10,
} as const;

export type SparkMood = (typeof SPARK_MOOD)[keyof typeof SPARK_MOOD];

export function SparkMascot({
  mood = SPARK_MOOD.idle,
  className,
  label = "Spark",
}: {
  mood?: SparkMood;
  className?: string;
  label?: string;
}) {
  const [shown, setShown] = useState(false);
  const { rive, RiveComponent } = useRive({
    src: "/spark/spark.riv",
    onLoad: () => {
      requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    },
    stateMachines: "Spark",
    autoplay: true,
    autoBind: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.BottomCenter }),
  });

  useEffect(() => {
    const vm = rive?.viewModelInstance;
    const value = vm?.number("mood");
    if (value) value.value = mood;
  }, [rive, mood]);

  return (
    <div
      className={className}
      role="img"
      aria-label={label}
      style={{ opacity: shown ? 1 : 0, transition: "opacity 0.25s ease" }}
    >
      <RiveComponent />
    </div>
  );
}
