import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const projects = readFileSync(new URL("../_data/side_projects.yaml", import.meta.url), "utf8");
const partOne = readFileSync(
  new URL("../_posts/2021-01-28-i-built-a-build-monitor.markdown", import.meta.url),
  "utf8",
);

test("part 1 and part 2 link to each other from the post header", () => {
  const layout = readFileSync(new URL("../_layouts/post.html", import.meta.url), "utf8");
  const partTwo = readFileSync(
    new URL("../_posts/2026-11-07-i-built-a-build-monitor-part-2.markdown", import.meta.url),
    "utf8",
  );
  const meta = layout.indexOf('class="post-meta"');
  const follow = layout.indexOf('class="post-follow"');
  assert.ok(meta !== -1 && follow > meta);
  assert.match(layout, /page\.continued/);
  assert.match(layout, /page\.prior/);
  assert.match(partOne, /^continued:\s*\/blog\/guides\/i-built-a-build-monitor-part-2\s*$/m);
  assert.match(partTwo, /^prior:\s*\/blog\/guides\/i-built-a-build-monitor\s*$/m);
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
    new URL("../_posts/2026-11-07-i-built-a-build-monitor-part-2.markdown", import.meta.url),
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
    new URL("../_posts/2026-11-07-i-built-a-build-monitor-part-2.markdown", import.meta.url),
    "utf8",
  );
  assert.match(
    partTwo,
    /assets\/2026-11-30-i-built-a-build-monitor-part-2\/pixel-all-builds-passing\.svg/,
  );
  assert.match(partTwo, /All builds passing/);
});

test("part 2 explains CodeQL and SonarCloud with a flowchart and a sequence", () => {
  const partTwo = readFileSync(
    new URL("../_posts/2026-11-07-i-built-a-build-monitor-part-2.markdown", import.meta.url),
    "utf8",
  );
  assert.match(partTwo, /^mermaid:\s*true$/m);
  assert.match(partTwo, /```mermaid[\s\S]*?flowchart/);
  assert.match(partTwo, /```mermaid[\s\S]*?sequenceDiagram/);
  assert.match(partTwo, /12 September 2026/);
  assert.match(partTwo, /CodeQL/);
  assert.match(partTwo, /SonarCloud/);
});
