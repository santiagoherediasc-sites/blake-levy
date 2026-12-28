// Movimiento de las páginas de cada negocio
(() => {
  const $$ = (q, r = document) => [...r.querySelectorAll(q)], still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  $$("[data-split]").forEach((el) => {
    const words = [...el.childNodes].flatMap((n) => n.textContent.trim().split(/\s+/).filter(Boolean).map((w) => [w, n.nodeName === "EM"])); el.textContent = "";
    words.forEach(([w, it], i) => { const o = document.createElement("span"), n = document.createElement("i"); o.className = it ? "w it" : "w"; n.textContent = w; n.style.setProperty("--n", i); o.append(n); el.append(o, i < words.length - 1 ? " " : ""); });
  });
  $$(".b-high>.wrap>ul,.b-others .wrap>div").forEach((g) => [...g.children].forEach((e, i) => e.style.setProperty("--n", i % 3)));
  $$("[data-year]").forEach((e) => { e.textContent = new Date().getFullYear(); });
  const count = (el) => { const end = +el.dataset.count, t0 = performance.now(); const step = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / 1500)); el.textContent = Math.round(end * (1 - (1 - k) ** 4)).toLocaleString("en-US"); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  const seen = new IntersectionObserver((es) => es.forEach(({ isIntersecting, target }) => { if (!isIntersecting) return; seen.unobserve(target); target.classList.add("in"); $$("[data-count]", target).forEach(count); }), { rootMargin: "0px 0px -8% 0px" });
  $$("[data-split],[data-rise]").forEach((e) => still || e.matches(".sign") ? e.classList.add("in") : seen.observe(e));
  const hero = document.querySelector(".b-hero"), ask = document.querySelector(".b-ask"), high = document.querySelector(".b-high");
  const move = () => {
    document.body.classList.toggle("scrolled", scrollY > 40);
    if (still) return;
    hero.style.setProperty("--z", Math.min(1, scrollY / hero.offsetHeight).toFixed(4));
    for (const s of [ask, high]) { const r = s.getBoundingClientRect(); s.style.setProperty("--p", Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height))).toFixed(4)); }
  };
  addEventListener("scroll", move, { passive: true }); addEventListener("resize", move); move();
})();
