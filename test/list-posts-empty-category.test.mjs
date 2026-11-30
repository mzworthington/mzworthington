import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("list_posts only sorts a category when site.categories has posts", () => {
  const source = readFileSync(new URL("../_includes/list_posts.html", import.meta.url), "utf8");
  const grouped = source.slice(source.indexOf("{% else %}"), source.indexOf("{%- if show_section -%}"));

  assert.match(grouped, /site\.categories\[category_name\]/);
  assert.match(
    grouped,
    /\{%\s*if\s+sorted_posts\s*%\}[\s\S]*sort:\s*"date"[\s\S]*\{%\s*endif\s*%\}/,
    "sort must be guarded so empty category pages do not Liquid-error",
  );
});
