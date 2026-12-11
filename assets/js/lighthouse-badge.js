const link = document.querySelector("[data-lighthouse-link]");
const summaryEl = document.querySelector("[data-lighthouse-summary]");
const metaEl = document.querySelector("[data-lighthouse-meta]");
const timeEl = document.querySelector("[data-lighthouse-time]");
const emptyEl = document.querySelector("[data-lighthouse-empty]");
const frameEl = document.querySelector("[data-lighthouse-frame]");

if (link || summaryEl || frameEl) {
  fetch("/lighthouse/summary.json", { headers: { Accept: "application/json" } })
    .then((res) => (res.ok ? res.json() : null))
    .then((summary) => {
      if (!summary || typeof summary.performance !== "number") {
        return;
      }

      if (link) {
        const scores = [
          summary.performance,
          summary.accessibility,
          summary.bestPractices,
          summary.seo,
        ].join(" / ");
        link.textContent = `Lighthouse report (${scores})`;
      }

      if (summaryEl) {
        for (const key of ["performance", "accessibility", "bestPractices", "seo"]) {
          const target = summaryEl.querySelector(`[data-score="${key}"]`);
          if (target && typeof summary[key] === "number") {
            target.textContent = String(summary[key]);
          }
        }
        summaryEl.hidden = false;
      }

      if (metaEl && timeEl && summary.fetchTime) {
        const parsed = new Date(summary.fetchTime);
        timeEl.textContent = Number.isNaN(parsed.getTime())
          ? summary.fetchTime
          : `Generated ${parsed.toUTCString()}`;
        metaEl.hidden = false;
      }

      if (emptyEl) {
        emptyEl.hidden = true;
      }

      if (frameEl) {
        frameEl.src = "/lighthouse/report.html";
        frameEl.hidden = false;
      }
    })
    .catch(() => {});
}
