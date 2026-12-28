// The sums behind topic practice. Run with: node --test tests/set-logic.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  bestStreak, cardAccess, cardsBehind, inSentence, optionsOf, previewMix, questionNumbers, scoreByPart, shouldGuardCard, streakAt,
} from "../src/features/study/practice/set-logic.ts";

const card = (factIndex) => ({ slug: "heredity", noteTitle: "Heredity", factIndex, factCount: 9, title: `Card ${factIndex}`, peek: "" });
/** "1" right, "0" wrong, "-" not answered yet. Every right answer is A. */
const set = (marks, part = () => "Terms") => [...marks].map((mark, i) => ({
  question: { id: i + 1, correctAnswer: " a" },
  year: 1990, part: part(i), card: card(i % 3),
  answer: mark === "-" ? null : { questionId: i + 1, answer: mark === "1" ? "A" : "B", unsure: false },
}));

test("streaks stop at a miss and at an unanswered question", () => {
  assert.equal(streakAt(set("1101"), 1), 2);
  assert.equal(streakAt(set("1101"), 3), 1);
  assert.equal(streakAt(set("11--"), 2), 0);
  assert.equal(streakAt(set("1"), -1), 0);
  assert.equal(bestStreak(set("0111011")), 3);
  assert.equal(bestStreak([]), 0);
});

test("parts come weakest first, and questions with no part are left out", () => {
  const items = set("110010", (i) => ["Terms", "Terms", "Crosses", "Crosses", "Linkage", null][i]);
  assert.deepEqual(scoreByPart(items).map((p) => [p.part, p.right]), [["Crosses", 0], ["Terms", 2], ["Linkage", 1]]);
});

test("the cards behind a set are those of the misses, or all when nothing was missed", () => {
  assert.deepEqual(cardsBehind(set("0110")).map((c) => [c.card.factIndex, c.numbers]), [[0, [1, 4]]]);
  assert.equal(cardsBehind(set("1111")).length, 3);
});

test("a free card opens once, then only that card", () => {
  const used = { setSize: 5, set: null, card: { slug: "heredity", factIndex: 2, title: "" } };
  assert.equal(cardAccess(null, card(1)), "open");
  assert.equal(cardAccess({ ...used, card: null }, card(1)), "claim");
  assert.equal(cardAccess(used, card(2)), "open");
  assert.equal(cardAccess(used, card(1)), "locked");
});

test("the free card is kept back from a right answer while it could do more good", () => {
  assert.deepEqual(shouldGuardCard(set("0----"), 0), { guard: false, missed: null });
  assert.deepEqual(shouldGuardCard(set("01---"), 1), { guard: true, missed: 0 });
  assert.deepEqual(shouldGuardCard(set("1----"), 0), { guard: true, missed: null });
  assert.deepEqual(shouldGuardCard(set("11111"), 0), { guard: false, missed: null });
});

test("the preview matches what the backend picks", () => {
  assert.deepEqual(previewMix([{ due: 9, unseen: 30, rest: 4 }], 10), { due: 4, unseen: 6, rest: 0 });
  assert.deepEqual(previewMix([{ due: 1, unseen: 30, rest: 0 }], 10), { due: 1, unseen: 9, rest: 0 });
  assert.deepEqual(previewMix([{ due: 9, unseen: 2, rest: 4 }], 10), { due: 8, unseen: 2, rest: 0 });
  assert.deepEqual(previewMix([{ due: 1, unseen: 1, rest: 1 }, { due: 0, unseen: 1, rest: 9 }], 10), { due: 1, unseen: 2, rest: 7 });
  assert.deepEqual(previewMix([{ due: 1, unseen: 1, rest: 0 }], 10), { due: 1, unseen: 1, rest: 0 });
});

test("names read well inside a sentence", () => {
  assert.equal(inSentence("Test crosses"), "test crosses");
  assert.equal(inSentence("Mendel's laws"), "Mendel's laws");
  assert.equal(inSentence("DNA and genes"), "DNA and genes");
  assert.equal(questionNumbers([2]), "Question 2");
  assert.equal(questionNumbers([2, 5, 9]), "Questions 2, 5 and 9");
});

test("an option with only a picture is still an option", () => {
  const q = { optionA: "One", optionB: "", optionC: " ", optionD: "Four", optionE: null, optionBImageUrl: "https://x/y.png" };
  assert.deepEqual(optionsOf(q).map((o) => o.key), ["A", "B", "D"]);
});
