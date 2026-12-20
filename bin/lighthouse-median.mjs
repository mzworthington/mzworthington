import { copyFileSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { confineToRepo } from "./lighthouse-server.mjs";

export function pickMedianRun(runs) {
  if (!Array.isArray(runs) || runs.length === 0) {
    throw new Error("pickMedianRun needs at least one Lighthouse run");
  }

  const ranked = [...runs].sort((left, right) => {
    if (left.performance !== right.performance) {
      return left.performance - right.performance;
    }
    return (left.totalBlockingTime ?? 0) - (right.totalBlockingTime ?? 0);
  });

  return ranked[Math.floor((ranked.length - 1) / 2)];
}

export function summarizeReport(report) {
  const score = (key) => Math.round((report.categories[key]?.score ?? 0) * 100);
  return {
    performance: score("performance"),
    accessibility: score("accessibility"),
    bestPractices: score("best-practices"),
    seo: score("seo"),
    fetchTime: report.fetchTime,
  };
}

export function publishMedianReport(dir) {
  const runs = readdirSync(dir)
    .filter((name) => /^run-\d+\.report\.json$/.test(name))
    .map((name) => {
      const report = JSON.parse(readFileSync(join(dir, name), "utf8"));
      const summary = summarizeReport(report);
      return {
        id: name,
        html: name.replace(/\.report\.json$/, ".report.html"),
        performance: summary.performance,
        totalBlockingTime: report.audits?.["total-blocking-time"]?.numericValue ?? 0,
        summary,
      };
    });

  const chosen = pickMedianRun(runs);
  copyFileSync(join(dir, chosen.html), join(dir, "report.report.html"));
  writeFileSync(join(dir, "summary.json"), JSON.stringify(chosen.summary));
  console.log("Lighthouse scores:", chosen.summary);
  return chosen;
}

const invokedDirectly =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  const dir = process.argv[2];
  if (!dir) {
    console.error("usage: node bin/lighthouse-median.mjs <run-dir>");
    process.exit(1);
  }
  try {
    publishMedianReport(confineToRepo(dir));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
