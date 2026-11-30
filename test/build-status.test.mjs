import assert from "node:assert/strict";
import test from "node:test";

import { STATUS_URL, presentStatus } from "../assets/js/build-status.js";

test("the panel lists repos from the monitor agent snapshot", () => {
  assert.equal(STATUS_URL, "https://monitor.mzworthington.co.uk/api/status?view=agent");

  const view = presentStatus(
    {
      status: "FAIL",
      last_checked_at: 1_000,
      builds: [
        {
          repo: "mzworthington/archlens",
          workflow: "CI",
          status: "FAIL",
          url: "https://example.test/should-not-be-used",
        },
      ],
      repos: [
        { repo: "mzworthington/archlens", status: "PASS", is_running: true },
        { repo: "mzworthington/waykit", status: "FAIL", is_running: false },
      ],
    },
    1_000,
  );

  assert.deepEqual(
    view.rows.map((row) => ({
      title: row.title,
      detail: row.detail,
      state: row.state,
      statusLabel: row.statusLabel,
      href: row.href,
    })),
    [
      {
        title: "ArchLens",
        detail: "archlens.dev",
        state: "PASS",
        statusLabel: "Passing",
        href: "https://github.com/mzworthington/archlens/actions",
      },
      {
        title: "Waykit",
        detail: "waykit.dev",
        state: "FAIL",
        statusLabel: "Needs attention",
        href: "https://github.com/mzworthington/waykit/actions",
      },
    ],
  );
  assert.equal(view.passing, 1);
  assert.equal(view.total, 2);
  assert.equal(view.checked, "Checked just now");
  assert.equal(view.label, "Build status: A build needs attention");
});
