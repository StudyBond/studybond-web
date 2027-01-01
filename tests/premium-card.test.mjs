import assert from "node:assert/strict";
import { test } from "node:test";

import { addMonths, lagosKey } from "@/features/home/format";
import { PLAN, premiumCard } from "@/features/pay/lib/premium-card";

import { homeData, PLANS } from "./fake-data.mjs";

const card = (options) => premiumCard(homeData(options));

test("months are added the way the server adds them", () => {
  assert.equal(addMonths("2026-12-30", 6), "2027-06-30");
  assert.equal(addMonths("2026-08-31", 6), "2027-02-28");
  assert.equal(addMonths("2027-08-31", 6), "2028-02-29");
  assert.equal(addMonths("2028-02-29", 12), "2029-02-28");
  assert.equal(addMonths("2027-03-31", 1), "2027-04-30");
  assert.equal(addMonths("2026-12-31", 2), "2027-02-28");
  assert.equal(addMonths("2026-12-01", 1), "2027-01-01");
  assert.equal(addMonths("2026-06-15", 0), "2026-06-15");
});

test("a time late at night in UTC is already the next day in Lagos", () => {
  assert.equal(lagosKey("2026-08-30T23:30:00.000Z"), "2026-08-31");
  const soon = card({ date: "2026-08-29", plan: { ...PLANS.soon, endsAt: "2026-08-30T23:30:00.000Z" } });
  assert.deepEqual([soon.oldEnd, soon.until], ["2026-08-31", "2027-02-28"]);
});

test("a free student is offered Premium from today", () => {
  const free = card({ plan: PLANS.free });
  assert.equal(free.kind, "free");
  assert.equal(free.text, "Every subject, unlimited papers and study notes for 6 months.");
  assert.deepEqual(free.button, { label: "Get it for", priceNaira: 4000 });
  assert.deepEqual([free.oldEnd, free.until], [null, "2027-06-30"]);
  assert.match(card({ plan: { durationMonths: 1 } }).text, /for 1 month\.$/);
});

test("Premium ending soon keeps the days left", () => {
  const soon = card({ plan: PLANS.soon });
  assert.equal(soon.kind, "soon");
  assert.equal(soon.text, "Renew now and you keep the 3 days you have left.");
  assert.equal(soon.button.label, "Renew for");
  assert.deepEqual([soon.oldEnd, soon.until], ["2027-01-02", "2027-07-02"]);
  assert.equal(card({ plan: { ...PLANS.soon, daysLeft: 1 } }).text, "Renew now and you keep the 1 day you have left.");
  assert.match(card({ plan: { ...PLANS.soon, daysLeft: 0 } }).text, /^Today is your last day\./);
});

test("Premium that ended shows as ended for a week, or while Home says so", () => {
  const ended = card({ plan: PLANS.ended });
  assert.equal(ended.kind, "ended");
  assert.match(ended.text, /report card, streak, saved questions and duel record are all still here/);
  assert.equal(ended.until, "2027-06-30");
  assert.equal(card({ plan: { endedAt: "2026-12-23T12:00:00.000Z" } }).kind, "ended");
  assert.equal(card({ plan: { endedAt: "2026-12-22T12:00:00.000Z" } }).kind, "free");
  assert.equal(card({ plan: { endedAt: "2026-12-22T12:00:00.000Z" }, nextUp: "PREMIUM_ENDED" }).kind, "ended");
});

test("Premium with time left has nothing to buy", () => {
  const active = card({ plan: PLANS.active });
  assert.equal(active.kind, "active");
  assert.equal(active.button, null);
  assert.equal(active.until, "2027-04-21");
});

test("the card leads to the Plan page", () => {
  assert.equal(PLAN, "/dashboard/settings?tab=subscription");
});
