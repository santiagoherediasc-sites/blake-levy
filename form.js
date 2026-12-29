// Formularios (valoración y consulta por negocio) y reserva de llamadas
(() => {
  const S = window.SITE;
  document.querySelectorAll("form").forEach((form) => {
  const status = form.querySelector(".status"), button = form.querySelector("button");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (form.elements._honey.value) return;
    let first;
    form.querySelectorAll("[required]").forEach((f) => {
      const ok = f.type === "checkbox" ? f.checked : f.type === "email" ? /^\S+@\S+\.\S+$/.test(f.value) : f.type === "tel" ? f.value.replace(/\D/g, "").length >= 7 : f.value.trim().length > 1;
      f.setAttribute("aria-invalid", String(!ok)); if (!ok) first ??= f;
    });
    if (first) { status.textContent = "Please check the highlighted fields."; return first.focus(); }
    // En la vista local no se envía nada, para no escribirle a Blake con pruebas
    if (!S.email || ["127.0.0.1", "localhost"].includes(location.hostname)) { status.textContent = "Preview: nothing was sent. The form will work once the site is live."; return; }
    const { _honey, ...data } = Object.fromEntries(new FormData(form));
    button.disabled = true; status.textContent = "Sending…";
    try {
      const r = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(S.email)}`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ _subject: form.dataset.subject || "New valuation request", _template: "table", ...data }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) === "false") throw new Error(j.message || r.status);
      form.reset(); status.textContent = form.dataset.ok || "Thank you. Blake will call you personally.";
    } catch (err) { console.warn(err); status.textContent = "We could not send this. Please try again, or call 561-870-3436."; }
    finally { button.disabled = false; }
  });
  });

  // "Book a call" abre Calendly encima de la página; si no carga, lleva a la página de Calendly
  let widget;
  const load = () => widget ??= new Promise((ok, no) => {
    const css = document.createElement("link"), js = document.createElement("script");
    css.rel = "stylesheet"; css.href = "https://assets.calendly.com/assets/external/widget.css";
    js.src = "https://assets.calendly.com/assets/external/widget.js"; js.onload = ok; js.onerror = no;
    document.head.append(css, js);
  });
  document.querySelectorAll("[data-calendar]").forEach((a) => a.addEventListener("click", async (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    try { await load(); window.Calendly.initPopupWidget({ url: `${S.calendar}?primary_color=86662a` }); }
    catch { widget = null; location.href = S.calendar; }
  }));
})();
