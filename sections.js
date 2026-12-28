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
  // La foto se observa desde su contenedor: recortada por completo no cuenta como visible
  const end = new IntersectionObserver(([e]) => { if (e.isIntersecting) { e.target.classList.add("in"); end.disconnect(); } }, { threshold: 0.3 });
  still ? $(".sign").classList.add("in") : end.observe($(".sign")); // la firma está al fondo de la página y no puede subir más
  $$("[data-split]:not(.sign),[data-rise]").forEach((e) => still ? e.classList.add("in") : seen.observe(e));

  const links = $$('nav a[href^="#"]:not(.top-cta)').map((a) => [a, $(a.hash)]);
  const mark = () => {
    let now; links.forEach(([a, s]) => { if (s.getBoundingClientRect().top < innerHeight * 0.5) now = a; });
    if ($("#valuation").getBoundingClientRect().top < innerHeight * 0.5) now = null;
    links.forEach(([a]) => a === now ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  };
  addEventListener("scroll", mark, { passive: true }); mark();
  $$(".svc li").forEach((li, i) => li.style.setProperty("--n", i));
  if (still) return;

  const say = $(".say"), proc = $(".process"), climb = $(".climb"), steps = $$(".step"), [ghost, line] = $$(".climb path"), about = $(".about"), chaps = $$(".chap"), house = $(".house"), sheets = $$(".sheet");
  const pinned = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight || 1)); };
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
  // Escalera de Proceso: ancho y alto de cada escalón, y la línea que la recorre
  const tall = matchMedia("(max-width: 900px) and (orientation: portrait)");
  let sx = 0, sy = 0, len = 0, lead = 0;
  const stairs = () => {
    const W = innerWidth, H = $(".process .pin").offsetHeight, floor = H * (tall.matches ? 0.9 : 0.84);
    sx = W * (tall.matches ? 1 : 0.86); sy = H * 0.5; lead = W * (0.3 + (tall.matches ? 0.86 : 0.54));
    let d = `M${-W * 0.3} ${floor}`;
    for (let i = 0; i < 4; i++) d += `H${(i + 1) * sx + W * 0.035}V${floor - (i + 1) * sy}`;
    d += `H${5 * sx + W * 0.3}`;
    ghost.setAttribute("d", d); line.setAttribute("d", d); len = line.getTotalLength(); line.style.strokeDasharray = len;
    climb.style.setProperty("--sx", sx + "px"); climb.style.setProperty("--sy", sy + "px");
  };
  steps.forEach((el, i) => el.style.setProperty("--n", i));
  addEventListener("resize", stairs); stairs();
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
      set(about, "--fam", s3(clamp((spot - last + 0.75) / 0.6))); // en la última tarjeta entra la foto con su familia
    }
    if (near(proc)) {
      // Se detiene en cada paso (sin quedar quieta del todo) y luego sube en diagonal al siguiente
      const q = ease("proc", pinned(proc)) * 4.45, f = Math.min(4, Math.floor(q)), u = q - f, at = f + 0.12 * u + (f < 4 ? 0.88 * s3(clamp((u - 0.35) / 0.65)) : 0);
      climb.style.transform = `translate3d(${(-at * sx).toFixed(1)}px,${(at * sy).toFixed(1)}px,0)`;
      const run = lead + at * (sx + sy), tail = clamp((q - 4) / 0.4);
      line.style.strokeDashoffset = Math.max(0, len - run - (len - run) * tail).toFixed(1);
      steps.forEach((el, i) => set(el, "--k", clamp(q - i, -1, 1.5)));
    }
    if (near(house)) set(house, "--e", ease("house", clamp((innerHeight - house.getBoundingClientRect().top) / (innerHeight * 1.3))));
    clock = now; requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
