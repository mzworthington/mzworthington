import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function buildSite(extraArgs = []) {
  const dest = mkdtempSync(path.join(tmpdir(), "mzw-series-nav-"));
  execFileSync(
    "mise",
    ["exec", "--", "bundle", "exec", "jekyll", "build", "--destination", dest, ...extraArgs],
    { cwd: root, encoding: "utf8" },
  );
  return dest;
}

test("series nav shows article titles instead of part numbers", () => {
  const dest = buildSite(["--future"]);
  try {
    const article = readFileSync(
      path.join(dest, "blog", "leadership", "architecture-you-can-fail-a-build-on.html"),
      "utf8",
    );
    const navStart = article.indexOf('aria-label="Fitness Functions in Practice series"');
    const nav = article.slice(navStart, article.indexOf("</nav>", navStart));
    assert.match(nav, /Architecture Worth Failing a Build For/);
    assert.match(nav, /Fitness Functions: the Tools/);
    assert.match(nav, /Fitness Functions at the Seams/);
    assert.match(nav, /Rolling Out Fitness Functions/);
    assert.match(nav, /Keeping Fitness Functions Honest/);
    assert.doesNotMatch(nav, /Part 1/);
    assert.doesNotMatch(nav, /Part 2/);
  } finally {
    rmSync(dest, { recursive: true, force: true });
  }
});

test("series nav renders article titles as chips", () => {
  const dest = buildSite(["--future"]);
  try {
    const article = readFileSync(
      path.join(dest, "blog", "leadership", "architecture-you-can-fail-a-build-on.html"),
      "utf8",
    );
    const navStart = article.indexOf('aria-label="Fitness Functions in Practice series"');
    const nav = article.slice(navStart, article.indexOf("</nav>", navStart));
    assert.match(nav, /<ul[\s>]/);
    assert.match(nav, /<li[\s>]/);
    assert.doesNotMatch(nav, / · /);
  } finally {
    rmSync(dest, { recursive: true, force: true });
  }
});

test("series chips sit in the writing column with the section nav", () => {
  const layout = readFileSync(path.join(root, "_layouts", "post.html"), "utf8");
  const headerEnd = layout.indexOf("</header>");
  const series = layout.indexOf("series_nav.html");
  const toc = layout.indexOf("section_nav.html");
  assert.ok(headerEnd !== -1 && series > headerEnd);
  assert.ok(toc !== -1 && series < toc);
});

test("the current series chip scrolls into the chip row", () => {
  const script = readFileSync(path.join(root, "assets", "js", "section-nav.js"), "utf8");
  assert.match(script, /post-follow/);
  assert.match(script, /aria-current="page"/);
  assert.match(script, /chipScrollDelta/);
});

test("series nav prefixes the series title with Series", () => {
  const dest = buildSite(["--future"]);
  try {
    const article = readFileSync(
      path.join(dest, "blog", "leadership", "architecture-you-can-fail-a-build-on.html"),
      "utf8",
    );
    const navStart = article.indexOf('aria-label="Fitness Functions in Practice series"');
    const nav = article.slice(navStart, article.indexOf("</nav>", navStart));
    assert.match(nav, /Series: Fitness Functions in Practice/);
  } finally {
    rmSync(dest, { recursive: true, force: true });
  }
});

test("series chips use the same scrolling row as the section nav", () => {
  const folio = readFileSync(path.join(root, "_sass", "_folio-layout.scss"), "utf8");
  const follow = folio.slice(folio.indexOf(".post-follow {"), folio.indexOf(".post-age-notice"));
  assert.match(follow, /flex-wrap:\s*nowrap/);
  assert.match(follow, /overflow-x:\s*auto/);
  assert.match(follow, /border:\s*1px solid var\(--border-color-01\)/);
  assert.match(follow, /white-space:\s*nowrap/);
});
