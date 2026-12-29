(() => {
  const S = window.SITE, $ = (q, r = document) => r.querySelector(q);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const kind = matchMedia("(max-width: 760px) and (orientation: portrait)").matches ? "tall" : "wide";
  const film = $(".film"), stage = $(".stage"), canvas = $("canvas"), ctx = canvas.getContext("2d", { alpha: false }); ctx.imageSmoothingQuality = "medium";
  const lines = [...document.querySelectorAll(".line")];
  const C = window.CAMERA[kind], total = C.travel.length, frames = new Array(total), lite = new Array(total);
  const clamp = (v) => Math.min(1, Math.max(0, v));
  let pos = still ? 1 : 0, wanted = 0;

  let near = -1, busy = 0, at = 0, stale = false; // at = cuadro en pantalla; stale = llegó una imagen mejor para él
  // Si la conexión parpadea, el navegador cancela las descargas y no las repite: aquí se vuelven a pedir
  const again = (img, tries = 0) => {
    const redo = () => { img.style.visibility = "hidden"; if (tries++ < 20) setTimeout(() => { const set = img.srcset; if (set) { img.srcset = ""; img.srcset = set; } img.src = img.src; }, Math.min(2000, 300 * tries)); };
    img.addEventListener("error", redo);
    img.addEventListener("load", () => { img.style.visibility = ""; });
    addEventListener("online", () => { if (img.complete && !img.naturalWidth) { tries = 0; redo(); } });
    if (img.src && img.complete && !img.naturalWidth) redo();
  };
  document.querySelectorAll("img").forEach((img) => again(img));
  const load = (set, i, done) => {
    const img = set[i] = new Image();
    img.decoding = "async";
    let gone = false; const go = () => { if (!gone) { gone = true; done?.(); } };
    img.onload = () => { img.ok = true; if (Math.abs(i - at) < 5) near = -1; stale = true; if (still) draw(wanted); go(); };
    img.addEventListener("error", () => setTimeout(go, 1000), { once: true });
    again(img);
    img.src = S.frames.path.replace("{k}", (set === lite ? "lite-" : "") + kind).replace("{n}", String(i + 1).padStart(4, "0"));
  };
  // 1) la película completa en pequeño, para que el movimiento no tenga saltos; 2) los cuadros nítidos,
  // siempre desde donde va la persona hacia adelante; 3) las fotos de las secciones, sin frenar lo anterior
  if (still) load(frames, total - 1);
  else {
    const queue = [...new Set([16, 8, 4, 2, 1].flatMap((s) => Array.from({ length: Math.ceil(total / s) }, (_, k) => k * s)))].filter((i) => i < total - 1);
    let k = 0, sharp = 0;
    const nextSharp = () => {
      let i = Math.max(0, at); while (i < total && frames[i]) i++;
      if (i >= total) { i = Math.min(at, total - 1); while (i >= 0 && frames[i]) i--; }
      if (i < 0) return;
      if (++sharp === 40) document.querySelectorAll('img[loading="lazy"]').forEach((p) => { p.loading = "eager"; });
      load(frames, i, nextSharp);
    };
    const next = () => { k < queue.length ? load(lite, queue[k++], next) : nextSharp(); };
    load(frames, 0); load(lite, total - 1); load(frames, total - 1); // la calle y la oficina del final, primero
    for (let n = 0; n < 24; n++) next(); // 24 a la vez: con 8 la descarga tardaba cuatro veces más
  }
  // El navegador va preparando los cuadros que siguen (dos a la vez como máximo) y él mismo administra la memoria.
  // No usar createImageBitmap aquí: con scroll rápido tumbaba la pestaña de Chrome (error 11).
  const prepare = (i) => {
    if (i === near) return;
    const dir = near >= 0 && i < near ? -1 : 1; near = i;
    for (let d = 1; d <= 4 && busy < 2; d++) {
      const f = frames[i + d * dir]?.ok ? frames[i + d * dir] : lite[i + d * dir];
      if (!f?.ok || f.warm > performance.now() - 1500) continue;
      f.warm = performance.now(); busy++;
      f.decode().catch(() => {}).then(() => { busy--; });
    }
  };
  // t = avance del recorrido, de 0 a 1. Se toma el cuadro real más cercano y se completa el zoom y el paneo
  // que faltan, así la cámara avanza en cada refresco de pantalla. Nunca se mezclan dos imágenes.
  function draw(t) {
    wanted = t;
    let i = 0, hi = total - 1;
    while (i < hi) { const m = (i + hi + 1) >> 1; C.travel[m] <= t ? i = m : hi = m - 1; }
    let f = i < total - 1 ? (t - C.travel[i]) / (C.travel[i + 1] - C.travel[i]) : 0;
    let z = C.zoom[i] * f, x = C.x[i] * f, y = C.y[i] * f;
    if (f > 0.5) { f -= 1; z = C.zoom[i] * f; x = C.x[i] * f; y = C.y[i] * f; i++; }
    at = i;
    const has = (k) => frames[k]?.ok || lite[k]?.ok;
    let j = -1;
    for (let d = 0; d < total && j < 0; d++) { if (has(i - d)) j = i - d; else if (has(i + d)) j = i + d; }
    if (j < 0) return;
    prepare(j);
    if (j !== i) z = x = y = 0;
    const img = frames[j]?.ok ? frames[j] : lite[j], W = canvas.width, H = canvas.height;
    const s = Math.max(W / img.naturalWidth, H / img.naturalHeight) * 1.024 * Math.exp(z), w = img.naturalWidth * s, h = img.naturalHeight * s;
    const keep = (v, free) => Math.min(free, Math.max(-free, v)); // la imagen siempre cubre la pantalla
    ctx.drawImage(img, (W - w) / 2 + keep(x * w, (w - W) / 2), (H - h) / 2 + keep(y * h, (h - H) / 2), w, h);
  }
  const size = () => {
    // No se dibuja a más resolución de la que tiene el cuadro (1600x900; 720x900 en celular): sería trabajo sin nitidez extra
    const w = canvas.clientWidth, h = canvas.clientHeight, r = Math.min(devicePixelRatio || 1, 2, 1 / Math.max(w / (kind === "tall" ? 720 : 1600), h / 900) * 1.1);
    const cw = Math.round(w * r), ch = Math.round(h * r);
    if (cw !== canvas.width || ch !== canvas.height) { canvas.width = cw; canvas.height = ch; } // en celular la barra del navegador dispara resize al bajar
    draw(wanted);
  };
  const paint = () => {
    draw(clamp(pos / S.filmEnd));
    // Al llegar a la oficina se oscurece y entra Blake; si la persona sube, vuelve el recorrido
    stage.classList.toggle("done", pos >= S.filmEnd - (stage.classList.contains("done") ? 0.012 : 0));
    lines.forEach((l) => l.classList.toggle("on", pos >= +l.dataset.from && pos < +l.dataset.to));
    stage.classList.toggle("moved", pos > 0.01);
  };
  const goal = () => clamp(-film.getBoundingClientRect().top / (film.offsetHeight - innerHeight || 1));
  let before = 0;
  const tick = (now = 0) => {
    const dt = Math.min(50, now - before || 16); before = now; // mismo ritmo en pantallas de 60 y 120 Hz
    const g = goal();
    if (stale && g === pos) { stale = false; draw(wanted); }
    if (g !== pos) { stale = false; pos += (g - pos) * (1 - Math.exp(-dt / 150)); if (Math.abs(g - pos) < 0.0002) pos = g; paint(); }
    requestAnimationFrame(tick);
  };
  addEventListener("resize", size);
  size(); paint();
  if (!still) requestAnimationFrame(tick);

  const onScroll = () => {
    document.body.classList.toggle("scrolled", scrollY > film.offsetHeight - innerHeight * 0.5);
    document.body.classList.toggle("past", goal() >= S.filmEnd);
  };
  $(".skip").addEventListener("click", () => {
    pos = S.filmEnd + 0.03; // salta sin pasar por todo el recorrido
    scrollTo({ top: film.offsetTop + pos * (film.offsetHeight - innerHeight), behavior: "instant" }); paint();
  });
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  $("[data-year]").textContent = new Date().getFullYear();
})();
