import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const projects = readFileSync(new URL("../_data/side_projects.yaml", import.meta.url), "utf8");
const template = readFileSync(new URL("../_includes/side_projects.html", import.meta.url), "utf8");

test("Ticker is a group with thameslink-ticker and sky-ticker modules", () => {
  const archlensIndex = projects.indexOf("title: ArchLens");
  const tickerIndex = projects.indexOf("title: Ticker");
  const waykitIndex = projects.indexOf("title: Waykit");
  const gpioIndex = projects.indexOf("title: GPIO build monitor");
  const reactIndex = projects.indexOf("title: React on Cloudflare");
  const thameslinkIndex = projects.indexOf("title: thameslink-ticker");
  const skyIndex = projects.indexOf("title: sky-ticker");

  assert.ok(archlensIndex !== -1, "ArchLens group exists");
  assert.ok(tickerIndex > archlensIndex, "Ticker appears after ArchLens");
  assert.ok(waykitIndex > tickerIndex, "Ticker appears before standalone projects");
  assert.ok(thameslinkIndex > tickerIndex, "thameslink-ticker is nested under Ticker");
  assert.ok(skyIndex > thameslinkIndex, "sky-ticker appears after thameslink-ticker");
  assert.ok(waykitIndex > skyIndex, "sky-ticker stays inside the Ticker group");
  assert.ok(gpioIndex > waykitIndex, "GPIO build monitor remains a standalone project");
  assert.ok(reactIndex > gpioIndex, "React on Cloudflare follows GPIO build monitor");

  const tickerGroup = projects.slice(tickerIndex, waykitIndex);
  assert.match(tickerGroup, /link: https:\/\/github\.com\/mzworthington\/ticker/);
  assert.match(tickerGroup, /logo: \/assets\/projects\/ticker\.svg/);
  assert.match(tickerGroup, /link: \/blog\/open-source\/dark-means-good/);
  assert.match(tickerGroup, /title: thameslink-ticker/);
  assert.match(tickerGroup, /title: sky-ticker/);
  assert.ok(
    existsSync(new URL("../assets/projects/ticker.svg", import.meta.url)),
    "Ticker logo exists",
  );
  assert.ok(
    existsSync(new URL("../assets/projects/thameslink-ticker.svg", import.meta.url)),
    "thameslink-ticker logo exists",
  );
  assert.ok(
    existsSync(new URL("../assets/projects/sky-ticker.svg", import.meta.url)),
    "sky-ticker logo exists",
  );

  const standaloneProjects = projects.slice(projects.indexOf("\nprojects:"));
  assert.doesNotMatch(standaloneProjects, /title: thameslink-ticker/);
  assert.doesNotMatch(standaloneProjects, /title: sky-ticker/);
  assert.doesNotMatch(standaloneProjects, /title: Ticker/);
});

test("side_projects only renders internal article links when the post is published", () => {
  assert.match(template, /published_post_urls\s*=\s*site\.posts\s*\|\s*map:\s*"url"/);
  assert.match(template, /published_post_urls contains article_link/);
  assert.match(template, /published_post_urls contains group_article_link/);
});
