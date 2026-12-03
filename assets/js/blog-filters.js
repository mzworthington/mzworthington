(function () {
  var bar = document.querySelector("[data-blog-filters]");
  var grid = document.querySelector("[data-blog-grid]");
  if (!bar || !grid) return;

  var buttons = Array.prototype.slice.call(bar.querySelectorAll("[data-filter]"));
  var cards = Array.prototype.slice.call(grid.children);

  function applyFilter(category, updateUrl) {
    var active = buttons.some(function (btn) { return btn.dataset.filter === category; })
      ? category
      : "all";

    buttons.forEach(function (btn) {
      var selected = btn.dataset.filter === active;
      btn.classList.toggle("is-active", selected);
      btn.setAttribute("aria-pressed", selected ? "true" : "false");
    });

    cards.forEach(function (card) {
      var show = active === "all" || card.dataset.category === active;
      card.hidden = !show;
    });

    if (updateUrl && window.history && typeof window.history.replaceState === "function") {
      var url = new URL(window.location.href);
      if (active === "all") {
        url.searchParams.delete("category");
      } else {
        url.searchParams.set("category", active);
      }
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  }

  bar.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-filter]");
    if (!btn || !bar.contains(btn)) return;
    applyFilter(btn.dataset.filter || "all", true);
  });

  var initial = new URLSearchParams(window.location.search).get("category");
  if (initial) {
    applyFilter(initial, false);
  }
})();
