import type { FreeUse, GivenAnswer, SetMix, TeachingCard } from "@/lib/api/topic-practice";
import type { OptionKey, StudyQuestion } from "@/lib/api/study";

/* The sums behind topic practice, apart from the screens that show them. */

/** One question of a set, with what the student did. Answer is null until checked. */
export type SetItem = {
  question: StudyQuestion;
  year: number | null;
  part: string | null;
  card: TeachingCard | null;
  answer: GivenAnswer | null;
};

export type Option = { key: OptionKey; text: string; image: string | null };

const KEYS = ["A", "B", "C", "D", "E"] as const;

export function optionsOf(q: StudyQuestion): Option[] {
  return KEYS
    .map((key) => ({ key, text: q[`option${key}`] ?? "", image: q[`option${key}ImageUrl`] }))
    .filter((o) => o.text.trim() !== "" || o.image);
}

export function correctKey(q: StudyQuestion): string {
  return q.correctAnswer.trim().toUpperCase();
}

export function isRight(item: SetItem): boolean {
  return item.answer !== null && item.answer.answer === correctKey(item.question);
}

/** Right answers in a row, up to and including this question. */
export function streakAt(items: SetItem[], index: number): number {
  let n = 0;
  for (let i = index; i >= 0 && isRight(items[i]); i -= 1) n += 1;
  return n;
}

export function bestStreak(items: SetItem[]): number {
  return Math.max(0, ...items.map((_, i) => streakAt(items, i)));
}

/** Score in each part of the topic, weakest first. Questions with no part are left out. */
export function scoreByPart(items: SetItem[]): Array<{ part: string; marks: boolean[]; right: number }> {
  const parts = new Map<string, boolean[]>();
  for (const item of items) {
    if (item.part) parts.set(item.part, [...(parts.get(item.part) ?? []), isRight(item)]);
  }
  return [...parts.entries()]
    .map(([part, marks]) => ({ part, marks, right: marks.filter(Boolean).length }))
    .sort((a, b) => a.right / a.marks.length - b.right / b.marks.length);
}

/**
 * The note cards behind a set, each with the question numbers it teaches:
 * those of the missed questions, or of every question when all were right.
 */
export function cardsBehind(items: SetItem[]): Array<{ card: TeachingCard; numbers: number[] }> {
  const allRight = items.every(isRight);
  const cards = new Map<string, { card: TeachingCard; numbers: number[] }>();
  items.forEach((item, i) => {
    if (!item.card || (!allRight && isRight(item))) return;
    const key = cardKey(item.card);
    const seen = cards.get(key) ?? { card: item.card, numbers: [] };
    seen.numbers.push(i + 1);
    cards.set(key, seen);
  });
  return [...cards.values()];
}

export function cardKey(card: { slug: string; factIndex: number }): string {
  return `${card.slug}#${card.factIndex}`;
}

/** open: premium, or the free card already used on this one. claim: would use up the free card. */
export type CardAccess = "open" | "claim" | "locked";

export function cardAccess(free: FreeUse, card: { slug: string; factIndex: number }): CardAccess {
  if (!free) return "open";
  if (!free.card) return "claim";
  return cardKey(free.card) === cardKey(card) ? "open" : "locked";
}

/**
 * The free card helps most on a question they missed. Before it goes on one
 * they got right, suggest keeping it. `index` is the question on screen;
 * `missed` is an earlier missed question whose card would be better, if any.
 */
export function shouldGuardCard(items: SetItem[], index: number): { guard: boolean; missed: number | null } {
  if (!isRight(items[index])) return { guard: false, missed: null };
  const missed = items.findIndex((item, i) => i !== index && item.answer !== null && !isRight(item) && item.card !== null);
  const finished = items.every((item) => item.answer !== null);
  return { guard: missed >= 0 || !finished, missed: missed >= 0 ? missed : null };
}

const MISSED_SHARE = 0.4;

/** What the next set will hold, by the same rule the backend picks with (topic-rules.ts, pickSet). */
export function previewMix(parts: SetMix[], setSize: number): SetMix {
  const all = parts.reduce(
    (sum, m) => ({ due: sum.due + m.due, unseen: sum.unseen + m.unseen, rest: sum.rest + m.rest }),
    { due: 0, unseen: 0, rest: 0 },
  );
  let due = Math.min(all.due, Math.floor(setSize * MISSED_SHARE));
  const unseen = Math.min(all.unseen, setSize - due);
  due = Math.min(all.due, setSize - unseen);
  return { due, unseen, rest: Math.min(all.rest, setSize - unseen - due) };
}

export function minutesFor(questions: number): number {
  return Math.max(1, Math.round(questions * 0.9));
}

/** "Mendel's laws" stays; "Test crosses" becomes "test crosses" inside a sentence. */
export function inSentence(name: string): string {
  const [first = ""] = name.split(/\s/);
  // Names (Mendel's), abbreviations (DNA) and formulas keep their capitals.
  if (/['’]s$/.test(first) || /[A-Z0-9$]/.test(first.slice(1))) return name;
  return name.charAt(0).toLowerCase() + name.slice(1);
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** "Question 2", "Questions 2 and 5", "Questions 2, 5 and 9" */
export function questionNumbers(numbers: number[]): string {
  if (numbers.length === 1) return `Question ${numbers[0]}`;
  return `Questions ${numbers.slice(0, -1).join(", ")} and ${numbers[numbers.length - 1]}`;
}
