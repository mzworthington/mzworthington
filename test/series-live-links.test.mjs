import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function parseFrontMatter(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---/);
  assert.ok(match, "post is missing front matter");
  const data = {};
  for (const line of match[1].split("\n")) {
    const field = line.match(/^([a-z]+):\s*(.*)$/);
    if (!field) continue;
    data[field[1]] = field[2].replace(/^["']|["']$/g, "");
  }
  return data;
}

function postUrl(frontMatter, filename) {
  const slug = filename.replace(/^\d{4}-\d{2}-\d{2}-/, "").replace(/\.(md|markdown)$/, "");
  return `/blog/${frontMatter.category}/${slug}`;
}

function loadPosts() {
  const postsDir = path.join(root, "_posts");
  return readdirSync(postsDir).map((filename) => {
    const text = readFileSync(path.join(postsDir, filename), "utf8");
    const frontMatter = parseFrontMatter(text);
    return {
      filename,
      text,
      date: new Date(frontMatter.date),
      url: postUrl(frontMatter, filename),
    };
  });
}

test("fitness functions series posts only link to pieces already live on that date", () => {
  const series = readFileSync(path.join(root, "_data/series/fitness-functions.yml"), "utf8");
  const seriesUrls = [...series.matchAll(/- (\/blog\/[^\s]+)/g)].map((match) => match[1]);
  const posts = loadPosts();
  const byUrl = new Map(posts.map((post) => [post.url, post]));

  for (const url of seriesUrls) {
    const post = byUrl.get(url);
    assert.ok(post, `series lists missing post ${url}`);
    const links = [...post.text.matchAll(/\]\((\/blog\/[^)#]+)\)/g)].map((match) =>
      match[1].replace(/\/$/, ""),
    );
    for (const link of links) {
      const target = byUrl.get(link);
      if (!target) continue;
      assert.ok(
        target.date.getTime() <= post.date.getTime(),
        `${post.filename} links to ${link}, which is dated ${target.date.toISOString()}`,
      );
    }
  }
});
