import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { pickMedianRun } from "../bin/lighthouse-median.mjs";

const medianCli = fileURLToPath(new URL("../bin/lighthouse-median.mjs", import.meta.url));
const repoRoot = fileURLToPath(new URL("..", import.meta.url));

function writeRun(dir, name, performance, html) {
  writeFileSync(
    join(dir, `${name}.report.json`),
    JSON.stringify({
      fetchTime: "2026-12-20T16:20:27.176Z",
      categories: {
        performance: { score: performance / 100 },
        accessibility: { score: 1 },
        "best-practices": { score: 1 },
        seo: { score: 1 },
      },
      audits: {
        "total-blocking-time": { numericValue: performance === 76 ? 1100 : 0 },
      },
    }),
  );
  writeFileSync(join(dir, `${name}.report.html`), html);
}

test("published Lighthouse run is the median performance score", () => {
  const chosen = pickMedianRun([
    { id: "drop", performance: 76, totalBlockingTime: 1100 },
    { id: "peak", performance: 100, totalBlockingTime: 0 },
    { id: "mid", performance: 98, totalBlockingTime: 40 },
  ]);

  assert.equal(chosen.id, "mid");
  assert.equal(chosen.performance, 98);
});

test("equal performance scores keep the quieter main thread", () => {
  const chosen = pickMedianRun([
    { id: "noisy", performance: 100, totalBlockingTime: 80 },
    { id: "quiet", performance: 100, totalBlockingTime: 0 },
    { id: "near", performance: 99, totalBlockingTime: 20 },
  ]);

  assert.equal(chosen.id, "quiet");
});

test("CLI publishes the median Lighthouse HTML report and summary", () => {
  const dir = mkdtempSync(join(repoRoot, ".lighthouse-median-"));
  try {
    writeRun(dir, "run-1", 76, "<html>drop</html>");
    writeRun(dir, "run-2", 100, "<html>peak</html>");
    writeRun(dir, "run-3", 98, "<html>mid</html>");

    const result = spawnSync(process.execPath, [medianCli, dir], { encoding: "utf8" });

    assert.equal(result.status, 0, result.stderr);
    assert.equal(readFileSync(join(dir, "report.report.html"), "utf8"), "<html>mid</html>");
    assert.deepEqual(JSON.parse(readFileSync(join(dir, "summary.json"), "utf8")), {
      performance: 98,
      accessibility: 100,
      bestPractices: 100,
      seo: 100,
      fetchTime: "2026-12-20T16:20:27.176Z",
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("CLI refuses a Lighthouse run directory outside the repository", () => {
  const result = spawnSync(process.execPath, [medianCli, "/etc"], { encoding: "utf8" });

  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /repository/);
});


