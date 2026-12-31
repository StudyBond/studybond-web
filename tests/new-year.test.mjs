import assert from "node:assert/strict";
import { test } from "node:test";

import { greeting } from "@/features/home/format";

test("Home says Happy New Year from 1 to 3 January, then goes back to normal", () => {
  assert.equal(greeting("2026-12-31", 23, "Ade"), "Evening, Ade.");
  assert.equal(greeting("2027-01-01", 0, "Ade"), "Happy New Year, Ade.");
  assert.equal(greeting("2027-01-03", 23, "Ade"), "Happy New Year, Ade.");
  assert.equal(greeting("2027-01-04", 0, "Ade"), "Morning, Ade.");
});
