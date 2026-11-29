import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const layout = readFileSync(new URL("../_sass/_layout.scss", import.meta.url), "utf8");

test("privacy policy stays centered in the footer", () => {
  const navRule = layout.slice(layout.indexOf("nav:not("), layout.indexOf("#toc {"));
  assert.match(navRule, /nav:not\(\[id="toc"\]\):not\(\.footer-legal\)/);

  const legal = layout.slice(layout.indexOf(".footer-legal {"), layout.indexOf(".print-cv {"));
  assert.match(legal, /text-align:\s*center/);
});
