import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const ci = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");

function jobBlock(name) {
  const start = ci.indexOf(`  ${name}:`);
  assert.notEqual(start, -1, `missing job ${name}`);
  const next = ci.slice(start + 1).search(/\n  [a-z0-9-]+:/);
  return next === -1 ? ci.slice(start) : ci.slice(start, start + 1 + next);
}

test("CI rebuilds and deploys on a daily schedule so dated posts go live", () => {
  assert.match(ci, /\n  schedule:\n    - cron: '/);
  const deploy = jobBlock("deploy");
  assert.match(deploy, /github\.event_name != 'pull_request'/);
  assert.doesNotMatch(deploy, /github\.event_name != 'schedule'/);
  assert.match(deploy, /pages deploy _site/);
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
