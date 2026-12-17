export function showLighthouseReport(frame) {
  frame.addEventListener("load", () => {
    // Lighthouse forces `.lh-dark` when every core score is 100 (fireworks)
    // and when the OS prefers dark. The folio page is light, so drop it
    // before the frame is shown.
    frame.contentDocument?.querySelector(".lh-root")?.classList.remove("lh-dark");
    frame.hidden = false;
  });
  frame.src = "/lighthouse/report.html";
}

function boot() {
  const link = document.querySelector("[data-lighthouse-link]");
  const summaryEl = document.querySelector("[data-lighthouse-summary]");
  const metaEl = document.querySelector("[data-lighthouse-meta]");
  const timeEl = document.querySelector("[data-lighthouse-time]");
  const emptyEl = document.querySelector("[data-lighthouse-empty]");
  const frameEl = document.querySelector("[data-lighthouse-frame]");

  if (!link && !summaryEl && !frameEl) return;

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

      if (frameEl) showLighthouseReport(frameEl);
    })
    .catch(() => {});
}

if (typeof document !== "undefined") boot();
