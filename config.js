// Datos de contacto y ajustes del sitio
window.SITE = {
  email: "Blake.levy@hedgestone.com",        // correo que recibe las solicitudes (FormSubmit)
  phone: "561-870-3436",        // ej.: "+1 555 555 5555"
  calendar: "https://calendly.com/blake-levy-hedgestone",     // enlace de su calendario (Calendly u otro)
  frames: { path: "assets/frames/v5/{k}/f_{n}.webp" }, // cuadros de la entrada: computador y celular
  filmEnd: 0.86,    // parte del scroll que ocupa el recorrido; el resto es la entrada de Blake
  // Testimonios. Los de ejemplo llevan sample: true y muestran la etiqueta "Sample".
  // Al recibir uno real: copiarlo tal cual, sin sample, y borrar los de ejemplo.
  testimonials: [
    { quote: "Blake explained what my company was worth in plain words, and I always knew what came next.", name: "Client name", detail: "Business owner, State", sample: true },
    { quote: "My employees and customers never heard about the sale until I was ready to tell them.", name: "Client name", detail: "Business owner, State", sample: true },
    { quote: "Every buyer I met was serious. That saved me months of conversations.", name: "Client name", detail: "Business owner, State", sample: true },
  ],
};
