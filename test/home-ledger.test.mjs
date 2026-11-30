import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const home = readFileSync(new URL("../_layouts/home.html", import.meta.url), "utf8");

test("the hero ledger states scale, acceleration, tenure, and the current mandate", () => {
  const ledger = home.slice(home.indexOf('class="executive-ledger"'), home.indexOf("</aside>"));
  assert.ok(ledger.includes("executive-ledger"), "hero includes an executive ledger");
  assert.match(ledger, /110\+/);
  assert.match(ledger, /3×/);
  assert.match(ledger, /20\+ yrs/);
  assert.match(ledger, /Current Mandate/);
});
