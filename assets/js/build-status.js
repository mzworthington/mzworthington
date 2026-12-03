export const STATUS_URL = "https://monitor.mzworthington.co.uk/api/status?view=agent";

function checkedLabel(lastChecked, nowSeconds) {
  if (typeof lastChecked !== "number") return "Checked just now";
  var delta = Math.max(0, nowSeconds - lastChecked);
  if (delta < 45) return "Checked just now";
  var minutes = Math.round(delta / 60);
  if (minutes < 1) return "Checked just now";
  if (minutes < 60) {
    return "Checked " + minutes + (minutes === 1 ? " minute ago" : " minutes ago");
  }
  var hours = Math.round(minutes / 60);
  if (hours < 48) return "Checked " + hours + (hours === 1 ? " hour ago" : " hours ago");
  var days = Math.round(hours / 24);
  return "Checked " + days + (days === 1 ? " day ago" : " days ago");
}

function repoName(repo) {
  var slash = repo.indexOf("/");
  return slash === -1 ? repo : repo.slice(slash + 1);
}

var MONITOR_ORIGIN = "https://monitor.mzworthington.co.uk";

function monitorHref(repo) {
  if (repo.indexOf("/") === -1) return MONITOR_ORIGIN;
  return MONITOR_ORIGIN + "/#" + repo;
}

function repoHref(repo) {
  if (!repo || repo.indexOf("/") === -1 || repo.indexOf(" ") !== -1) return "";
  return "https://github.com/" + repo;
}

function siteHref(hostname) {
  if (!hostname || hostname.indexOf(".") === -1 || hostname.indexOf("/") !== -1 || hostname.indexOf(" ") !== -1) {
    return "";
  }
  return "https://" + hostname;
}

export function presentStatus(data, nowSeconds) {
  var now = typeof nowSeconds === "number" ? nowSeconds : Date.now() / 1000;
  var state = (data && data.status) || "unknown";
  var repos = (data && data.repos) || [];
  var rows = repos.map(function (repo) {
    var key = repo.repo || "unknown repo";
    var repoState = repo.status || "UNKNOWN";
    var site = typeof repo.site === "string" ? repo.site.trim() : "";
    return {
      title: repo.label || repoName(key),
      detail: site,
      state: repoState,
      statusLabel: repo.status_label || "Unknown",
      href: monitorHref(key),
      repoHref: repoHref(key),
      siteHref: siteHref(site),
    };
  });

  return {
    state: state,
    label: "Build status",
    passing: rows.filter(function (row) { return row.state === "PASS"; }).length,
    total: rows.length,
    checked: checkedLabel(data && data.last_checked_at, now),
    rows: rows,
  };
}

function el(doc, tag, className, text) {
  var node = doc.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function renderPanel(panel, view) {
  var doc = panel.ownerDocument;
  panel.replaceChildren();

  var title = el(doc, "h2", "build-status-panel__title", "Live CI");
  title.id = "build-status-panel-title";
  var badge = el(
    doc,
    "p",
    "build-status-panel__badge",
    view.total ? view.passing + " / " + view.total + " passing" : "No checks",
  );
  if (view.total && view.passing !== view.total) badge.dataset.tone = "attention";
  var head = el(doc, "div", "build-status-panel__head");
  head.append(title, badge);

  var list = el(doc, "ul", "build-status-panel__list");
  if (!view.rows.length) {
    list.append(el(doc, "li", "build-status-panel__empty", "No repositories in the latest check."));
  }
  view.rows.forEach(function (row) {
    var shell = el(doc, "div", "build-status-panel__row");
    var copy = el(doc, "div", "build-status-panel__copy");

    var name;
    if (row.repoHref) {
      name = el(doc, "a", "build-status-panel__name", row.title);
      name.href = row.repoHref;
      name.target = "_blank";
      name.rel = "noopener noreferrer";
      name.setAttribute("aria-label", row.title + " GitHub repository");
    } else {
      name = el(doc, "span", "build-status-panel__name", row.title);
    }
    copy.append(name);

    if (row.siteHref) {
      var site = el(doc, "a", "build-status-panel__detail", row.detail);
      site.href = row.siteHref;
      site.target = "_blank";
      site.rel = "noopener noreferrer";
      site.setAttribute("aria-label", row.title + " live site (" + row.detail + ")");
      copy.append(site);
    } else if (row.detail) {
      copy.append(el(doc, "span", "build-status-panel__detail", row.detail));
    }

    var rowState = el(doc, "a", "build-status-panel__state", row.statusLabel);
    rowState.href = row.href;
    rowState.target = "_blank";
    rowState.rel = "noopener noreferrer";
    rowState.dataset.state = row.state;
    rowState.setAttribute("aria-label", row.title + " CI status: " + row.statusLabel + " (open build monitor)");
    var dot = el(doc, "span", "build-status-panel__dot");
    dot.setAttribute("aria-hidden", "true");
    rowState.prepend(dot);

    shell.append(copy, rowState);
    var item = el(doc, "li");
    item.append(shell);
    list.append(item);
  });

  var refresh = el(doc, "button", "build-status-panel__refresh");
  refresh.type = "button";
  refresh.title = "Re-verify build status";
  refresh.setAttribute("aria-label", "Re-verify build status");
  refresh.innerHTML =
    '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M13.5 8a5.5 5.5 0 1 1-1.4-3.67"/>' +
    '<path d="M13.5 2.5v3h-3"/>' +
    "</svg>";
  var foot = el(doc, "div", "build-status-panel__foot");
  foot.append(el(doc, "p", "build-status-panel__checked", view.checked), refresh);
  panel.append(head, list, foot);
  return refresh;
}

export function bindBuildStatus(doc, fetchStatus) {
  var root = doc.querySelector("[data-build-status]");
  if (!root || !root.parentElement) return;

  var label = root.querySelector("[data-build-status-label]");
  var host = root.parentElement;
  var panel = doc.createElement("div");
  panel.id = "build-status-panel";
  panel.className = "build-status-panel";
  panel.hidden = true;
  panel.setAttribute("role", "region");
  panel.setAttribute("aria-labelledby", "build-status-panel-title");
  host.append(panel);
  root.setAttribute("aria-expanded", "false");
  root.setAttribute("aria-controls", panel.id);

  var current = presentStatus(null, Date.now() / 1000);
  var refreshButton = null;
  var request = 0;

  function paint() {
    if (label) label.textContent = current.label;
    root.dataset.state = current.state || "unknown";
    refreshButton = renderPanel(panel, current);
    refreshButton.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      load();
    });
  }

  function setOpen(open) {
    panel.hidden = !open;
    root.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function load() {
    var ticket = request + 1;
    request = ticket;
    if (refreshButton) {
      refreshButton.disabled = true;
      refreshButton.setAttribute("aria-busy", "true");
    }
    fetchStatus(STATUS_URL)
      .then(function (response) {
        if (!response.ok) throw new Error("status");
        return response.json();
      })
      .then(function (data) {
        if (ticket !== request) return;
        current = presentStatus(data);
        paint();
      })
      .catch(function () {
        if (ticket !== request) return;
        current = presentStatus(null);
        paint();
      });
  }

  root.addEventListener("click", function (event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    var opening = panel.hidden;
    setOpen(opening);
    if (opening) load();
  });

  doc.addEventListener("click", function (event) {
    if (panel.hidden || host.contains(event.target)) return;
    setOpen(false);
  });

  doc.addEventListener("keydown", function (event) {
    if (event.key !== "Escape" || panel.hidden) return;
    setOpen(false);
    root.focus();
  });

  paint();
}

if (typeof document !== "undefined") bindBuildStatus(document, fetch);
