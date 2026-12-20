import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("homepage first paint does not wait on the full stylesheet", () => {
  const head = readFileSync(new URL("../_includes/head.html", import.meta.url), "utf8");
  const critical = readFileSync(new URL("../_includes/critical.css", import.meta.url), "utf8");

  assert.match(head, /<style>[\s\S]*include critical\.css[\s\S]*<\/style>/);
  assert.match(head, /rel="preload" href="\{\{ styles_url \}\}" as="style" onload="this\.onload=null;this\.rel='stylesheet'"/);
  const withoutNoscript = head.replace(/<noscript>[\s\S]*?<\/noscript>/g, "");
  assert.doesNotMatch(withoutNoscript, /<link rel="stylesheet" href="\{\{ styles_url \}\}">/);
  assert.match(head, /<noscript><link rel="stylesheet" href="\{\{ styles_url \}\}"><\/noscript>/);
  assert.match(critical, /\.site-header/);
  assert.match(critical, /\.site-hero/);
  assert.match(critical, /--background-color:\s*#F7F5F0/);
});
