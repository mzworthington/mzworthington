import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const robots = readFileSync(new URL("../robots.txt", import.meta.url), "utf8");

test("robots.txt allows Google-Extended and major AI agents to read the site", () => {
  assert.match(robots, /User-agent:\s*\*\s*\nAllow:\s*\//);
  assert.match(robots, /User-agent:\s*Google-Extended[\s\S]*?Allow:\s*\//);
  assert.match(robots, /User-agent:\s*GPTBot[\s\S]*?Allow:\s*\//);
  assert.match(robots, /Sitemap:\s*https:\/\/mzworthington\.co\.uk\/sitemap\.xml/);
});
