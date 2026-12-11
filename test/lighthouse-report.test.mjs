import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("CI workflow generates Lighthouse report into _site/lighthouse/report.html", () => {
  const ci = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");
  const script = readFileSync(new URL("../bin/lighthouse.sh", import.meta.url), "utf8");
  assert.match(ci, /bash bin\/lighthouse\.sh/);
  assert.match(script, /npx -y lighthouse http:\/\/127\.0\.0\.1:4173\//);
  assert.match(script, /_site\/lighthouse\/report\.html/);
  assert.match(script, /_site\/lighthouse\/summary\.json/);
  assert.ok(ci.indexOf("Generate Lighthouse report") < ci.indexOf("Upload site"));
});
