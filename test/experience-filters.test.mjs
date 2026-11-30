import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const template = readFileSync(new URL("../_includes/experience.html", import.meta.url), "utf8");
const script = readFileSync(new URL("../assets/js/experience.js", import.meta.url), "utf8");
const jobs = readFileSync(new URL("../_data/experience.yaml", import.meta.url), "utf8");

test("experience lists every role without a scope filter", () => {
  assert.doesNotMatch(template, /data-experience-filter/);
  assert.doesNotMatch(script, /bindExperienceFilters/);
});

test("experience roles are listed without a track label", () => {
  assert.doesNotMatch(template, /data-track/);
  assert.doesNotMatch(jobs, /^ {2}track:/m);
});

test("experience projects stay on the page", () => {
  assert.match(template, /job\.projects/);
  assert.doesNotMatch(template, /<details class="print-only"/);
});
