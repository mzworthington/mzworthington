import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

import { startLighthouseServer } from "../bin/lighthouse-server.mjs";

const serverCli = fileURLToPath(new URL("../bin/lighthouse-server.mjs", import.meta.url));
const repoRoot = fileURLToPath(new URL("..", import.meta.url));

function getRaw(port, path, headers) {
  return new Promise((resolve, reject) => {
    const req = request(
      { hostname: "127.0.0.1", port, path, headers },
      (response) => {
        const chunks = [];
        response.on("data", (chunk) => chunks.push(chunk));
        response.on("end", () => {
          resolve({
            status: response.statusCode,
            headers: response.headers,
            body: Buffer.concat(chunks),
          });
        });
      },
    );
    req.on("error", reject);
    req.end();
  });
}

test("Lighthouse audit server compresses the homepage when the client accepts gzip", async () => {
  const directory = mkdtempSync(join(repoRoot, ".lighthouse-server-"));
  const html = "<!doctype html><title>Home</title><p>Engineering leadership homepage.</p>\n".repeat(40);
  writeFileSync(join(directory, "index.html"), html);

  const server = await startLighthouseServer({ directory, port: 0, host: "127.0.0.1" });
  try {
    const response = await getRaw(server.port, "/", { "Accept-Encoding": "gzip" });

    assert.equal(response.status, 200);
    assert.equal(response.headers["content-encoding"], "gzip");
    assert.equal(gunzipSync(response.body).toString("utf8"), html);
    assert.ok(response.body.length < Buffer.byteLength(html));
  } finally {
    await server.close();
    rmSync(directory, { recursive: true, force: true });
  }
});

test("Lighthouse audit server caches fingerprinted CSS for a year", async () => {
  const directory = mkdtempSync(join(repoRoot, ".lighthouse-server-"));
  const cssDir = join(directory, "assets", "css");
  mkdirSync(cssDir, { recursive: true });
  writeFileSync(join(cssDir, "style.2accba20b9.css"), "body{color:#111}");

  const server = await startLighthouseServer({ directory, port: 0, host: "127.0.0.1" });
  try {
    const response = await getRaw(server.port, "/assets/css/style.2accba20b9.css", {});

    assert.equal(response.status, 200);
    assert.equal(response.headers["cache-control"], "public, max-age=31536000, immutable");
  } finally {
    await server.close();
    rmSync(directory, { recursive: true, force: true });
  }
});

test("Lighthouse audit server CLI refuses a directory outside the repository", () => {
  const result = spawnSync(process.execPath, [serverCli, "/etc", "0"], {
    encoding: "utf8",
    timeout: 2000,
  });

  assert.equal(result.status, 1, result.stderr || result.stdout);
  assert.match(result.stderr, /repository/);
});

test("Lighthouse audit server refuses a document root outside the repository", async () => {
  let started;
  try {
    started = await startLighthouseServer({ directory: "/etc", port: 0, host: "127.0.0.1" });
  } catch (error) {
    assert.match(error instanceof Error ? error.message : String(error), /repository/);
    return;
  }
  await started.close();
  assert.fail("server started for a document root outside the repository");
});



