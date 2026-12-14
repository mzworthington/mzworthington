import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const posthog = readFileSync(new URL("../_includes/posthog.html", import.meta.url), "utf8");
const layout = readFileSync(new URL("../_layouts/default.html", import.meta.url), "utf8");
const config = readFileSync(new URL("../_config.yml", import.meta.url), "utf8");
const pwa = readFileSync(new URL("../_includes/pwa.html", import.meta.url), "utf8");

test("PostHog loads on interaction or late fallback, not on first paint", () => {
  assert.match(posthog, /addEventListener\("load"/);
  assert.match(posthog, /pointerdown/);
  assert.match(posthog, /setTimeout\(loadPostHog,\s*8000\)/);
  assert.match(posthog, /disable_external_dependency_loading:\s*true/);
  assert.match(posthog, /autocapture:\s*false/);
  assert.match(posthog, /capture_dead_clicks:\s*false/);
  assert.doesNotMatch(posthog, /document\.head\.appendChild\(script\);\s*\}\)\(\);\s*<\/script>/);
});

test("homepage does not load lighthouse-badge or image-modal scripts", () => {
  assert.match(layout, /page\.permalink == "\/lighthouse\/"/);
  assert.match(layout, /page\.layout == "post"/);
  assert.match(layout, /lighthouse-badge\.js/);
  assert.match(layout, /image-modal\.js/);
});

test("production CSS is compressed", () => {
  assert.match(config, /style:\s*compressed/);
});

test("print CSS is a separate non-blocking print media stylesheet", () => {
  const head = readFileSync(new URL("../_includes/head.html", import.meta.url), "utf8");
  const main = readFileSync(new URL("../assets/css/style.scss", import.meta.url), "utf8");
  const layout = readFileSync(new URL("../_sass/_layout.scss", import.meta.url), "utf8");
  const print = readFileSync(new URL("../_sass/_print.scss", import.meta.url), "utf8");
  assert.match(head, /print-sheet\.css.*media="print"/s);
  assert.doesNotMatch(main, /@use "print"/);
  assert.match(layout, /\.print-contact,/);
  assert.match(layout, /\.project-date__start\s*\{\s*display:\s*none;/);
  assert.match(print, /@media print/);
});
test("service worker registration is deferred until idle after load", () => {
  assert.match(pwa, /requestIdleCallback/);
  assert.match(pwa, /addEventListener\("load"/);
});
