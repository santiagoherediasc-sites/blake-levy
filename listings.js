// Mapa y carrusel de negocios. Cada <article data-state="FL"> crea su punto en el mapa;
// data-at fija el punto en la ciudad. Los negocios se editan en herramientas/listings.mjs.
(() => {
  const $ = (q, r = document) => r.querySelector(q), M = window.USMAP, box = $(".map"), cards = $(".cards"), items = [...cards.querySelectorAll("article")];
  const NS = "http://www.w3.org/2000/svg", el = (tag, at = {}, up) => { const n = document.createElementNS(NS, tag); for (const k in at) n.setAttribute(k, at[k]); up?.append(n); return n; };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const svg = el("svg", { viewBox: "0 0 975 610", role: "group", "aria-label": "Map of the United States with the listed businesses" }, box);
  const cam = el("g", { class: "cam" }, svg), land = el("g", { "aria-hidden": "true" }, cam), pinsG = el("g", {}, cam), shapes = {};
  for (const id in M) { shapes[id] = el("path", { d: M[id].d }, land); shapes[id].style.setProperty("--n", (M[id].at[0] / 975).toFixed(3)); }

  // Si hay varios negocios en un estado, sus puntos se separan un poco
  const used = {}, spots = items.map((a) => { if (a.dataset.at) return a.dataset.at.split(",").map(Number); const s = a.dataset.state, n = used[s] = (used[s] ?? -1) + 1, [x, y] = M[s].at; return n ? [x + Math.cos(n * 2.4) * 13, y + Math.sin(n * 2.4) * 13] : [x, y]; });
  let live = items.map((_, i) => i); // negocios visibles según el filtro
  const pins = items.map((a, i) => {
    const s = a.dataset.state, [x, y] = spots[i], right = x < 700;
    shapes[s].classList.add("has"); shapes[s].addEventListener("click", () => { const n = live.find((k) => items[k].dataset.state === s); if (n !== undefined) go(n); });
    const g = el("g", { class: "pin-at", transform: `translate(${x} ${y})`, role: "button", tabindex: 0, "aria-label": `${$("h3", a).textContent}, ${M[s].name}` }, pinsG);
    el("circle", { r: 24, class: "hit" }, g); el("circle", { r: 7, class: "wave" }, g); el("circle", { r: 7, class: "wave two" }, g); el("circle", { r: 9, class: "halo" }, g); el("circle", { r: 3.6, class: "core" }, g);
    el("text", { x: right ? 17 : -17, y: 6, "text-anchor": right ? "start" : "end" }, g).textContent = M[s].name;
    g.addEventListener("click", () => go(i));
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(i); } });
    return g;
  });

  const dots = $(".list-nav .dots"), [prev, next] = document.querySelectorAll(".list-nav .arrow");
  const marks = items.map((a, i) => { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", `Business ${i + 1}: ${$("h3", a).textContent}`); b.append(document.createElement("i")); b.addEventListener("click", () => go(i)); dots.append(b); return b; });
  let now = -1, ready = still;
  const left = (i) => items[i].offsetLeft - items[live[0]].offsetLeft;
  function go(i) { cards.scrollTo({ left: left(i), behavior: still ? "auto" : "smooth" }); }
  const focus = (i) => {
    if (i === now) return; now = i;
    items.forEach((a, k) => a.classList.toggle("on", k === i));
    marks.forEach((b, k) => k === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
    pins.forEach((p, k) => p.classList.toggle("on", k === i));
    for (const id in shapes) shapes[id].classList.toggle("on", id === items[i].dataset.state);
    prev.disabled = i === live[0]; next.disabled = i === live.at(-1);
    aim();
  };
  // La cámara se acerca al estado activo
  const aim = () => {
    if (!ready || still) return;
    const [x, y] = spots[now], k = 1.14, X = x + (470 - x) * (x < 300 ? 0.52 : 0.3), Y = y + (320 - y) * 0.22;
    cam.style.transform = `translate(${(X - x * k).toFixed(1)}px,${(Y - y * k).toFixed(1)}px) scale(${k})`;
  };
  const read = () => { const s = cards.scrollLeft; focus(live.reduce((b, i) => Math.abs(left(i) - s) < Math.abs(left(b) - s) ? i : b)); };
  cards.addEventListener("scroll", read, { passive: true }); addEventListener("resize", read); read();
  prev.addEventListener("click", () => go(live[live.indexOf(now) - 1])); next.addEventListener("click", () => go(live[live.indexOf(now) + 1]));
  // Filtro por estado: All, Active, Under Contract. También apaga los puntos del mapa que no corresponden
  const picks = [...document.querySelectorAll(".filter button")], fits = (a, f) => f === "All" || $(".status-tag", a).textContent === f;
  picks.forEach((b) => {
    $("span", b).textContent = items.filter((a) => fits(a, b.dataset.f)).length;
    b.addEventListener("click", () => {
      live = items.flatMap((a, i) => fits(a, b.dataset.f) ? [i] : []);
      picks.forEach((x) => x.setAttribute("aria-pressed", x === b));
      items.forEach((a, i) => { const off = !live.includes(i); a.hidden = marks[i].hidden = off; pins[i].classList.toggle("off", off); });
      for (const id in shapes) shapes[id].classList.toggle("has", live.some((i) => items[i].dataset.state === id));
      cards.scrollTo({ left: 0, behavior: "instant" }); now = -1; read();
      if (!still) live.forEach((i, n) => items[i].animate([{ opacity: 0, translate: "28px 0" }, { opacity: 1, translate: "0 0" }], { duration: 550, delay: n * 70, easing: "cubic-bezier(.2,.7,.1,1)", fill: "backwards" }));
    });
  });
  if (still) box.classList.add("in");
  else new IntersectionObserver(([e], o) => { if (e.isIntersecting) { box.classList.add("in"); setTimeout(() => { ready = true; aim(); }, 1100); o.disconnect(); } }, { threshold: 0.35 }).observe(box);
  if (still) return;

  // El mapa se endereza y la luz de los bordes gira con el scroll
  const sec = $(".listings");
  const move = () => { const r = sec.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return; const p = (innerHeight - r.top) / (innerHeight + r.height); sec.style.setProperty("--p", p.toFixed(4)); sec.style.setProperty("--r", (p * 520).toFixed(1)); };
  addEventListener("scroll", move, { passive: true }); move();
})();
