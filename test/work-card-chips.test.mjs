import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const template = readFileSync(new URL("../_includes/side_projects.html", import.meta.url), "utf8");

test("ArchLens modules share one collapsed list", () => {
  assert.match(
    template,
    /<details class="work-card__modules">\s*<summary>{{ group\.projects\.size }} modules<\/summary>/,
  );
  assert.match(template, /<h4>[\s\S]*{{ item\.title \| escape }}/);
  assert.match(template, /item\.description/);
  assert.doesNotMatch(template, /<summary>{{ item\.title/);
  assert.doesNotMatch(template, /<details open/);
  assert.doesNotMatch(template, /work-cards\.js/);
});

test("group modules render YAML links, including ArchLens docs", () => {
  const projects = readFileSync(new URL("../_data/side_projects.yaml", import.meta.url), "utf8");
  const archlensGroup = projects.slice(
    projects.indexOf("title: ArchLens"),
    projects.indexOf("title: Ticker"),
  );
  const tickerGroup = projects.slice(
    projects.indexOf("title: Ticker"),
    projects.indexOf("title: Waykit"),
  );

  assert.match(template, /item\.link/);
  assert.match(template, /href="\{\{ item_link \| escape \}\}"/);
  assert.match(archlensGroup, /link: https:\/\/archlens\.dev\/guide\/canvas/);
  assert.match(archlensGroup, /link: https:\/\/archlens\.dev\/guide\/cli/);
  assert.match(archlensGroup, /link: https:\/\/archlens\.dev\/guide\/tracelens/);
  assert.match(archlensGroup, /link: https:\/\/archlens\.dev\/guide\/chaoslens/);
  assert.match(archlensGroup, /link: https:\/\/archlens\.dev\/guide\/advicelens/);
  assert.match(archlensGroup, /link: https:\/\/archlens\.dev\/guide\/schema/);
  assert.match(tickerGroup, /link: https:\/\/thameslink-ticker\.mzworthington\.co\.uk\/api/);
  assert.match(tickerGroup, /link: https:\/\/sky-ticker\.mzworthington\.co\.uk\/api/);
});

test("Ticker uses the same group modules list as ArchLens", () => {
  const projects = readFileSync(new URL("../_data/side_projects.yaml", import.meta.url), "utf8");
  const tickerGroup = projects.slice(
    projects.indexOf("title: Ticker"),
    projects.indexOf("title: Waykit"),
  );

  assert.match(tickerGroup, /projects:/);
  assert.match(tickerGroup, /title: thameslink-ticker/);
  assert.match(tickerGroup, /title: sky-ticker/);
  assert.match(template, /for group in side_projects_data\.groups/);
});
