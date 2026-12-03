import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("post grid cards pin taxonomies and date to the card floor", () => {
  const card = readFileSync(new URL("../_includes/post_card.html", import.meta.url), "utf8");
  const folio = readFileSync(new URL("../_sass/_folio-layout.scss", import.meta.url), "utf8");

  const metaStart = card.indexOf('class="post-grid__meta"');
  assert.ok(metaStart !== -1);
  const meta = card.slice(metaStart, card.indexOf("</div>", card.indexOf("post-grid__taxonomies")) + 6);
  assert.match(meta, /post-grid__taxonomies/);
  assert.match(card.slice(metaStart), /class="post-grid__byline"/);

  const grid = folio.slice(folio.indexOf(".post-grid {"), folio.indexOf("// Experience:"));
  const li = grid.slice(grid.indexOf(">li {"), grid.indexOf(">li > a {"));
  const anchor = grid.slice(grid.indexOf(">li > a {"), grid.indexOf(".post-grid__category"));
  const metaCss = grid.slice(grid.indexOf(".post-grid__meta {"), grid.indexOf(".post-grid__taxonomies"));

  assert.match(li, /flex-direction:\s*column/);
  assert.match(li, /height:\s*100%/);
  assert.match(anchor, /flex:\s*1/);
  assert.match(anchor, /min-height:\s*100%/);
  assert.match(metaCss, /margin-top:\s*auto/);
});
