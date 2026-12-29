// Areas we serve: los estados aparecen en gris y se pintan de azul, de oeste a este (sin Alaska ni Hawái, a pedido)
(() => {
  const box = document.querySelector(".reach"); if (!box || !window.USMAP) return;
  const { AK, HI, ...M } = window.USMAP, area = document.querySelector(".areas"), NS = "http://www.w3.org/2000/svg";
  const put = (tag, at, up) => { const n = document.createElementNS(NS, tag); for (const k in at) n.setAttribute(k, at[k]); up.append(n); return n; };
  const svg = put("svg", { viewBox: "0 0 975 610", role: "img", "aria-label": "Map of the United States" }, box);
  for (const id in M) put("path", { d: M[id].d, class: "st", "data-s": id }, svg).style.setProperty("--n", (M[id].at[0] / 975).toFixed(3));
  const tip = put("text", { "text-anchor": "middle" }, svg);
  const point = (e) => {
    const s = e.target.closest?.(".st"); svg.querySelector(".now")?.classList.remove("now"); tip.textContent = "";
    if (!s) return;
    const { name, at, box: b } = M[s.dataset.s]; s.classList.add("now"); tip.textContent = name;
    tip.setAttribute("x", Math.min(880, Math.max(80, at[0]))); tip.setAttribute("y", Math.max(24, b[1] - 8));
  };
  ["pointerover", "pointerleave", "click"].forEach((k) => svg.addEventListener(k, point));
  new IntersectionObserver(([e]) => { if (e.isIntersecting) area.classList.add("lit"); }, { threshold: 0.5 }).observe(svg);
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) area.classList.remove("lit"); }).observe(area); // al volver, se pintan otra vez
})();
