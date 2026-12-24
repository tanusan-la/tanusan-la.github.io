// Small enhancements only: every page works fully without this script.
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Count-up for highlight numbers (data-count). The final value is already in the HTML.
if (!calm) document.querySelectorAll("[data-count]").forEach((el) => {
  const end = +el.dataset.count, suffix = el.dataset.suffix || "", t0 = performance.now(), d = 1200;
  const step = (t) => {
    const p = Math.min((t - t0) / d, 1);
    el.textContent = Math.round(end * (1 - (1 - p) ** 3)).toLocaleString("en-US") + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});

// The road in "My path so far" draws itself once, the first time it is seen.
const road = document.querySelector(".road");
if (road && !calm) {
  road.classList.add("wait");
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return;
    road.classList.replace("wait", "go");
    io.disconnect();
  }, { threshold: 0.3 }).observe(road);
}

// Archive filters (only on /archive/). Buttons stay hidden without JS, so all rows show.
(() => {
  const group = document.querySelector(".filters");
  if (!group) return;
  const rows = [...document.querySelectorAll(".archive-table tbody tr")];
  const count = document.querySelector(".archive-count");
  const apply = (cat) => {
    let shown = 0;
    for (const r of rows) { const on = cat === "all" || r.dataset.category === cat; r.hidden = !on; shown += on; }
    for (const b of group.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.filter === cat));
    if (count) count.textContent = `Showing ${shown} of ${rows.length}`;
  };
  // Hide filters for categories with no rows.
  for (const b of group.querySelectorAll("button[data-filter]:not([data-filter='all'])")) {
    if (!rows.some((r) => r.dataset.category === b.dataset.filter)) b.remove();
  }
  group.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) apply(b.dataset.filter); });
  group.hidden = false;
  apply("all");
})();
