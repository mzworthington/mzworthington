import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));

function cleanBodyForDevto(body) {
  const result = spawnSync(
    "ruby",
    [
      "-e",
      'require "./.github/scripts/publish_devto.rb"; print clean_body_for_devto(STDIN.read)',
    ],
    {
      cwd: repoRoot,
      encoding: "utf8",
      input: body,
    },
  );
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

test("Dev.to body turns root-relative HTML image paths into absolute site URLs", () => {
  const cleaned = cleanBodyForDevto(`<div class="figure-pair">
<a href="/assets/2026-12-24-the-map-beside-the-code/editor-tracelens.png"><img src="/assets/2026-12-24-the-map-beside-the-code/editor-tracelens.png" alt="TraceLens trend cards for hotspot score, churn, authors and complexity"></a>
<a href="/assets/2026-12-24-the-map-beside-the-code/editor-heuristics.png"><img src="/assets/2026-12-24-the-map-beside-the-code/editor-heuristics.png" alt="TraceLens metrics for complexity, source lines, churn, authors and ownership"></a>
</div>
`);

  assert.match(
    cleaned,
    /href="https:\/\/mzworthington\.co\.uk\/assets\/2026-12-24-the-map-beside-the-code\/editor-tracelens\.png"/,
  );
  assert.match(
    cleaned,
    /src="https:\/\/mzworthington\.co\.uk\/assets\/2026-12-24-the-map-beside-the-code\/editor-tracelens\.png"/,
  );
  assert.match(
    cleaned,
    /href="https:\/\/mzworthington\.co\.uk\/assets\/2026-12-24-the-map-beside-the-code\/editor-heuristics\.png"/,
  );
  assert.match(
    cleaned,
    /src="https:\/\/mzworthington\.co\.uk\/assets\/2026-12-24-the-map-beside-the-code\/editor-heuristics\.png"/,
  );
  assert.doesNotMatch(cleaned, /(?:href|src)="\/assets\//);
});
