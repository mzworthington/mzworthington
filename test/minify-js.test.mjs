import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const minifyCli = fileURLToPath(new URL("../bin/minify-js.mjs", import.meta.url));

test("homepage scripts shrink and still parse", () => {
  const sourcePath = fileURLToPath(new URL("../assets/js/experience.js", import.meta.url));
  const source = readFileSync(sourcePath, "utf8");
  const directory = mkdtempSync(join(tmpdir(), "minify-js-"));
  const file = join(directory, "experience.js");
  copyFileSync(sourcePath, file);

  const minify = spawnSync(process.execPath, [minifyCli, file], { encoding: "utf8" });
  assert.equal(minify.status, 0, minify.stderr);

  const minified = readFileSync(file, "utf8");
  assert.ok(statSync(file).size < source.length * 0.85, `${minified.length} is not smaller than ${source.length}`);
  const checked = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  assert.equal(checked.status, 0, checked.stderr);
  assert.match(minified, /experience/);
});
