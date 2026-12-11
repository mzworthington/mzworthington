#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if [[ "${1:-}" == "--build" || ! -f _site/index.html ]]; then
  if command -v mise >/dev/null 2>&1; then
    mise exec -- bundle exec jekyll build
  else
    bundle exec jekyll build
  fi
fi

TMP_DIR="$(mktemp -d)"
python3 -m http.server 4173 --directory _site --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null || true; rm -rf "$TMP_DIR"' EXIT

for _ in $(seq 1 30); do
  if curl -fsS --noproxy '*' http://127.0.0.1:4173/ >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

npx -y lighthouse http://127.0.0.1:4173/ \
  --output=html --output=json \
  --output-path="$TMP_DIR/report" \
  --quiet \
  --chrome-flags="--headless=new --no-sandbox --disable-gpu"

node -e '
  const fs = require("node:fs");
  const tmpDir = process.argv[1];
  const r = JSON.parse(fs.readFileSync(`${tmpDir}/report.report.json`, "utf8"));
  const score = (k) => Math.round((r.categories[k]?.score ?? 0) * 100);
  const summary = {
    performance: score("performance"),
    accessibility: score("accessibility"),
    bestPractices: score("best-practices"),
    seo: score("seo"),
    fetchTime: r.fetchTime,
  };
  fs.writeFileSync(`${tmpDir}/summary.json`, JSON.stringify(summary));
  console.log("Lighthouse scores:", summary);
' "$TMP_DIR"

mkdir -p _site/lighthouse
cp "$TMP_DIR/report.report.html" _site/lighthouse/report.html
cp "$TMP_DIR/summary.json" _site/lighthouse/summary.json

if [[ -z "${CI:-}" ]]; then
  mkdir -p lighthouse
  cp "$TMP_DIR/report.report.html" lighthouse/report.html
  cp "$TMP_DIR/summary.json" lighthouse/summary.json
fi
