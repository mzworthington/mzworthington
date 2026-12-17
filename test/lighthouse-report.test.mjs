import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { showLighthouseReport } from "../assets/js/lighthouse-badge.js";

test("CI workflow generates Lighthouse report into _site/lighthouse/report.html", () => {
  const ci = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");
  const script = readFileSync(new URL("../bin/lighthouse.sh", import.meta.url), "utf8");
  assert.match(ci, /bash bin\/lighthouse\.sh/);
  assert.match(script, /npx -y lighthouse http:\/\/127\.0\.0\.1:4173\//);
  assert.match(script, /_site\/lighthouse\/report\.html/);
  assert.match(script, /_site\/lighthouse\/summary\.json/);
  assert.ok(ci.indexOf("Generate Lighthouse report") < ci.indexOf("Upload site"));
});

test("embedded Lighthouse report drops the dark theme before it is shown", () => {
  const classes = new Set(["lh-root", "lh-vars", "lh-dark"]);
  const listeners = {};
  const frame = {
    hidden: true,
    src: "",
    contentDocument: {
      querySelector(selector) {
        if (selector !== ".lh-root") return null;
        return {
          classList: {
            remove(name) {
              classes.delete(name);
            },
          },
        };
      },
    },
    addEventListener(type, fn) {
      listeners[type] = fn;
    },
  };

  showLighthouseReport(frame);

  assert.equal(frame.src, "/lighthouse/report.html");
  assert.equal(frame.hidden, true);
  assert.equal(classes.has("lh-dark"), true);

  listeners.load();

  assert.equal(classes.has("lh-dark"), false);
  assert.equal(frame.hidden, false);
});
