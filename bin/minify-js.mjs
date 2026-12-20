import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const esbuild = require.resolve("esbuild/bin/esbuild");

export function minifyFiles(files) {
  for (const file of files) {
    const result = spawnSync(
      esbuild,
      [file, "--minify", "--allow-overwrite", `--outfile=${file}`],
      { encoding: "utf8" },
    );
    if (result.status !== 0) {
      throw new Error(result.stderr || `esbuild failed for ${file}`);
    }
  }
}

const invokedDirectly =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  minifyFiles(process.argv.slice(2));
}
