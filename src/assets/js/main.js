// Small enhancements only: every page works fully without this script.
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Run once, the first time an element is on screen.
const onceSeen = (el, run, threshold = 0.3) =>
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); run(); } }, { threshold }).observe(el);

// Count-up for highlight numbers (data-count). The final value is already in the HTML.
if (!calm) $$("[data-count]").forEach((el) => onceSeen(el, () => {
  const end = +el.dataset.count, suffix = el.dataset.suffix || "", t0 = performance.now(), d = 2000;
  const step = (t) => {
    const p = Math.min(Math.max(t - t0, 0) / d, 1);
    el.textContent = Math.round(end * (1 - (1 - p) ** 3)).toLocaleString("en-US") + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}));

// The road and the closing pattern draw themselves once, the first time they are seen.
if (!calm) $$(".road, .contact").forEach((el) => {
  el.classList.add("wait");
  onceSeen(el, () => el.classList.replace("wait", "go"));
});

// Menu: mark the section in view (home page) and slide the highlight to it.
(() => {
  const menu = $(".menu");
  if (!menu) return;
  const glide = () => {
    const a = $('[aria-current]', menu);
    const on = !!a && a.offsetWidth > 0;
    menu.classList.toggle("has-current", on);
    if (!on) return;
    menu.style.setProperty("--x", a.offsetLeft + "px");
    menu.style.setProperty("--w", a.offsetWidth + "px");
    // Slide only after the first placement, so it doesn't fly in on every page load.
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add("ready")));
  };
  const spots = $$('a[href^="#"]', menu).map((a) => [a, document.getElementById(a.hash.slice(1))]).filter(([, el]) => el);
  let queued = false;
  const mark = () => {
    queued = false;
    // Links hidden at this width (Path on phones) are skipped, so the highlight never disappears.
    const seen = spots.filter(([a, el]) => a.offsetWidth && el.getBoundingClientRect().top < innerHeight * 0.4);
    const now = (seen.at(-1) || spots[0])[0];
    for (const [a] of spots) a === now ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
    glide();
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(spots.length ? mark : () => { queued = false; glide(); }); } };
  if (spots.length) addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  document.fonts?.ready.then(queue);
  queue();
})();

// Short confirmation at the bottom of the screen.
let toastTimer;
const toast = (text) => {
  const el = $(".toast");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
};
const copy = async (text, done) => {
  try { await navigator.clipboard.writeText(text); toast(done); }
  catch { toast(text); } // Copying blocked: show the text so it can still be read.
};
$$("[data-copy]").forEach((b) => { b.hidden = false; b.addEventListener("click", () => copy(b.dataset.copy, b.dataset.done)); });

// Share: the phone's own share sheet, or copy the link where there is none.
$$("[data-share]").forEach((b) => {
  b.hidden = false;
  b.addEventListener("click", async () => {
    const url = location.origin + location.pathname;
    if (!navigator.share) return copy(url, b.dataset.done);
    try { await navigator.share({ title: b.dataset.share, url }); }
    catch (e) { if (e.name !== "AbortError") copy(url, b.dataset.done); }
  });
});

// Project photos open large. <dialog> handles Escape and gives focus back to the button.
(() => {
  const viewer = $(".viewer"), tpl = $("#zoom");
  if (!viewer?.showModal || !tpl) return;
  $$(".detail-media").forEach((box) => {
    const img = $("img", box);
    if (!img) return;
    const open = () => {
      const big = $("img", viewer);
      big.src = img.currentSrc || img.src;
      // Largest size of the same photo, in the format this browser already chose.
      const set = $$("source", box).map((s) => s.srcset).concat(img.srcset).find((s) => s.includes(new URL(big.src).pathname)) || "";
      big.src = set.split(",").at(-1).trim().split(" ")[0] || big.src;
      big.alt = img.alt;
      viewer.showModal();
    };
    box.append(tpl.content.cloneNode(true));
    $(".zoom", box).addEventListener("click", open);
    img.addEventListener("click", open);
    box.classList.add("can-zoom");
  });
  viewer.addEventListener("click", (e) => { if (e.target.tagName !== "IMG") viewer.close(); });
})();

// Archive search and type filter. The choice is kept in the address, so it can be shared and survives Back.
(() => {
  const form = $(".finder");
  if (!form) return;
  const rows = $$(".archive-table tbody tr").map((el) => ({ el, type: el.dataset.category, text: el.textContent.toLowerCase() }));
  const buttons = $$("[data-filter]", form);
  const input = form.elements.q, params = new URLSearchParams(location.search);
  let type = buttons.some((b) => b.dataset.filter === params.get("type")) ? params.get("type") : "all";
  input.value = params.get("q") || "";
  const apply = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const r of rows) {
      const on = (type === "all" || r.type === type) && words.every((w) => r.text.includes(w));
      r.el.hidden = !on;
      shown += on;
    }
    for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.filter === type));
    $(".archive-count").textContent = `Showing ${shown} of ${rows.length}`;
    $(".archive-table").hidden = !shown;
    $(".empty").hidden = !!shown;
    const p = new URLSearchParams();
    if (type !== "all") p.set("type", type);
    if (words.length) p.set("q", input.value.trim());
    history.replaceState(null, "", location.pathname + (p.size ? "?" + p : ""));
  };
  for (const b of buttons) b.addEventListener("click", () => { type = b.dataset.filter; apply(); });
  input.addEventListener("input", apply);
  form.addEventListener("submit", (e) => { e.preventDefault(); input.blur(); });
  $("[data-reset]").addEventListener("click", () => { type = "all"; input.value = ""; apply(); input.focus(); });
  apply();
})();
