import assert from "node:assert/strict";
import { test } from "node:test";

import { NextRequest } from "next/server";

import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { buildVerifyOtpUrl } from "@/features/auth/lib/build-verify-otp-url";
import { safeNext } from "@/features/auth/lib/safe-next";
import { WEB_REFRESH_COOKIE } from "@/lib/auth/cookies";
import { buildLlmsText } from "@/lib/seo/llms-text";
import { proxy } from "@/proxy";

const visit = (path, cookie) =>
  proxy(new NextRequest(`https://site.test${path}`, cookie ? { headers: { cookie: `${WEB_REFRESH_COOKIE}=x` } } : undefined));

test("signed out, /pay goes to login and says where to come back to", () => {
  assert.equal(visit("/pay").headers.get("location"), "https://site.test/login?next=%2Fpay");
  assert.equal(visit("/pay?from=app").headers.get("location"), "https://site.test/login?next=%2Fpay%3Ffrom%3Dapp");
});

test("signed in, /pay opens; other addresses that start the same way are left alone", () => {
  assert.equal(visit("/pay", true).headers.get("location"), null);
  assert.equal(visit("/payments").headers.get("location"), null);
});

test("login, signup and the code screen all return to /pay", () => {
  assert.equal(safeNext("/pay"), "/pay");
  assert.equal(new URL(buildVerifyOtpUrl("a@example.com", { verificationType: "SIGNUP" }, "/pay"), "https://site.test").searchParams.get("next"), "/pay");
});

test("/pay is kept out of search, the sitemap and llms.txt", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response("null", { status: 503 }));
  for (const rule of robots().rules) assert.ok(rule.disallow.includes("/pay"));
  assert.ok((await sitemap()).every(({ url }) => !new URL(url).pathname.startsWith("/pay")));
  assert.doesNotMatch(buildLlmsText({ appUrl: "https://site.test", plans: [], recentWords: [] }), /\/pay\b/);
});
