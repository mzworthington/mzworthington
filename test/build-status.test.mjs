import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const editorial = readFileSync(new URL("../_sass/_editorial.scss", import.meta.url), "utf8");

import { STATUS_URL, bindBuildStatus, presentStatus } from "../assets/js/build-status.js";

function element(doc) {
  return {
    ownerDocument: doc,
    parentElement: null,
    children: [],
    listeners: {},
    dataset: {},
    attrs: {},
    hidden: false,
    className: "",
    textContent: "",
    append(...nodes) {
      for (const node of nodes) {
        node.parentElement = this;
        this.children.push(node);
      }
    },
    prepend(node) {
      node.parentElement = this;
      this.children.unshift(node);
    },
    replaceChildren() {
      this.children = [];
    },
    setAttribute(name, value) {
      this.attrs[name] = value;
    },
    addEventListener(type, fn) {
      this.listeners[type] = this.listeners[type] || [];
      this.listeners[type].push(fn);
    },
    contains(target) {
      if (target === this) return true;
      return this.children.some((child) => child.contains(target));
    },
    focus() {},
    dispatch(type, event) {
      for (const fn of this.listeners[type] || []) fn(event);
    },
  };
}

function statusPage() {
  const doc = {
    createElement() {
      return element(doc);
    },
    addEventListener() {},
    querySelector() {
      return root;
    },
  };
  const root = element(doc);
  root.querySelector = () => element(doc);
  const host = element(doc);
  host.append(root);
  return { doc, root };
}

function plainClick() {
  return {
    preventDefault() {},
    stopPropagation() {},
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    button: 0,
  };
}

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
        {
          repo: "mzworthington/archlens",
          label: "ArchLens",
          site: "archlens.dev",
          status: "PASS",
          status_label: "Passing",
          is_running: true,
        },
        {
          repo: "mzworthington/waykit",
          label: "Waykit",
          site: "waykit.dev",
          status: "FAIL",
          status_label: "Needs attention",
          is_running: false,
        },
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
      repoHref: row.repoHref,
      siteHref: row.siteHref,
    })),
    [
      {
        title: "ArchLens",
        detail: "archlens.dev",
        state: "PASS",
        statusLabel: "Passing",
        href: "https://monitor.mzworthington.co.uk/#mzworthington/archlens",
        repoHref: "https://github.com/mzworthington/archlens",
        siteHref: "https://archlens.dev",
      },
      {
        title: "Waykit",
        detail: "waykit.dev",
        state: "FAIL",
        statusLabel: "Needs attention",
        href: "https://monitor.mzworthington.co.uk/#mzworthington/waykit",
        repoHref: "https://github.com/mzworthington/waykit",
        siteHref: "https://waykit.dev",
      },
    ],
  );
  assert.equal(view.passing, 1);
  assert.equal(view.total, 2);
  assert.equal(view.checked, "Checked just now");
  assert.equal(view.label, "Build status");
});

test("falls back cleanly when label, site, or status_label are omitted", () => {
  const view = presentStatus(
    {
      status: "PASS",
      repos: [
        { repo: "mzworthington/thameslink-ticker", status: "PASS" },
        { repo: "mzworthington/waykit", label: "Waykit", site: "waykit.dev", status: "FAIL", status_label: "Needs attention" },
      ],
    },
    1_000,
  );

  assert.deepEqual(
    view.rows.map((row) => ({
      title: row.title,
      detail: row.detail,
      statusLabel: row.statusLabel,
      siteHref: row.siteHref,
    })),
    [
      {
        title: "thameslink-ticker",
        detail: "",
        statusLabel: "Unknown",
        siteHref: "",
      },
      {
        title: "Waykit",
        detail: "waykit.dev",
        statusLabel: "Needs attention",
        siteHref: "https://waykit.dev",
      },
    ],
  );
});

test("repo rows keep a full-width layout inside the status header", () => {
  const status = editorial.slice(
    editorial.indexOf(".site-header__status {"),
    editorial.indexOf(".status-dot {"),
  );
  const row = editorial.slice(
    editorial.indexOf(".build-status-panel__row {"),
    editorial.indexOf(".build-status-panel__copy {"),
  );

  assert.match(status, /a\[data-build-status\]/);
  assert.doesNotMatch(status, /(?:^|\n)\s+a \{/);
  assert.match(row, /width:\s*100%/);
  assert.match(row, /justify-content:\s*space-between/);
});

test("the repo name opens GitHub, the hostname opens the site, and the status pill opens the monitor", async () => {
  const fetchStatus = () =>
    Promise.resolve({
      ok: true,
      json: async () => ({
        status: "PASS",
        last_checked_at: 1,
        repos: [
          {
            repo: "mzworthington/archlens",
            label: "ArchLens",
            site: "archlens.dev",
            status: "PASS",
            status_label: "Passing",
          },
        ],
      }),
    });
  const { root } = statusPage();
  bindBuildStatus(root.ownerDocument, fetchStatus);
  root.dispatch("click", plainClick());
  for (let i = 0; i < 8; i += 1) await Promise.resolve();

  const panel = root.parentElement.children.find((node) => node.id === "build-status-panel");
  const links = [];
  (function walk(node) {
    if (node.href) links.push({ className: node.className, href: node.href });
    for (const child of node.children) walk(child);
  })(panel);

  assert.deepEqual(links, [
    {
      className: "build-status-panel__name",
      href: "https://github.com/mzworthington/archlens",
    },
    {
      className: "build-status-panel__detail",
      href: "https://archlens.dev",
    },
    {
      className: "build-status-panel__state",
      href: "https://monitor.mzworthington.co.uk/#mzworthington/archlens",
    },
  ]);
});

test("omits the detail element when site is not set", async () => {
  const fetchStatus = () =>
    Promise.resolve({
      ok: true,
      json: async () => ({
        status: "PASS",
        last_checked_at: 1,
        repos: [
          {
            repo: "mzworthington/edge-dns",
            label: "Edge DNS",
            status: "PASS",
            status_label: "Passing",
          },
        ],
      }),
    });
  const { root } = statusPage();
  bindBuildStatus(root.ownerDocument, fetchStatus);
  root.dispatch("click", plainClick());
  for (let i = 0; i < 8; i += 1) await Promise.resolve();

  const panel = root.parentElement.children.find((node) => node.id === "build-status-panel");
  const details = [];
  (function walk(node) {
    if (node.className && node.className.includes("build-status-panel__detail")) {
      details.push(node.textContent);
    }
    for (const child of node.children) walk(child);
  })(panel);

  assert.deepEqual(details, []);
});

test("the monitor is requested when the panel opens", async () => {
  let calls = 0;
  const fetchStatus = () => {
    calls += 1;
    return Promise.resolve({
      ok: true,
      json: async () => ({ status: "PASS", repos: [], last_checked_at: 1 }),
    });
  };
  const { doc, root } = statusPage();

  bindBuildStatus(doc, fetchStatus);
  assert.equal(calls, 0);

  root.dispatch("click", plainClick());
  assert.equal(calls, 1);

  root.dispatch("click", plainClick());
  assert.equal(calls, 1);

  root.dispatch("click", plainClick());
  assert.equal(calls, 2);
});
