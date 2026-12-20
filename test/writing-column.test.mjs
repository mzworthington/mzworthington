import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import test from "node:test";

const folio = readFileSync(new URL("../_sass/_folio-layout.scss", import.meta.url), "utf8");

function writingMainRule() {
  const writing = folio.slice(folio.indexOf("body.is-writing {"));
  const marker = ">main {";
  const start = writing.indexOf(marker);
  assert.notEqual(start, -1, "writing layout declares a main rule");
  return writing.slice(start, writing.indexOf("}", start));
}

test("writing code button keeps the github mark at icon size", () => {
  const writing = folio.slice(folio.indexOf("body.is-writing {"));
  const mediaRule = writing.slice(writing.indexOf("article svg"));
  const buttonRule = writing.slice(writing.indexOf("article .button {"));

  assert.match(mediaRule, /article svg:not\(\.svg-icon\)/);
  assert.match(buttonRule, /\.svg-icon\s*\{[^}]*height:\s*1rem/);
  assert.match(buttonRule, /\.svg-icon\s*\{[^}]*width:\s*1rem/);
});

test("writing tables use folio ink and photo rows are not cropped", () => {
  const writing = folio.slice(folio.indexOf("body.is-writing {"));
  const tables = writing.slice(writing.indexOf("article table {"));

  assert.notEqual(writing.indexOf("article table {"), -1, "writing layout styles article tables");
  assert.match(tables, /color:\s*var\(--text-color\)/);
  assert.match(tables, /background-color:\s*var\(--background-color-dark\)/);

  const photos = tables.slice(tables.indexOf("article table:has(img)"));
  assert.notEqual(tables.indexOf("article table:has(img)"), -1, "photo tables stack instead of using zebra cells");
  assert.match(photos, /min-height:\s*0/);
  assert.match(photos, /object-fit:\s*contain/);
});

test("writing column padding sits inside the viewport width", () => {
  const main = writingMainRule();

  assert.match(main, /width:\s*min\(100%,\s*50rem\)/);
  assert.match(main, /padding-inline:\s*clamp\(1rem,\s*3vw,\s*2\.5rem\)/);
  assert.match(main, /box-sizing:\s*border-box/);
  assert.match(main, /min-width:\s*0/);
  assert.match(main, /max-width:\s*100%/);
});

test("posts with section chips keep the writing column width", () => {
  const writing = folio.slice(folio.indexOf("body.is-writing {"));

  assert.doesNotMatch(
    writing,
    /&:has\(>\s*main\s*>\s*article\s*>\s*nav\.section-nav\)\s*>\s*main/,
  );
});
