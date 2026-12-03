import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const projects = readFileSync(new URL("../_data/side_projects.yaml", import.meta.url), "utf8");
const template = readFileSync(new URL("../_includes/side_projects.html", import.meta.url), "utf8");
const editorial = readFileSync(new URL("../_sass/_editorial.scss", import.meta.url), "utf8");

test("the build monitor card links part 1 and part 2", () => {
  const card = projects.slice(
    projects.indexOf("title: GPIO build monitor"),
    projects.indexOf("title: React on Cloudflare"),
  );

  assert.match(card, /title: I built a build monitor$/m);
  assert.match(card, /link: \/blog\/guides\/i-built-a-build-monitor$/m);
  assert.match(card, /title: I built a build monitor, part 2/);
  assert.match(card, /link: \/blog\/guides\/i-built-a-build-monitor-part-2/);
  assert.match(template, /for article in project\.articles/);
});

test("article links sit on one line under the project url", () => {
  const start = template.lastIndexOf('class="work-card__articles"');
  const articles = template.slice(start, template.indexOf("endfor", start));
  assert.ok(articles.includes("for article in project.articles"), "the article list is one row");
  assert.match(editorial, /\.work-card__articles\s*\{[^}]*flex-direction:\s*row/s);
});
