import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const template = readFileSync(new URL("../_includes/side_projects.html", import.meta.url), "utf8");

test("ArchLens modules share one collapsed list", () => {
  assert.match(
    template,
    /<details class="work-card__modules">\s*<summary>{{ group\.projects\.size }} modules<\/summary>/,
  );
  assert.match(template, /<h4>{{ item\.title/);
  assert.match(template, /item\.description/);
  assert.doesNotMatch(template, /<summary>{{ item\.title/);
  assert.doesNotMatch(template, /<details open/);
  assert.doesNotMatch(template, /work-cards\.js/);
});
