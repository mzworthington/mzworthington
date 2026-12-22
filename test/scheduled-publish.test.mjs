import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const ci = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");

function jobBlock(name) {
  const start = ci.indexOf(`  ${name}:`);
  assert.notEqual(start, -1, `missing job ${name}`);
  const next = ci.slice(start + 1).search(/\n  [a-z0-9-]+:/);
  return next === -1 ? ci.slice(start) : ci.slice(start, start + 1 + next);
}

test("CI rebuilds and deploys at 05:15 Europe/London so dated posts go live", () => {
  assert.match(
    ci,
    /\n  schedule:\n    - cron: '15 5 \* \* \*'\n      timezone: "Europe\/London"/,
  );
  const deploy = jobBlock("deploy");
  assert.match(deploy, /github\.event_name != 'pull_request'/);
  assert.doesNotMatch(deploy, /github\.event_name != 'schedule'/);
  assert.match(deploy, /pages deploy _site/);
});

function londonClock(date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

test("future articles publish at 05:00 Europe/London", () => {
  const postsDir = join(repoRoot, "_posts");
  const now = Date.now();
  const futurePosts = [];

  for (const name of readdirSync(postsDir)) {
    if (!name.endsWith(".md") && !name.endsWith(".markdown")) continue;
    const text = readFileSync(join(postsDir, name), "utf8");
    const dateLine = text.match(/^date:\s*(.+)$/m);
    assert.ok(dateLine, `${name} is missing a date`);
    const publishedAt = new Date(dateLine[1].trim());
    if (Number.isNaN(publishedAt.getTime()) || publishedAt.getTime() <= now) continue;
    futurePosts.push({ name, publishedAt, raw: dateLine[1].trim() });
  }

  assert.ok(futurePosts.length > 0, "expected at least one future-dated article");
  for (const post of futurePosts) {
    assert.equal(
      londonClock(post.publishedAt),
      "05:00",
      `${post.name} should publish at 05:00 Europe/London, got ${post.raw}`,
    );
  }
});

test("a scheduled rebuild does not republish Dev.to from the previous commit", () => {
  const publish = jobBlock("publish-devto");
  assert.match(publish, /github\.event_name != 'schedule'/);
});

test("deploy job puts pnpm on PATH before Wrangler installs", () => {
  const deploy = jobBlock("deploy");
  const wrangler = deploy.indexOf("cloudflare/wrangler-action");
  assert.notEqual(wrangler, -1, "deploy job is missing wrangler-action");
  const beforeWrangler = deploy.slice(0, wrangler);
  assert.match(beforeWrangler, /actions\/setup-node@v7/);
  assert.match(beforeWrangler, /corepack prepare pnpm@11\.20\.0 --activate/);
});

test("Wrangler Action can install Wrangler with this repo's pnpm policy", () => {
  const dir = mkdtempSync(join(tmpdir(), "mzw-wrangler-"));
  try {
    for (const name of ["package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml"]) {
      copyFileSync(join(repoRoot, name), join(dir, name));
    }
    const added = spawnSync("pnpm", ["add", "wrangler@4"], {
      cwd: dir,
      encoding: "utf8",
    });
    assert.equal(
      added.status,
      0,
      `pnpm add wrangler@4 failed:\n${added.stdout}\n${added.stderr}`,
    );
    const version = spawnSync("pnpm", ["exec", "wrangler", "--version"], {
      cwd: dir,
      encoding: "utf8",
    });
    assert.equal(
      version.status,
      0,
      `wrangler --version failed:\n${version.stdout}\n${version.stderr}`,
    );
    assert.match(version.stdout, /\d+\.\d+\.\d+/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
