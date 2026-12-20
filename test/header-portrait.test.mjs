import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import test from "node:test";

function webpSize(buffer) {
  if (buffer.toString("ascii", 0, 4) !== "RIFF" || buffer.toString("ascii", 8, 12) !== "WEBP") {
    throw new Error("not a webp image");
  }
  const chunk = buffer.toString("ascii", 12, 16);
  if (chunk === "VP8X") {
    return {
      width: 1 + buffer.readUIntLE(24, 3),
      height: 1 + buffer.readUIntLE(27, 3),
    };
  }
  if (chunk === "VP8 ") {
    return {
      width: buffer.readUInt16LE(26) & 0x3fff,
      height: buffer.readUInt16LE(28) & 0x3fff,
    };
  }
  if (chunk === "VP8L") {
    const bits = buffer.readUInt32LE(21);
    return {
      width: (bits & 0x3fff) + 1,
      height: ((bits >> 14) & 0x3fff) + 1,
    };
  }
  throw new Error(`unsupported webp chunk ${chunk}`);
}

function portraitPath() {
  const header = readFileSync(new URL("../_includes/header.html", import.meta.url), "utf8");
  const config = readFileSync(new URL("../_config.yml", import.meta.url), "utf8");
  const src = header.match(/site-header__portrait[\s\S]*?src="([^"]+)"/)?.[1];
  assert.ok(src, "header portrait image is missing");
  if (src.includes("site.author.picture")) {
    const picture = config.match(/picture:\s*(\S+)/)?.[1];
    assert.ok(picture, "author picture is missing");
    return new URL(`..${picture}`, import.meta.url);
  }
  const asset = src.match(/'([^']+)'/)?.[1] ?? src;
  return new URL(`..${asset}`, import.meta.url);
}

test("header portrait download is sized for the 40px slot", () => {
  const path = portraitPath();
  const bytes = statSync(path).size;
  const size = webpSize(readFileSync(path));

  assert.ok(size.width <= 96, `portrait width ${size.width} is larger than the 40px slot needs`);
  assert.ok(size.height <= 96, `portrait height ${size.height} is larger than the 40px slot needs`);
  assert.ok(bytes < 4000, `portrait is ${bytes} bytes`);
});
