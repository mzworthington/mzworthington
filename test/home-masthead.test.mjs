import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const home = readFileSync(new URL("../_layouts/home.html", import.meta.url), "utf8");
const editorial = readFileSync(new URL("../_sass/_editorial.scss", import.meta.url), "utf8");

test("home masthead places how-i-work under the lead beside the ledger", () => {
  const start = home.indexOf('class="home-masthead"');
  assert.ok(start >= 0, "home wraps the hero band in home-masthead");

  const afterOpen = home.indexOf(">", start) + 1;
  let depth = 1;
  let i = afterOpen;
  while (i < home.length && depth > 0) {
    const nextOpen = home.indexOf("<div", i);
    const nextClose = home.indexOf("</div>", i);
    assert.ok(nextClose >= 0, "home-masthead closes");
    if (nextOpen >= 0 && nextOpen < nextClose) {
      depth += 1;
      i = nextOpen + 4;
      continue;
    }
    depth -= 1;
    i = nextClose + 6;
  }
  const masthead = home.slice(start, i);

  assert.ok(masthead.includes('class="site-hero"'), "masthead includes the hero copy");
  assert.ok(masthead.includes("executive-ledger"), "masthead includes the executive ledger");
  assert.ok(masthead.includes('id="about"'), "masthead includes how-i-work under the lead");
  assert.ok(
    masthead.indexOf("executive-ledger") > masthead.indexOf('class="site-hero"'),
    "ledger follows hero copy in document order for mobile stacking",
  );
  assert.ok(
    masthead.indexOf('id="about"') > masthead.indexOf("executive-ledger"),
    "how-i-work follows the ledger in document order for mobile stacking",
  );
});

test("how-i-work bento stays three horizontal columns under the masthead", () => {
  assert.match(
    editorial,
    /\.bento\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/s,
    "bento defaults to three columns",
  );
  assert.match(
    editorial,
    /grid-template-areas:\s*"copy ledger"\s*"work work"/s,
    "how-i-work spans the full masthead width so the three boxes can sit in a row",
  );

  const mastheadHowIWork = editorial.match(/\.home-masthead\s+\.how-i-work\s*\{([\s\S]*?)\n  \}/);
  assert.ok(mastheadHowIWork, "masthead scopes how-i-work styles");
  assert.doesNotMatch(
    mastheadHowIWork[1],
    /grid-template-columns:\s*1fr/,
    "masthead must not collapse the bento into a vertical stack",
  );
});
