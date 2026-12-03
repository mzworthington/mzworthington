import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

test("homepage meta description has no typos", () => {
  const index = readFileSync(new URL("../index.markdown", import.meta.url), "utf8");
  assert.doesNotMatch(index, /experence/i);
  assert.match(index, /two decades of experience/);
});

test("build monitor part 2 date is not earlier than events it describes", () => {
  const partTwo = readFileSync(
    new URL("../_posts/2026-12-03-i-built-a-build-monitor-part-2.markdown", import.meta.url),
    "utf8",
  );
  assert.match(partTwo, /^date:\s*2026-12-03\b/m);
});

test("internal links point to live blog routes", () => {
  const releaseBar = readFileSync(
    new URL("../_posts/2026-11-29-giving-coding-agents-a-release-bar.md", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(releaseBar, /\/blog\/guides\/why-i-built-archlens/);
  assert.match(releaseBar, /\/blog\/open-source\/making-software-architecture-a-living-picture/);

  const postLayout = readFileSync(new URL("../_layouts/post.html", import.meta.url), "utf8");
  assert.match(postLayout, /'\/blog\/'\s*\|\s*append:\s*category_name\s*\|\s*append:\s*'\/'\s*\|\s*relative_url/);
});

test("empty bootstrapping-software-delivery category is excluded from sitemap and has no coming-soon stub", () => {
  const category = readFileSync(
    new URL("../_category/bootstrapping-software-delivery.md", import.meta.url),
    "utf8",
  );
  assert.match(category, /^sitemap:\s*false\s*$/m);
  assert.doesNotMatch(category, /coming soon/i);

  const head = readFileSync(new URL("../_includes/head.html", import.meta.url), "utf8");
  assert.match(head, /page\.sitemap\s*==\s*false/);
  assert.match(head, /name="robots"\s+content="noindex"/);
});

test("older technical posts display an age notice", () => {
  const postLayout = readFileSync(new URL("../_layouts/post.html", import.meta.url), "utf8");
  assert.match(postLayout, /class="post-age-notice"/);
  assert.match(postLayout, /post_age_years\s*>=\s*4/);
});

test("every post asset link exists and uses the post slug folder", () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const postsDir = path.join(root, "_posts");
  for (const filename of readdirSync(postsDir)) {
    const slug = filename.replace(/\.(md|markdown)$/, "");
    const content = readFileSync(path.join(postsDir, filename), "utf8");
    const matches = content.match(/\/assets\/[^\s)"'>}]+/g) || [];
    for (const assetPath of matches) {
      assert.ok(
        assetPath.startsWith(`/assets/${slug}/`),
        `${filename} references ${assetPath}, expected /assets/${slug}/...`,
      );
      assert.ok(
        existsSync(path.join(root, assetPath.slice(1))),
        `Missing asset ${assetPath} referenced in ${filename}`,
      );
    }
  }
});

test("Trainer CV entry links to live training-in-pseudo-situ post", () => {
  const experience = readFileSync(new URL("../_data/experience.yaml", import.meta.url), "utf8");
  assert.doesNotMatch(experience, /\/training\/course\/training-in-pseudo-situ/);
  assert.match(experience, /link:\s*\/blog\/guides\/training-in-pseudo-situ\b/);
});

test("Get to production images are hosted locally", () => {
  const post = readFileSync(
    new URL("../_posts/2019-10-01-get-to-production.markdown", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(post, /raw\.githubusercontent\.com/);
  assert.match(post, /\/assets\/2019-10-01-get-to-production\/pipeline\.png/);
});

test("Training in pseudo situ completes the Stepping back section", () => {
  const post = readFileSync(
    new URL("../_posts/2020-09-06-training-in-pseudo-situ.markdown", import.meta.url),
    "utf8",
  );
  assert.match(post, /In practice, stepping back means removing yourself from the critical path\./);
});

test("Elasticsearch post has corrected shard default and join mapping", () => {
  const post = readFileSync(
    new URL("../_posts/2020-11-25-getting-started-with-elasticsearch.markdown", import.meta.url),
    "utf8",
  );
  assert.match(post, /1 primary shard and 1 replica shard/);
  assert.match(post, /"leadTrainer":\s*"trainer"/);
});
