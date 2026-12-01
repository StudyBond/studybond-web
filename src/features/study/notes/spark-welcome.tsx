"use client";

import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronRight } from "lucide-react";

import { SparkMascot, SPARK_MOOD } from "@/components/spark/spark-mascot";
import s from "./note.module.css";

/** How long the offer stays (the user: 5 to 10 seconds; 8 approved). */
export const WELCOME_MS = 8000;

/* A returning student opens on card 1, never moved on their own. Spark waves
   in (mood 10, "Welcome back") and offers the card they stopped at, for 8
   seconds. Next or Back closes it too (the parent sets show to false). */
export function SparkWelcome({
  show,
  stoppedAt,
  onJump,
  onTimeUp,
}: {
  show: boolean;
  stoppedAt: string;
  onJump: () => void;
  onTimeUp: () => void;
}) {
  const still = useReducedMotion();

  useEffect(() => {
    if (!show) return;
    const t = window.setTimeout(onTimeUp, WELCOME_MS);
    return () => window.clearTimeout(t);
  }, [show, onTimeUp]);

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          key="spark-welcome"
          className={s.spk}
          role="status"
          initial={still ? { opacity: 0 } : { x: 170 }}
          animate={still ? { opacity: 1 } : { x: 0 }}
          exit={still ? { opacity: 0 } : { x: 190 }}
          transition={{ type: "spring", stiffness: 260, damping: 22, delay: 0.4 }}
        >
          <motion.div
            className={s.bub}
            initial={still ? false : { opacity: 0, scale: 0.85, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.3 }}
            style={{ transformOrigin: "100% 100%" }}
          >
            <p><b>Welcome back!</b> You stopped at {stoppedAt}.</p>
            <button type="button" className={s.bubBtn} onClick={onJump}>
              Jump back there
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </motion.div>
          <SparkMascot mood={SPARK_MOOD.welcome} className={s.spark} label="Spark waving" />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
