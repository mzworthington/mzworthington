import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("post tags sit on their own line under the date and reading time", () => {
  const layout = readFileSync(new URL("../_layouts/post.html", import.meta.url), "utf8");
  const folio = readFileSync(new URL("../_sass/_folio-layout.scss", import.meta.url), "utf8");

  const metaStart = layout.indexOf('class="post-meta"');
  const meta = layout.slice(metaStart, layout.indexOf("</p>", metaStart));
  const readTime = meta.indexOf("read_time.html");
  const tagsWrap = meta.indexOf('class="post-meta__tags"');
  const tagsInclude = meta.indexOf("tags.html");
  const techInclude = meta.indexOf("tech_stack.html");

  assert.ok(readTime !== -1 && tagsWrap > readTime);
  assert.ok(tagsInclude > tagsWrap && techInclude > tagsInclude);

  const writing = folio.slice(folio.indexOf("body.is-writing {"));
  const tagsStart = writing.indexOf("&__tags");
  const tagsCss = writing.slice(tagsStart, writing.indexOf("article>section>p:first-of-type", tagsStart));
  assert.match(tagsCss, /flex-basis:\s*100%/);
  assert.match(tagsCss, /width:\s*100%/);
  assert.match(tagsCss, /flex-direction:\s*column/);
  assert.match(tagsCss, /content:\s*none/);
  assert.match(tagsCss, />\s*span\s*\{[^}]*width:\s*100%/);
});

test("post meta uses a different icon for the date, reading time, tags, and tech", () => {
  const post = readFileSync(new URL("../_layouts/post.html", import.meta.url), "utf8");
  const readTime = readFileSync(new URL("../_includes/read_time.html", import.meta.url), "utf8");
  const tags = readFileSync(new URL("../_includes/tags.html", import.meta.url), "utf8");
  const tech = readFileSync(new URL("../_includes/tech_stack.html", import.meta.url), "utf8");
  const folio = readFileSync(new URL("../_sass/_folio-layout.scss", import.meta.url), "utf8");

  const icon = (source, kind) => {
    const match = source.match(new RegExp(`<svg[^>]*data-meta="${kind}"[\\s\\S]*?</svg>`));
    assert.ok(match, `${kind} icon`);
    return match[0];
  };

  const icons = [
    icon(post, "date"),
    icon(readTime, "reading"),
    icon(tags, "tags"),
    icon(tech, "tech"),
  ];
  assert.equal(new Set(icons).size, icons.length);

  const writing = folio.slice(folio.indexOf("body.is-writing {"));
  const metaCss = writing.slice(writing.indexOf(".post-meta {"), writing.indexOf("article>section>p:first-of-type"));
  assert.match(metaCss, /\.post-meta__icon\s*\{[^}]*width:\s*0\.9em/);
});
