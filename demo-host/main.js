// Datos editables del negocio
const PHONE_E164 = "34954100541"; // 954 10 05 41
const WA_GREETING = "Hola, quería consultaros sobre una instalación o reparación de climatización";

document.documentElement.classList.add("js");

// Enlaces de WhatsApp y teléfono desde una única fuente
const waLink = (text) => `https://wa.me/${PHONE_E164}?text=${encodeURIComponent(text)}`;
document.querySelectorAll("[data-wa]").forEach((a) => (a.href = waLink(WA_GREETING)));
document.querySelectorAll("[data-tel]").forEach((a) => (a.href = `tel:+${PHONE_E164}`));

// Accesos rápidos: preseleccionan el formulario
const form = document.getElementById("form");
const pick = (name, value) => {
  const input = form.querySelector(`input[name="${name}"][value="${value}"]`);
  if (input) input.checked = true;
};
document.querySelectorAll("[data-pick]").forEach((a) =>
  a.addEventListener("click", () => pick("tipo", a.dataset.pick))
);
document.querySelectorAll("[data-pick-place]").forEach((a) =>
  a.addEventListener("click", () => pick("lugar", a.dataset.pickPlace))
);

// Formulario: compone un mensaje de WhatsApp con los datos
const err = document.getElementById("form-err");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = new FormData(form);
  const v = (k) => (d.get(k) || "").toString().trim();
  const missing = [];
  const mark = (sel, bad) => form.querySelectorAll(sel).forEach((el) => el.closest(".chips, .field").classList.toggle("is-missing", bad));

  [["tipo", "qué necesitas"], ["lugar", "vivienda o negocio"]].forEach(([k, label]) => {
    const bad = !v(k);
    mark(`input[name="${k}"]`, bad);
    if (bad) missing.push(label);
  });
  [["zona", "la zona"], ["nombre", "tu nombre"], ["tel", "un teléfono"]].forEach(([k, label]) => {
    const bad = !v(k);
    mark(`[name="${k}"]`, bad);
    if (bad) missing.push(label);
  });

  if (missing.length) {
    err.textContent = `Falta indicar: ${missing.join(", ")}.`;
    err.hidden = false;
    err.scrollIntoView({ block: "center", behavior: "smooth" });
    return;
  }
  err.hidden = true;

  const lines = [
    "Hola, os escribo desde la web de Vazclima.",
    "",
    `• Solicitud: ${v("tipo")}`,
    `• Para: ${v("lugar")}`,
    `• Zona: ${v("zona")}`,
  ];
  if (v("detalle")) lines.push(`• Detalle: ${v("detalle")}`);
  lines.push(`• Nombre: ${v("nombre")}`, `• Teléfono: ${v("tel")}`, `• Prefiero que me contactéis por: ${v("via")}`);

  const url = waLink(lines.join("\n"));
  const w = window.open(url, "_blank");
  if (w) w.opener = null; else location.href = url;
});

// Aparición de bloques al hacer scroll
const io = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -8% 0px" })
  : null;
document.querySelectorAll(".reveal").forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 80}ms`;
  io ? io.observe(el) : el.classList.add("in");
});

// Barra de contacto móvil: aparece al dejar atrás la portada
const dock = document.querySelector(".dock");
const hero = document.querySelector(".hero .cta");
if (dock && hero && "IntersectionObserver" in window) {
  new IntersectionObserver(([en]) => dock.classList.toggle("is-on", !en.isIntersecting && en.boundingClientRect.top < 0)).observe(hero);
}
