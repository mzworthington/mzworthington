import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const projects = readFileSync(new URL("../_data/side_projects.yaml", import.meta.url), "utf8");
const template = readFileSync(new URL("../_includes/side_projects.html", import.meta.url), "utf8");

test("thameslink-ticker sits after GPIO build monitor with its logo and article", () => {
  const gpioIndex = projects.indexOf("title: GPIO build monitor");
  const tickerIndex = projects.indexOf("title: thameslink-ticker");
  const skyIndex = projects.indexOf("title: sky-ticker");
  const reactIndex = projects.indexOf("title: React on Cloudflare");

  assert.ok(gpioIndex !== -1, "GPIO build monitor exists");
  assert.ok(tickerIndex > gpioIndex, "thameslink-ticker appears after GPIO build monitor");
  assert.ok(skyIndex > tickerIndex, "sky-ticker appears after thameslink-ticker");
  assert.ok(reactIndex > skyIndex, "sky-ticker appears before React on Cloudflare");

  const tickerCard = projects.slice(tickerIndex, skyIndex);
  assert.match(tickerCard, /link: https:\/\/github\.com\/mzworthington\/ticker/);
  assert.match(tickerCard, /logo: \/assets\/projects\/thameslink-ticker\.svg/);
  assert.match(tickerCard, /link: \/blog\/open-source\/dark-means-good/);
  assert.ok(
    existsSync(new URL("../assets/projects/thameslink-ticker.svg", import.meta.url)),
    "thameslink-ticker logo exists",
  );

  const skyCard = projects.slice(skyIndex, reactIndex);
  assert.match(skyCard, /link: https:\/\/github\.com\/mzworthington\/ticker/);
  assert.match(skyCard, /logo: \/assets\/projects\/sky-ticker\.svg/);
  assert.ok(
    existsSync(new URL("../assets/projects/sky-ticker.svg", import.meta.url)),
    "sky-ticker logo exists",
  );
});

test("side_projects only renders internal article links when the post is published", () => {
  assert.match(template, /published_post_urls\s*=\s*site\.posts\s*\|\s*map:\s*"url"/);
  assert.match(template, /published_post_urls contains article_link/);
  assert.match(template, /published_post_urls contains group_article_link/);
});
