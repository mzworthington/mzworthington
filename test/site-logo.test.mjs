import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

test("site logo is an SVG traced from the MZW raster mark", () => {
  const logoUrl = new URL("../assets/logo.svg", import.meta.url);
  assert.ok(existsSync(logoUrl), "logo.svg exists");

  const logo = readFileSync(logoUrl, "utf8");
  assert.match(logo, /viewBox="0 0 512 512"/);
  assert.match(logo, /aria-label="MZW"/);
  assert.match(logo, /fill="#F7F5F0"/);
  assert.match(logo, /fill="#161615"/);
  assert.match(logo, /fill="#1B5E43"/);
  assert.match(logo, /<path d="M440 3258/);
  assert.match(logo, /<rect x="184" y="323" width="144" height="6"/);
});

test("site config and document head use the SVG logo", () => {
  const config = readFileSync(new URL("../_config.yml", import.meta.url), "utf8");
  const head = readFileSync(new URL("../_includes/head.html", import.meta.url), "utf8");
  assert.match(config, /^logo: \/assets\/logo\.svg$/m);
  assert.match(head, /rel="icon" type="image\/svg\+xml"/);
  assert.match(head, /\/assets\/logo\.svg/);
});
