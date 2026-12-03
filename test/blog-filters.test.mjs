import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

test("blog layout renders category filter buttons and loads blog-filters.js", () => {
  const layout = fs.readFileSync(path.join(root, "_layouts/blog.html"), "utf8");
  const card = fs.readFileSync(path.join(root, "_includes/post_card.html"), "utf8");
  const folio = fs.readFileSync(path.join(root, "_sass/_folio-layout.scss"), "utf8");

  assert.match(layout, /data-blog-filters/);
  assert.match(layout, /data-filter="all"/);
  assert.match(layout, /aria-pressed="true"/);
  assert.match(layout, /data-blog-grid/);
  assert.match(layout, /assets\/js\/blog-filters\.js/);
  assert.match(card, /data-category="/);
  assert.match(folio, /\.blog-filters\s*\{/);
  assert.match(folio, />li\[hidden\]\s*\{\s*display:\s*none;/);
});
