import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { gunzipSync } from "node:zlib";

import { startLighthouseServer } from "../bin/lighthouse-server.mjs";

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
  const directory = mkdtempSync(join(tmpdir(), "lighthouse-server-"));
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
  }
});

test("Lighthouse audit server caches fingerprinted CSS for a year", async () => {
  const directory = mkdtempSync(join(tmpdir(), "lighthouse-server-"));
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
  }
});


