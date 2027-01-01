import assert from "node:assert/strict";
import { test } from "node:test";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime.js";
import { PathnameContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime.js";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";

import { homeKeys } from "@/features/home/api";
import { HomePage } from "@/features/home/home-page";
import { PayPage } from "@/features/pay/components/pay-page";
import { homeShowsCredits, packsFrom } from "@/features/pay/lib/credits-offer";
import { sparkKeys } from "@/features/spark/keys";
import { ApiError } from "@/lib/api/errors";

import { homeData, PACKS, PLANS, sparkStatus } from "./fake-data.mjs";

const PROFILE = { id: 1, email: "student@example.com", fullName: "Test Student", role: "USER", isPremium: false };
const router = { push() {}, replace() {}, refresh() {}, prefetch() {}, back() {}, forward() {} };

/** The page as first drawn, with these replies already in. An Error stands for a failed call. */
async function draw(Page, path, { home, status, packs }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false, staleTime: Infinity, gcTime: Infinity } } });
  const put = async (key, value) => {
    if (value instanceof Error) await client.prefetchQuery({ queryKey: key, queryFn: () => Promise.reject(value) });
    else if (value) client.setQueryData(key, value);
  };
  await put(["dashboard", "profile"], PROFILE);
  await put(["user-profile"], PROFILE);
  await put(homeKeys.home, home);
  await put(sparkKeys.status, status);
  await put(sparkKeys.packs, packs);
  try {
    const html = renderToString(
      h(AppRouterContext.Provider, { value: router },
        h(PathnameContext.Provider, { value: path },
          h(QueryClientProvider, { client }, h(Page)))),
    ).replace(/<!-- -->/g, "");
    return { html, text: html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ") };
  } finally {
    client.clear();
  }
}
const drawHome = (replies) => draw(HomePage, "/dashboard", replies);
const drawPay = (replies) => draw(PayPage, "/pay", replies);
const count = (html, piece) => html.split(piece).length - 1;
const premiumCards = (html) => count(html, 'aria-label="Premium"');
const creditRows = (html) => count(html, 'aria-label="Spark credits"');

test("Home has one Premium card, and none while Premium is running", async () => {
  for (const [name, plan] of Object.entries(PLANS)) {
    for (const nextUp of ["WEAKEST", "RESCUE", "FIRST_PAPER", ...(name === "ended" ? ["PREMIUM_ENDED"] : [])]) {
      const { html, text } = await drawHome({ home: homeData({ plan, nextUp }) });
      assert.equal(premiumCards(html), name === "active" ? 0 : 1, `${name} ${nextUp}`);
      assert.doesNotMatch(text, /Premium ends on|Renew premium ·|Premium · ₦/);
    }
  }
});

test("each plan state has its own card on Home", async () => {
  const says = async (plan) => (await drawHome({ home: homeData({ plan }) })).text;
  assert.match(await says(PLANS.free), /Get it for ₦ ?4,000/);
  assert.match(await says({ priceNaira: 12500 }), /Get it for ₦ ?12,500/);
  assert.match(await says(PLANS.soon), /Ends on 2 January 2027\. If you renew: Open until 2 July 2027/);
  assert.match(await says(PLANS.ended), /Renew Premium .*Open until 30 June 2027/);
});

test("who sees the credits row on Home", () => {
  assert.equal(homeShowsCredits(undefined, false), false);
  assert.equal(homeShowsCredits(sparkStatus({ packsOnSale: false }), false), false);
  assert.equal(homeShowsCredits(sparkStatus({ packsOnSale: false, total: 0 }), true), false);
  assert.equal(homeShowsCredits(sparkStatus({ total: 5 }), false), true);
  assert.equal(homeShowsCredits(sparkStatus({ total: 0 }), false), true);
  assert.equal(homeShowsCredits(sparkStatus({ total: 1 }), true), false);
  assert.equal(homeShowsCredits(sparkStatus({ total: 0 }), true), true);
});

test("the row shows the smallest pack and the lowest price", () => {
  assert.deepEqual(packsFrom(PACKS), { credits: 20, priceNaira: 200 });
  assert.equal(packsFrom({ ...PACKS, onSale: false }), null);
  assert.equal(packsFrom({ ...PACKS, packs: [] }), null);
});

test("the credits row on Home", async () => {
  const free = await drawHome({ home: homeData(), status: sparkStatus(), packs: PACKS });
  assert.equal(creditRows(free.html), 1);
  assert.match(free.text, /20 credits Spark credits from ₦ ?200 Buy/);

  const premium = homeData({ plan: PLANS.active });
  const finished = await drawHome({ home: premium, status: sparkStatus({ isPremium: true, total: 0 }), packs: PACKS });
  assert.match(finished.text, /Today’s credits are finished More from ₦ ?200/);
  assert.equal(premiumCards(finished.html), 0);

  const left = await drawHome({ home: premium, status: sparkStatus({ isPremium: true, total: 4 }), packs: PACKS });
  assert.equal(creditRows(left.html), 0);
  const off = await drawHome({ home: homeData(), status: sparkStatus({ packsOnSale: false }), packs: PACKS });
  assert.equal(creditRows(off.html), 0);
});

test("a failing or slow Spark call leaves Home as it is, with no row", async () => {
  const failed = new ApiError("Something went wrong.", 500, "server");
  for (const replies of [{ status: failed }, {}, { status: sparkStatus(), packs: failed }, { status: sparkStatus() }]) {
    const { html, text } = await drawHome({ home: homeData(), ...replies });
    assert.equal(premiumCards(html), 1);
    assert.equal(creditRows(html), 0);
    assert.match(text, /Report card/);
  }
});

test("the pay page shows Premium in every state, and credits while they are on sale", async () => {
  const pay = async (plan, status) => drawPay({ home: homeData({ plan }), status, packs: PACKS });
  const free = await pay(PLANS.free, sparkStatus({ total: 1 }));
  assert.match(free.text, /Premium and Spark credits/);
  assert.match(free.text, /for JAMB UTME only/);
  assert.match(free.text, /You have 1 credit\. Buy from ₦ ?200/);

  const active = await pay(PLANS.active, sparkStatus({ isPremium: true, total: 4 }));
  assert.match(active.text, /Premium is on .*Open until 21 April 2027/);
  assert.match(active.text, /You have 4 credits/);
  assert.doesNotMatch(active.html, /tab=subscription/);

  const finished = await pay(PLANS.active, sparkStatus({ isPremium: true, total: 0 }));
  assert.match(finished.text, /Today’s credits are finished You have 0 credits\. More from ₦ ?200/);

  const off = await pay(PLANS.soon, sparkStatus({ isPremium: true, packsOnSale: false }));
  assert.equal(premiumCards(off.html), 1);
  assert.doesNotMatch(off.text, /credits/i);
});

test("the pay page offers another try when a call fails", async () => {
  const failed = new ApiError("Something went wrong.", 500, "server");
  const noPlan = await drawPay({ home: failed, status: sparkStatus(), packs: PACKS });
  assert.match(noPlan.text, /couldn’t load your plan.*Try again/);
  assert.equal(creditRows(noPlan.html), 1);
  const noCredits = await drawPay({ home: homeData(), status: failed });
  assert.equal(premiumCards(noCredits.html), 1);
  assert.match(noCredits.text, /couldn’t load your Spark credits.*Try again/);
  const signedOut = await drawPay({ home: new ApiError("Signed out", 401, "auth") });
  assert.match(signedOut.html, /href="\/login\?next=%2Fpay"/);
});
