// Plays topic practice in a real browser against a stand-in backend, and
// saves pictures of every screen to tests/shots.
//   BASE_URL=http://localhost:3000 node tests/topic-practice.browser.mjs
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const SHOTS = new URL("./shots/", import.meta.url);
mkdirSync(SHOTS, { recursive: true });
const PHONE = { width: 390, height: 844 };
const SMALL = { width: 320, height: 640 };
const LAPTOP = { width: 1366, height: 768 };

/* ---- A stand-in backend. Every right answer is A. ---- */

const PARTS = ["Test crosses and ratios", "Mendel's laws", "Terms"];
const FACTS = ["Alleles and genes", "Homozygous: two of the **same** allele", "The test cross"];
const question = (id) => ({
  id, questionText: id === 2 ? "A pea plant with $T$ and $t$ alleles is crossed with $tt$. What share of the offspring is short?" : `Which of these best describes the organism in question ${id}?`,
  hasImage: false, imageUrl: null, optionA: "A homozygote", optionB: "A heterozygote", optionC: "$\\frac{1}{4}$ of the offspring", optionD: "A hybrid", optionE: null,
  optionAImageUrl: null, optionBImageUrl: null, optionCImageUrl: null, optionDImageUrl: null, optionEImageUrl: null,
  parentQuestionText: null, parentQuestionImageUrl: null, subject: "Biology", topic: "Heredity", correctAnswer: "A",
  explanation: { text: "When both alleles at a gene locus are the same, the organism is **homozygous**.\n\nAnswer: A.", imageUrl: null, additionalNotes: null },
});
const topicRow = (topic, branch, level, right, answered, hasNote = false) => ({ topic, branch, level, right, answered, hasNote, questions: 83 });

function backend(premium) {
  const state = { set: null, setDone: false, card: null, sets: 0, finishCalls: 0, failFinish: 0, answers: new Map(), unknown: new Set() };
  const free = () => (premium ? null : {
    setSize: 5, set: state.set ? { topic: "Heredity", finished: state.setDone } : null,
    card: state.card === null ? null : { slug: "heredity", factIndex: state.card, title: FACTS[state.card] },
  });
  const ok = (data, status = 200) => ({ status, json: { success: true, data } });
  const no = (status, code) => ({ status, json: { success: false, message: code, code, error: { code, message: code } } });
  const reply = (method, path, body, query) => {
    if (path === "/api/auth/me") return { status: 200, json: { id: 1, email: "ada@example.com", fullName: "Ada Obi", role: "USER" } };
    if (path === "/api/users/profile") return ok({ id: 1, email: "ada@example.com", fullName: "Ada Obi", isVerified: true, role: "USER", isPremium: premium, emailUnsubscribed: false, createdAt: "2026-01-01", updatedAt: "2026-01-01" });
    if (path === "/api/users/stats") return ok({ sp: 0, weeklySp: 0, currentStreak: 0, totalExams: 0 });
    if (path === "/api/streaks") return ok({ currentStreak: 0, longestStreak: 0 });
    if (path === "/api/subscriptions/status") return ok({ isPremium: premium, planType: "X", priceNaira: 4321, currency: "NGN", durationMonths: 6, currentSubscription: null });
    if (path === "/api/institutions/exam-profile") {
      return ok({
        institution: { code: "JAMB", name: "JAMB", slug: "jamb" }, maxSubjects: 4, fullExamQuestions: 180, fullExamDurationSeconds: 7200, duelDurationSeconds: 5400,
        allowMixedPartialExams: true, allowMixedFullExams: true, studyModeEnabled: true, trackName: "UTME", targetScoreMax: 400,
        subjects: ["English", "Biology", "Chemistry", "Physics", "Mathematics", "Government"].map((name, i) => ({
          name, code: name.slice(0, 3).toUpperCase(), aliases: [], iconName: "book", colorToken: "emerald", questionCount: 100, freeQuestionCount: 40, soloDurationSeconds: 1320, isCompulsory: i === 0, displayOrder: i,
        })),
      });
    }
    if (path === "/api/study/practice/topics") {
      return ok({
        subject: query.get("subject"), isPremium: premium, setSize: premium ? 10 : 5, free: free(), upNext: premium ? { topic: "Heredity", missed: 4, of: 6 } : null,
        topics: [
          topicRow("Heredity", "Heredity and Variations", "LEARNING", 11, 19, true), topicRow("Variation in Population", "Heredity and Variations", "NEW", 0, 0),
          topicRow("Ecosystem: Food Chains, Energy Flow and Nutrient Cycling in Nature", "Ecology", "SOLID", 17, 20, true), topicRow("Growth", "Form and Functions", "MASTERED", 12, 12),
        ],
      });
    }
    if (path === "/api/study/practice/topic") {
      return ok({
        subject: "Biology", topic: "Heredity", branch: "Heredity and Variations", isPremium: premium, setSize: premium ? 10 : 5, free: free(), level: "LEARNING", right: 11, answered: 19, questions: 83,
        parts: PARTS.map((name, i) => ({ name, questions: 28, right: [2, 5, 4][i], answered: [7, 6, 6][i], mix: { due: 2, unseen: 20, rest: 6 } })),
        notes: [{ slug: "heredity", title: "Heredity", readMinutes: 11, cards: 3 }],
      });
    }
    if (path === "/api/study/practice/sets" && method === "POST") {
      if (!premium && state.setDone) return no(403, "TOPIC_FREE_SET_USED");
      if (premium || !state.set) { state.sets += 1; state.set = { examId: 100 + state.sets, parts: body.parts }; state.answers = new Map(); }
      const ids = Array.from({ length: premium ? 10 : 5 }, (_, i) => i + 1);
      return ok({
        examId: state.set.examId, subjects: ["Biology"], totalQuestions: ids.length, isPremiumSession: premium, questions: ids.map(question), topic: "Heredity", free: free(),
        details: ids.map((id) => ({ questionId: id, year: 1980 + id, part: body.parts[0] ?? PARTS[id % 3], card: { slug: "heredity", noteTitle: "Heredity", factIndex: id % 3, factCount: 3, title: FACTS[id % 3], peek: "Every body cell carries two copies of each gene, one from…" } })),
        given: [...state.answers.values()],
      }, 201);
    }
    if (/^\/api\/study\/\d+\/answers$/.test(path)) { for (const a of body.answers) if (!state.answers.has(a.questionId)) state.answers.set(a.questionId, a); return ok({ saved: true }); }
    if (/\/sets\/\d+\/finish$/.test(path)) {
      state.finishCalls += 1;
      if (state.failFinish > 0) { state.failFinish -= 1; return no(500, "SERVER_ERROR"); }
      state.setDone = true;
      const total = body.answers.length, score = body.answers.filter((a) => a.answer === "A").length, need = Math.ceil(total * 0.8);
      return ok({
        examId: state.set.examId, topic: "Heredity", subject: "Biology", score, total, needForSolid: need, levelBefore: "LEARNING", levelAfter: score >= need ? "SOLID" : "LEARNING", free: free(),
        more: premium ? null : { total: 83, done: 5, next: { part: PARTS[0], missed: score < total, questions: 23, year: 1994, preview: "In a cross between two heterozygous tall plants, the ratio of tall to short…" } },
      });
    }
    if (path === "/api/study/notes/heredity") {
      return ok({
        note: { slug: "heredity", title: "Heredity", subject: "Biology", topic: "Heredity", subTopic: "Terms", version: 1, askedYears: [2010], papersRead: 1, content: {
          schema: 1, readMinutes: 11, syllabus: "Heredity", papers: [2010], kinds: [{ name: "Terms", desc: "Name it", count: 1, years: 1 }],
          start: { paras: ["Genes come in pairs."], words: [{ term: "Allele", meaning: "One form of a gene" }] },
          facts: FACTS.map((title) => ({ title, text: `${title}, taught.`, refs: [{ year: 2010, q: 21, asks: "the word", stem: "x", inApp: true }] })),
          worked: { title: "Worked", intro: "See it done.", blocks: [] }, slips: [{ title: "A slip", text: "Mind it." }], check: [{ year: 2010, q: 21, asks: "the word", stem: "x", label: "The word", inApp: true }],
        } },
        progress: { lastCard: null, furthestCard: null, level: "NEW", bestCheck: null }, noteView: "scroll",
      });
    }
    if (path === "/api/study/notes/heredity/practice") {
      state.set = { examId: 9 };
      return ok({ examId: 9, subjects: ["Biology"], totalQuestions: 2, isPremiumSession: true, questions: [question(1), question(2)] }, 201);
    }
    if (path === "/api/study/9/complete") { state.completed = body; return ok({ examId: 9, status: "COMPLETED" }); }
    const card = path.match(/\/notes\/heredity\/cards\/(\d)\/open$/);
    if (card) {
      const factIndex = Number(card[1]);
      if (!premium && state.card !== null && state.card !== factIndex) return no(403, "TOPIC_FREE_CARD_USED");
      if (!premium) state.card = factIndex;
      return ok({ slug: "heredity", noteTitle: "Heredity", factIndex, factCount: 3, free: free(), fact: { title: FACTS[factIndex], text: "**Alleles** are the different forms of one gene. If both are the same, the organism is **homozygous**.", refs: [], example: { from: "2010 Q21", question: "What is a homozygote?", steps: ["Homo means the same.", "So both alleles match."] } } });
    }
    state.unknown.add(`${method} ${path}`);
    return no(404, "NOT_FOUND");
  };
  return { state, reply };
}

/* ---- Helpers ---- */

const browser = await chromium.launch();

/** Every open page, so a failure can show where it stopped. */
const running = new Map();

async function open(name, { premium, viewport, failFinish = 0 }) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, hasTouch: viewport !== LAPTOP, serviceWorkers: "block" });
  await context.addCookies([{ name: "studybond_web_access_token", value: "x", url: BASE }]);
  const page = await context.newPage();
  page.setDefaultTimeout(15_000);
  const { state, reply } = backend(premium);
  state.failFinish = failFinish;
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|_vercel/.test(m.text())) errors.push(m.text()); });
  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (!url.pathname.startsWith("/api/")) return route.continue();
    return route.fulfill(reply(request.method(), url.pathname, request.postDataJSON(), url.searchParams));
  });
  const shot = async (label) => {
    await page.waitForTimeout(900); // let the entrance motion end
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(wide <= 0, `${name} ${label}: the page is ${wide}px too wide`);
    await page.screenshot({ path: new URL(`${name}-${label}.png`, SHOTS).pathname });
  };
  const full = async (label) => {
    await page.waitForTimeout(2000);
    await page.screenshot({ path: new URL(`${name}-${label}.png`, SHOTS).pathname, fullPage: true });
  };
  running.set(name, { page, errors });
  return { page, state, errors, shot, full, done: async () => { assert.deepEqual(errors, [], `${name}: errors in the browser`); await context.close(); } };
}

const button = (page, name) => page.getByRole("button", { name });
const option = (page, letter) => page.locator("button", { has: page.locator(`span:text-is("${letter}")`) }).first();

async function answer(page, letter) {
  await option(page, letter).click();
  await button(page, "Check answer").click();
  await page.getByRole("status").waitFor();
}

/* ---- What students do ---- */

const scenarios = {
  async premium() {
    const t = await open("premium", { premium: true, viewport: PHONE, failFinish: 1 });
    const { page, state } = t;
    await page.goto(`${BASE}/dashboard/study?subject=Biology`);
    await page.getByText("Up next for you").waitFor();
    await t.shot("1-topics");
    await t.full("1-topics-full");
    await button(page, /^To revise/).click();
    assert.equal(await page.getByRole("link", { name: /Growth/ }).count(), 0);
    await page.getByRole("link", { name: "Practise" }).click();
    await page.getByText("Its parts").waitFor();
    await t.full("2-topic");
    await button(page, /Mendel's laws/).click();
    await page.getByText("10 questions on 1 part").waitFor();
    await button(page, "Clear").click();
    await button(page, "Start practising").click();
    await page.getByText("JAMB 1981 · 1 of 10").waitFor();

    // Crossing out, then choosing.
    await button(page, "Cross out").click();
    await option(page, "D").click();
    await t.shot("3-crossed");
    await button(page, "Cross out").click();
    assert.ok(await button(page, "Check answer").isDisabled());
    await answer(page, "B");
    await page.getByText("Not this one. It is A").waitFor();
    await t.full("4-wrong");
    await option(page, "A").click({ force: true });
    assert.ok(await page.getByText("Not this one. It is A").isVisible(), "a checked answer cannot change");

    // The note card behind it, closed with the keyboard.
    await button(page, /See this in the note/).click();
    await page.getByText("Homo means the same.").waitFor();
    await t.shot("5-card");
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "detached" });
    await button(page, "Next question").click();

    await button(page, "Not sure").click();
    await answer(page, "A");
    await page.getByText("You were not sure, so it comes back in a few days.").waitFor();
    // A refresh keeps the place.
    await page.reload();
    await page.getByText("JAMB 1983 · 3 of 10").waitFor();
    await page.waitForTimeout(1500);
    assert.match(page.url(), /study\/set$/, "a refresh must not leave the set");
    for (let i = 3; i <= 10; i += 1) {
      await answer(page, i === 7 ? "C" : "A");
      if (i === 5) await t.shot("6-streak");
      if (i < 10) await button(page, "Next question").click();
    }
    // The first try to hand in fails; the second works.
    await button(page, "See my score").click();
    await page.getByText("We could not save your set.").first().waitFor();
    await button(page, "See my score").click();
    await page.getByText("Up to Solid").waitFor();
    assert.equal(state.finishCalls, 2);
    assert.equal(state.answers.size, 10);
    await page.getByText("3 questions come back in a few days, including the one you got right but were not sure of.").waitFor();
    await t.full("7-end");
    await button(page, "Question 7, missed").click();
    await page.getByText("Not this one. It is A").waitFor();
    await page.getByText("Back to my score").click();
    await button(page, "10 more").click();
    await page.getByText("JAMB 1981 · 1 of 10").waitFor();
    assert.equal(state.sets, 2);
    await button(page, "Leave this set").click();
    await page.getByText("Its parts").waitFor();
    await t.done();
    return [...state.unknown];
  },

  async free() {
    const t = await open("free", { premium: false, viewport: PHONE });
    const { page, state } = t;
    await page.goto(`${BASE}/dashboard/study?subject=Biology`);
    await page.getByText("Free in Biology").waitFor();
    await t.shot("1-topics");
    await page.getByRole("link", { name: /^Learning.*Heredity|Heredity Learning/ }).first().click();
    await button(page, "See Premium").click();
    await page.getByText("₦4,321 for 6 months").waitFor();
    await t.shot("2-premium-note");
    await button(page, "Not now").click();
    await button(page, "Start practising").click();

    // Right first: the free card is kept back, and Premium opens in place.
    await answer(page, "A");
    await button(page, /Taught in the note/).click();
    await page.getByText("You got this one right").waitFor();
    await t.shot("3-keep-card");
    await page.getByRole("dialog").getByRole("button", { name: "Premium", exact: true }).click();
    await page.getByText("Read why, in the note").waitFor();
    await button(page, "Not now").click();
    assert.equal(state.card, null, "nothing was spent");
    await button(page, "Next question").click();

    await answer(page, "B");
    await button(page, /Open it with your free note card/).click();
    await page.getByText("The other 2 open with Premium.").waitFor();
    await t.shot("4-free-card");
    await button(page, "Back").click();
    assert.equal(state.card, 2);
    await button(page, "Next question").click();

    // Leaving and coming back keeps the set.
    await button(page, "Leave this set").click();
    await page.getByText("You have started it.").waitFor();
    await button(page, "Carry on").click();
    await page.getByText("3 of 5").first().waitFor();
    for (let i = 3; i <= 5; i += 1) {
      await answer(page, i === 4 ? "D" : "A");
      if (i === 3) {
        await button(page, /In the note, with Premium/).click();
        await page.getByText("Read why, in the note").waitFor();
        await page.keyboard.press("Escape");
      }
      await button(page, i < 5 ? "Next question" : "See my score").click();
    }
    await page.getByText("78 more are waiting for you").waitFor();
    await t.full("5-end");
    await button(page, "Keep going").first().click();
    await page.getByText("Keep going on Heredity").waitFor();
    await t.shot("6-premium-more");
    await button(page, "Use my free set in another subject").click();
    await page.getByText("5 questions, used").waitFor();
    await t.shot("7-topics-used");
    await page.goto(`${BASE}/dashboard/study/topic?subject=Biology&topic=Heredity`);
    await button(page, "Practise with Premium").click();
    await page.getByText("Keep practising Biology with Premium").waitFor();
    await t.done();
    return [...state.unknown];
  },

  async laptop() {
    const t = await open("laptop", { premium: true, viewport: LAPTOP });
    const { page } = t;
    await page.goto(`${BASE}/dashboard/study?subject=Biology`);
    await page.getByText("Up next for you").waitFor();
    await t.shot("1-topics");
    await page.goto(`${BASE}/dashboard/study/topic?subject=Biology&topic=Heredity`);
    await button(page, "Start practising").click();
    await answer(page, "A");
    await t.shot("2-question");
    await button(page, /Taught in the note/).click();
    await page.getByText("Homo means the same.").waitFor();
    await t.shot("3-card");
    await t.done();
  },

  async small() {
    const t = await open("small", { premium: false, viewport: SMALL });
    const { page } = t;
    await page.goto(`${BASE}/dashboard/study/topic?subject=Biology&topic=Heredity`);
    await page.getByText("Its parts").waitFor();
    await t.shot("1-topic");
    await button(page, "Start practising").click();
    for (let i = 1; i <= 5; i += 1) {
      await answer(page, "A");
      if (i === 2) await t.shot("2-question");
      await button(page, i < 5 ? "Next question" : "See my score").click();
    }
    await page.getByText("All right. Pick one card to open free").waitFor();
    await t.shot("3-end");
    await button(page, /Question 1 and 4|Questions 1 and 4/).click();
    await page.getByText("Your free note card in Biology").waitFor();
    await t.shot("4-card");
    await t.done();
  },

  /** The questions behind a note are played the same way, and end back at the note. */
  async note() {
    const t = await open("note", { premium: true, viewport: PHONE });
    const { page, state } = t;
    await page.goto(`${BASE}/dashboard/study/set`);
    await page.getByText("Up next for you").waitFor(); // no set under way: the topics
    await page.goto(`${BASE}/dashboard/study/notes/heredity`);
    await button(page, "Read it as one long page").click();
    await button(page, /^Start · 1 question/).click();
    await answer(page, "A");
    await button(page, "Next question").click();
    await answer(page, "B");
    await page.getByText("Read why below.").waitFor();
    await button(page, "See my score").click();
    await page.getByText("Back to the note").waitFor();
    await t.shot("1-end");
    assert.equal(state.completed.correctCount, 1);
    assert.equal(state.answers.size, 2);
    await page.getByText("Back to the note").click();
    await page.getByText("Genes come in pairs.").first().waitFor();
    await t.done();
    return [...state.unknown];
  },

  /** Study on the Practice page takes one subject and opens its topics. */
  async practice() {
    const t = await open("practice", { premium: true, viewport: PHONE });
    const { page } = t;
    await page.goto(`${BASE}/dashboard/practice?mode=STUDY`);
    await page.getByRole("checkbox", { name: /Chemistry/ }).click();
    await page.getByRole("checkbox", { name: /Physics/ }).click();
    assert.equal(await page.getByRole("checkbox", { checked: true }).count(), 1);
    await t.shot("1-study");
    await button(page, "Open study").first().click();
    await page.waitForURL(/study\?subject=Physics/);
    await page.getByText("Physics topics tried").waitFor();
    await t.done();
  },
};

const results = await Promise.allSettled(Object.entries(scenarios).map(async ([name, run]) => {
  const unknown = await run().catch(async (error) => {
    const { page, errors } = running.get(name);
    await page.screenshot({ path: new URL(`${name}-FAILED.png`, SHOTS).pathname }).catch(() => {});
    error.stack += `\n  on ${page.url()}\n  browser errors: ${JSON.stringify(errors)}`;
    throw error;
  });
  console.log(`ok   ${name}${unknown?.length ? `  (not stood in for: ${unknown.join(", ")})` : ""}`);
}));
await browser.close();
const failed = results.filter((r) => r.status === "rejected");
for (const { reason } of failed) console.error(`FAIL ${reason.stack ?? reason}\n`);
process.exit(failed.length > 0 ? 1 : 0);
