import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("post layout renders page.image in a split masthead header with modal trigger", () => {
  const layout = readFileSync(new URL("../_layouts/post.html", import.meta.url), "utf8");
  const splitStart = layout.indexOf("post-header--split");
  const introStart = layout.indexOf('class="post-header__intro"');
  const heroStart = layout.indexOf('class="post-hero"');
  const bodyStart = layout.indexOf('itemprop="articleBody"');

  assert.ok(splitStart !== -1 && introStart > splitStart, "split header wraps intro");
  assert.ok(heroStart > introStart && heroStart < bodyStart, "post-hero sits beside intro before body");
  assert.match(layout, /class="post-hero__trigger"/);
  assert.match(layout, /page\.image \| relative_url/);
});

test("default layout wires site-wide image lightbox modal", () => {
  const defaultLayout = readFileSync(new URL("../_layouts/default.html", import.meta.url), "utf8");
  const script = readFileSync(new URL("../assets/js/image-modal.js", import.meta.url), "utf8");

  assert.match(defaultLayout, /class="image-modal"/);
  assert.match(defaultLayout, /image-modal\.js/);
  assert.match(script, /main img/);
  assert.match(script, /showModal/);
});

test("blog post cards render a top-right thumbnail beside the title when post.image is set", () => {
  const card = readFileSync(new URL("../_includes/post_card.html", import.meta.url), "utf8");
  assert.match(card, /class="post-grid__head"/);
  assert.match(card, /class="post-grid__media"/);
  assert.match(card, /class="post-grid__img"/);
  assert.match(card, /post\.image \| relative_url/);
});
