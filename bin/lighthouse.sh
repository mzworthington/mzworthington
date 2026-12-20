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

TMP_DIR="$(mktemp -d "$ROOT/.lighthouse.XXXXXX")"
node "$ROOT/bin/lighthouse-server.mjs" _site 4173 >/dev/null 2>&1 &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null || true; rm -rf "$TMP_DIR"' EXIT

for _ in $(seq 1 30); do
  if curl -fsS --noproxy '*' http://127.0.0.1:4173/ >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

for run in 1 2 3; do
  npx -y lighthouse http://127.0.0.1:4173/ \
    --output=html --output=json \
    --output-path="$TMP_DIR/run-$run" \
    --quiet \
    --chrome-flags="--headless=new --no-sandbox --disable-gpu"
  node -e '
    const fs = require("node:fs");
    const report = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
    const score = Math.round((report.categories.performance?.score ?? 0) * 100);
    const tbt = Math.round(report.audits["total-blocking-time"]?.numericValue ?? 0);
    console.log(`Lighthouse run ${process.argv[2]}: performance ${score}, TBT ${tbt} ms`);
  ' "$TMP_DIR/run-$run.report.json" "$run"
done

node "$ROOT/bin/lighthouse-median.mjs" "$TMP_DIR"

mkdir -p _site/lighthouse
cp "$TMP_DIR/report.report.html" _site/lighthouse/report.html
cp "$TMP_DIR/summary.json" _site/lighthouse/summary.json

if [[ -z "${CI:-}" ]]; then
  mkdir -p lighthouse
  cp "$TMP_DIR/report.report.html" lighthouse/report.html
  cp "$TMP_DIR/summary.json" lighthouse/summary.json
fi
