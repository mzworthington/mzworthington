import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const projects = readFileSync(new URL("../_data/side_projects.yaml", import.meta.url), "utf8");
const partOne = readFileSync(
  new URL("../_posts/2021-01-28-i-built-a-build-monitor.markdown", import.meta.url),
  "utf8",
);

test("a series folder lists every part and the post header reads that declaration", () => {
  const layout = readFileSync(new URL("../_layouts/post.html", import.meta.url), "utf8");
  const include = readFileSync(new URL("../_includes/series_nav.html", import.meta.url), "utf8");
  const partTwo = readFileSync(
    new URL("../_posts/2026-12-03-i-built-a-build-monitor-part-2.markdown", import.meta.url),
    "utf8",
  );
  const buildMonitor = readFileSync(
    new URL("../_data/series/build-monitor.yml", import.meta.url),
    "utf8",
  );
  const fitness = readFileSync(
    new URL("../_data/series/fitness-functions.yml", import.meta.url),
    "utf8",
  );
  const meta = layout.indexOf('class="post-meta"');
  const follow = layout.indexOf("series_nav.html");
  assert.ok(meta !== -1 && follow > meta);
  assert.match(layout, /include series_nav\.html/);
  assert.doesNotMatch(layout, /page\.prior/);
  assert.doesNotMatch(layout, /page\.continued/);
  assert.match(include, /site\.data\.series/);
  assert.match(include, /class="post-follow"/);
  assert.match(include, /class="post-follow__series"/);
  assert.match(include, /\{\{ series\.title \| escape \}\}/);
  assert.match(
    readFileSync(new URL("../_sass/_folio-layout.scss", import.meta.url), "utf8"),
    /&__series \{\s*display:\s*block;/,
  );
  assert.match(fitness, /^title: Fitness Functions in Practice$/m);
  assert.match(buildMonitor, /^title: Dark Means Good$/m);
  assert.doesNotMatch(partOne, /^continued:/m);
  assert.doesNotMatch(partTwo, /^prior:/m);
  assert.match(buildMonitor, /\/blog\/guides\/i-built-a-build-monitor$/m);
  assert.match(buildMonitor, /\/blog\/guides\/i-built-a-build-monitor-part-2$/m);
  assert.match(fitness, /\/blog\/leadership\/architecture-you-can-fail-a-build-on$/m);
  assert.match(fitness, /\/blog\/leadership\/fitness-functions-at-the-seams$/m);
  assert.match(fitness, /\/blog\/leadership\/rolling-out-fitness-functions$/m);
  assert.match(fitness, /\/blog\/leadership\/keeping-fitness-functions-honest$/m);
});

test("the build monitor card and part 1 both open part 2", () => {
  const card = projects.slice(
    projects.indexOf("title: GPIO build monitor"),
    projects.indexOf("title: React on Cloudflare"),
  );
  assert.match(card, /title: I built a build monitor, part 2/);
  assert.match(card, /link: \/blog\/guides\/i-built-a-build-monitor-part-2/);
  assert.match(partOne, /\/blog\/guides\/i-built-a-build-monitor-part-2/);

  const partTwo = readFileSync(
    new URL("../_posts/2026-12-03-i-built-a-build-monitor-part-2.markdown", import.meta.url),
    "utf8",
  );
  assert.match(partTwo, /\/blog\/guides\/i-built-a-build-monitor\)/);
  assert.match(partTwo, /8 August 2026/);
  assert.match(partTwo, /10 August 2026/);
  assert.match(partTwo, /29 November 2026/);
  assert.match(partTwo, /3 September 2026/);
  assert.match(partTwo, /9 September 2026/);
});

test("part 2 shows the Android recovery notification", () => {
  const partTwo = readFileSync(
    new URL("../_posts/2026-12-03-i-built-a-build-monitor-part-2.markdown", import.meta.url),
    "utf8",
  );
  assert.match(
    partTwo,
    /assets\/2026-12-03-i-built-a-build-monitor-part-2\/pixel-all-builds-passing\.svg/,
  );
  assert.match(partTwo, /All builds passing/);
});

test("part 2 explains CodeQL and SonarCloud with a flowchart and a sequence", () => {
  const partTwo = readFileSync(
    new URL("../_posts/2026-12-03-i-built-a-build-monitor-part-2.markdown", import.meta.url),
    "utf8",
  );
  assert.match(partTwo, /^mermaid:\s*true$/m);
  assert.match(partTwo, /```mermaid[\s\S]*?flowchart/);
  assert.match(partTwo, /```mermaid[\s\S]*?sequenceDiagram/);
  assert.match(partTwo, /12 September 2026/);
  assert.match(partTwo, /CodeQL/);
  assert.match(partTwo, /SonarCloud/);
});
