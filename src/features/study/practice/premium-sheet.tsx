"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";

import { priceLine } from "@/features/home/format";
import { NoteText } from "@/features/study/notes/note-blocks";
import { cn } from "@/lib/utils/cn";
import { PREMIUM_HREF, subjectHref, usePremiumPlan } from "./queries";
import { plural } from "./set-logic";
import { Sheet } from "./sheet";
import { SparkStill } from "./spark-still";
import s from "./practice.module.css";

/** What the student was after when premium came up, so the sheet can speak to it. */
export type PremiumAsk =
  | { for: "card"; noteTitle: string; cardTitle: string }
  | { for: "note"; noteTitle: string; cards: number }
  | { for: "more"; topic: string; left: number; missed: boolean }
  | { for: "topics" };

const EVERY_NOTE = "Every smart note in every subject";
const EVERY_TOPIC = "Practise every topic, as many sets as you want";
const COMES_BACK = "The questions you miss come back until you get them";

function pitch(ask: PremiumAsk, subject: string): { head: string; perks: string[] } {
  switch (ask.for) {
    case "card":
      return {
        head: "Read why, in the note",
        perks: [`"${ask.cardTitle}" and every other card in ${ask.noteTitle}`, EVERY_NOTE, EVERY_TOPIC],
      };
    case "note":
      return {
        head: `Open the whole ${ask.noteTitle} note`,
        perks: [`All ${plural(ask.cards, "card")} in ${ask.noteTitle}, in teaching order`, EVERY_NOTE, EVERY_TOPIC],
      };
    case "more":
      return {
        head: `Keep going on ${ask.topic}`,
        perks: [
          ask.left > 0
            ? `The other ${plural(ask.left, `${ask.topic} question`)}${ask.missed ? ", with more on what you missed" : ", with parts you have not tried"}`
            : EVERY_TOPIC,
          COMES_BACK,
          EVERY_NOTE,
        ],
      };
    case "topics":
      return {
        head: `Keep practising ${subject} with Premium`,
        perks: ["Every topic, as many sets as you want", COMES_BACK, EVERY_NOTE],
      };
  }
}

export function PremiumSheet({ ask, subject, onClose }: { ask: PremiumAsk; subject: string; onClose: () => void }) {
  const router = useRouter();
  const { data: plan } = usePremiumPlan();
  const { head, perks } = pitch(ask, subject);
  const aboutNote = ask.for === "card" || ask.for === "note";

  return (
    <Sheet label="StudyBond Premium" onClose={onClose} className={cn(s.slip, s.premium)}>
      <SparkStill mood={aboutNote ? "lets-look" : "keep-going"} className={s.sheetSpark} />
      <h2 className={s.premiumHead}><NoteText text={head} /></h2>
      <ul className={s.perks}>
        {perks.map((perk) => (
          <li key={perk}><Check aria-hidden="true" /><span><NoteText text={perk} /></span></li>
        ))}
      </ul>
      {plan ? <p className={s.price}>{priceLine(plan.priceNaira, plan.durationMonths)}</p> : null}
      <Link href={PREMIUM_HREF} className={cn(s.btn, s.ink)}>Get Premium</Link>
      {aboutNote ? (
        <button type="button" className={cn(s.btn, s.plainInk)} onClick={onClose}>Not now</button>
      ) : (
        <button type="button" className={cn(s.btn, s.plainInk)} onClick={() => { onClose(); router.push(subjectHref(subject)); }}>
          Use my free set in another subject
        </button>
      )}
    </Sheet>
  );
}
