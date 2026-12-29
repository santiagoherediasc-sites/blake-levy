// Movimiento de las secciones: texto por palabras, frases que se encienden, recorridos fijos y cifras.
(() => {
  const $$ = (q, r = document) => [...r.querySelectorAll(q)], $ = (q) => document.querySelector(q);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, wide = matchMedia("(min-width: 901px)");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // Titulares: una máscara por palabra (los espacios quedan fuera, así el texto se lee y se copia igual)
  $$("[data-split]").forEach((el) => {
    const words = [...el.childNodes].flatMap((n) => n.textContent.trim().split(/\s+/).filter(Boolean).map((w) => [w, n.nodeName === "EM"])); el.textContent = "";
    words.forEach(([w, it], i) => {
      const o = document.createElement("span"), n = document.createElement("i");
      o.className = it ? "w it" : "w"; n.textContent = w; n.style.setProperty("--n", i); o.append(n); el.append(o, i < words.length - 1 ? " " : "");
    });
  });
  $$(".ask").forEach((g) => $$("[data-rise]", g).forEach((e, i) => e.style.setProperty("--n", i)));

  const count = (el) => {
    const end = +el.dataset.count, t0 = performance.now(), ms = 1500;
    const step = (t) => { const k = clamp((t - t0) / ms), e = 1 - (1 - k) ** 4; el.textContent = Math.round(end * e).toLocaleString("en-US"); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const seen = new IntersectionObserver((es) => es.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    seen.unobserve(target); target.classList.add("in");
    if (!still) $$("[data-count]", target).forEach(count);
  }), { rootMargin: "0px 0px -12% 0px" });
  $$("[data-split],[data-rise]").forEach((e) => still ? e.classList.add("in") : seen.observe(e));

  const links = $$('nav a[href^="#"]:not(.top-cta)').map((a) => [a, $(a.hash)]);
  ["#testimonials", "#areas"].forEach((q) => links.push([null, $(q)])); // secciones sin enlace en el menú
  links.sort((a, b) => a[1].compareDocumentPosition(b[1]) & 4 ? -1 : 1);
  const mark = () => {
    let now; links.forEach(([a, s]) => { if (s.getBoundingClientRect().top < innerHeight * 0.5) now = a; });
    if ($("#valuation").getBoundingClientRect().top < innerHeight * 0.5) now = null;
    links.forEach(([a]) => !a ? 0 : a === now ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  };
  addEventListener("scroll", mark, { passive: true }); mark();
  $$(".svc li").forEach((li, i) => li.style.setProperty("--n", i));
  // Proceso: las puertas avanzan solas cada 5 s mientras se ven; un clic abre la elegida y le da 10 s antes de seguir
  const doors = $$(".door"), row = $(".doors");
  let door = 0, turn = 0, seenDoors = false;
  const openDoor = (n) => { door = n; doors.forEach((e, i) => { e.classList.toggle("on", i === n); $$("button", e)[0].setAttribute("aria-expanded", i === n); }); };
  const wait = (ms) => {
    clearTimeout(turn); row.classList.remove("play");
    if (still || !seenDoors || document.hidden || row.querySelector(":focus-visible")) return;
    void row.offsetWidth; row.style.setProperty("--t", ms + "ms"); row.classList.add("play"); // la línea dorada marca el tiempo
    turn = setTimeout(() => { openDoor((door + 1) % doors.length); wait(5000); }, ms);
  };
  doors.forEach((d, i) => d.addEventListener("click", () => { openDoor(i); wait(10000); }));
  new IntersectionObserver(([e]) => { seenDoors = e.isIntersecting; wait(5000); }, { threshold: 0.35 }).observe(row);
  document.addEventListener("visibilitychange", () => wait(5000));
  row.addEventListener("focusin", () => wait(5000)); row.addEventListener("focusout", () => setTimeout(() => wait(5000)));
  // Testimonios: vienen de config.js y cambian con las flechas
  const T = window.SITE.testimonials || [], [qBack, qNext] = $$(".q-nav .arrow");
  const quotes = T.map((t) => {
    const f = document.createElement("figure"), q = document.createElement("blockquote"), c = document.createElement("figcaption"), n = document.createElement("b"), d = document.createElement("span");
    q.textContent = t.quote; n.textContent = t.name; d.textContent = t.detail; c.append(n, d);
    if (t.sample) { const m = document.createElement("i"); m.textContent = "Sample"; c.append(m); }
    f.append(q, c); $(".quotes").append(f); return f;
  });
  let voice = 0;
  const say1 = (n) => { voice = (n + T.length) % T.length; quotes.forEach((f, i) => { f.classList.toggle("on", i === voice); f.setAttribute("aria-hidden", i !== voice); }); marks.forEach((m, i) => i === voice ? m.setAttribute("aria-current", "true") : m.removeAttribute("aria-current")); };
  const marks = T.map((t, i) => { const m = document.createElement("button"); m.type = "button"; m.setAttribute("aria-label", `Testimonial ${i + 1}`); m.append(document.createElement("i")); m.addEventListener("click", () => pick(i)); $(".q-dots").append(m); return m; });
  // Cambian solos cada 6 s mientras se ven; se detienen con el mouse o el teclado encima, y tras un clic esperan 12 s
  const voices = $(".voices"); let nextQ, seenV = false;
  const queue = (ms = 6000) => { clearTimeout(nextQ); const go = seenV && !still && T.length > 1 && !document.hidden && !voices.matches(":hover") && !voices.querySelector(":focus-visible"); voices.classList.toggle("play", go); voices.style.setProperty("--wait", ms + "ms"); if (go) nextQ = setTimeout(() => { say1(voice + 1); queue(); }, ms); };
  const pick = (n) => { say1(n); queue(12000); };
  new IntersectionObserver(([e]) => { seenV = e.isIntersecting; queue(); }, { threshold: 0.4 }).observe($(".quotes"));
  ["pointerenter", "pointerleave", "focusin"].forEach((k) => voices.addEventListener(k, () => queue()));
  voices.addEventListener("focusout", () => setTimeout(() => queue())); document.addEventListener("visibilitychange", () => queue());
  if (T.length) say1(0); else { const p = document.createElement("p"); p.className = "first"; p.textContent = "This is where Blake’s clients will share their experience. If you are one of them, yours can be the first."; $(".quotes").append(p); }
  if (T.length < 2) $(".q-nav").hidden = true;
  qBack.addEventListener("click", () => pick(voice - 1)); qNext.addEventListener("click", () => pick(voice + 1));
  if (still) return;

  const say = $(".say"), about = $(".about"), chaps = $$(".chap"), house = $(".house"), sheets = $$(".sheet");
  const near = (el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight * 1.2 && r.bottom > -innerHeight * 0.2; };
  const soft = new Map(); // suaviza cada valor para que el movimiento tenga inercia
  const ease = (key, goal) => { const v = soft.has(key) ? soft.get(key) : goal, n = Math.abs(goal - v) < 0.0003 ? goal : v + (goal - v) * 0.14; soft.set(key, n); return n; };
  const set = (el, k, v) => { v = v.toFixed(4); if (el.style.getPropertyValue(k) !== v) el.style.setProperty(k, v); };

  // About: las tarjetas cambian con flechas, puntos, teclado o deslizando el dedo
  const dots = $$(".about .dots button"), [back, fwd] = $$(".about-nav .arrow"), last = chaps.length - 1;
  let tab = 0, spot = 0, from = null;
  const show = (i) => {
    tab = clamp(i, 0, last); back.disabled = tab === 0; fwd.disabled = tab === last;
    dots.forEach((el, k) => k === tab ? el.setAttribute("aria-current", "true") : el.removeAttribute("aria-current"));
    chaps.forEach((c, k) => c.setAttribute("aria-hidden", String(k !== tab)));
  };
  dots.forEach((el, i) => el.addEventListener("click", () => show(i)));
  chaps.forEach((c, i) => c.addEventListener("click", () => { if (i !== tab) show(i); }));
  back.addEventListener("click", () => show(tab - 1)); fwd.addEventListener("click", () => show(tab + 1));
  $(".about-nav").addEventListener("keydown", (e) => { if (e.key === "ArrowRight") show(tab + 1); else if (e.key === "ArrowLeft") show(tab - 1); });
  const pin = $(".about .pin");
  pin.addEventListener("touchstart", (e) => { from = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  pin.addEventListener("touchend", (e) => {
    if (!from || about.style.getPropertyValue("--vis") !== "visible") return;
    const t = e.changedTouches[0], dx = t.clientX - from[0], dy = t.clientY - from[1]; from = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) show(tab + (dx < 0 ? 1 : -1));
  }, { passive: true });
  show(0);
  const s3 = (t) => t * t * (3 - 2 * t);
  let spin = 0, ringV = null, clock = 0; // giro de los anillos: lento en reposo, rápido con el scroll
  const frame = (now = 0) => {
    // Torre detrás de la frase: se mueve más lento que la página
    if (near(say)) { const r = say.getBoundingClientRect(); set(say, "--py", ease("say", clamp((r.top + r.height / 2) / innerHeight - 0.5, -1, 1))); }
    sheets.forEach((s, i) => { if (near(s)) set(s, "--open", ease("sheet" + i, clamp((innerHeight - s.getBoundingClientRect().top) / (innerHeight * 0.9)))); });
    if (near(about)) {
      const at = -about.getBoundingClientRect().top / innerHeight, was = ringV ?? at, dt = Math.min(now - clock, 50), old = spot;
      ringV = was + (at - was) * (1 - Math.exp(-dt / 70)); // responde casi al instante, sin saltos de rueda
      spot = Math.abs(tab - spot) < 0.001 ? tab : spot + (tab - spot) * (1 - Math.exp(-dt / 190));
      spin += dt * 0.012 + (ringV - was) * 260 + (spot - old) * 200; set(about, "--r", spin);
      // v = pantallas recorridas desde que la escena queda fija (negativo mientras entra)
      const v = ease("about", at), d = clamp((v - 0.62) / 1.15, -1, 1);
      set(about, "--a", 1 - (1 - clamp((v + 0.75) / 1.05)) ** 3);  // se abre la ventana y sube Blake
      set(about, "--x", 0.22 * d + 0.78 * d ** 3);                 // el titular cruza, más lento en el centro
      set(about, "--s", s3(clamp((v - 1.15) / 0.75)));             // Blake deja sitio a su historia
      set(about, "--show", clamp((v - 1.6) / 0.25)); about.style.setProperty("--vis", v > 1.6 ? "visible" : "hidden");
      set(about, "--z", (spot + clamp((v + 0.75) / 2.6)) / chaps.length);
      chaps.forEach((c, i) => { const x = i - spot; set(c, "--i", x); set(c, "--o", x < 0 ? clamp(1 + x / 0.45) : 1 - 0.4 * clamp(x)); });
      set(about, "--mid", s3(clamp((spot - 0.25) / 0.6)));        // en la segunda, la de camisa blanca
      set(about, "--fam", s3(clamp((spot - last + 0.75) / 0.6))); // en la última tarjeta entra la foto con su familia
    }
    if (near(house)) set(house, "--e", ease("house", clamp((innerHeight - house.getBoundingClientRect().top) / (innerHeight * 1.3))));
    clock = now; requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
