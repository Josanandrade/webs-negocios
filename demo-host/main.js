/* =========================================================
   DATOS EDITABLES DEL SALÓN
   ---------------------------------------------------------
   BOOKING_URL: PENDIENTE. Pega aquí el enlace público de
   Booksy o Fresha del salón (p. ej. "https://booksy.com/es-es/...").
   Mientras esté vacío, los botones "Reservar cita" llevan a la
   sección de citas y se muestra el aviso de enlace pendiente.
   ========================================================= */
const BOOKING_URL = "";
const WHATSAPP_NUMBER = "34693853748";

document.documentElement.classList.add("js");

// Reservas
(function booking() {
  const links = document.querySelectorAll("[data-booking]");
  const notes = document.querySelectorAll("[data-booking-pending]");
  if (BOOKING_URL) {
    links.forEach((a) => {
      a.href = BOOKING_URL;
      a.target = "_blank";
      a.rel = "noopener";
    });
    notes.forEach((n) => (n.hidden = true));
  }
  // Si el número cambia, actualiza todos los enlaces de WhatsApp
  document.querySelectorAll("[data-wa]").forEach((a) => {
    a.href = a.href.replace(/wa\.me\/\d+/, "wa.me/" + WHATSAPP_NUMBER);
  });
})();

// Marco del logotipo: festón alrededor del óvalo
(function scallops() {
  const g = document.querySelector(".scallops");
  if (!g) return;
  const ns = "http://www.w3.org/2000/svg";
  const n = 46, cx = 200, cy = 210, rx = 149, ry = 168;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const c = document.createElementNS(ns, "circle");
    c.setAttribute("cx", (cx + Math.cos(a) * rx).toFixed(1));
    c.setAttribute("cy", (cy + Math.sin(a) * ry).toFixed(1));
    c.setAttribute("r", i % 2 ? "6" : "9");
    g.appendChild(c);
  }
})();

// Cabecera y barra inferior
(function chrome() {
  const top = document.querySelector(".top");
  const dock = document.querySelector(".dock");
  const hero = document.querySelector(".hero");
  const final = document.querySelector(".final");
  let finalVisible = false;
  const onScroll = () => {
    const y = window.scrollY;
    top.classList.toggle("scrolled", y > 40);
    const pastHero = y > hero.offsetHeight * 0.6;
    dock.classList.toggle("show", pastHero && !finalVisible);
  };
  if ("IntersectionObserver" in window && final) {
    new IntersectionObserver((e) => {
      finalVisible = e[0].isIntersecting;
      onScroll();
    }).observe(final);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();

// Apariciones escalonadas al desplazarse
(function reveals() {
  const items = document.querySelectorAll(".reveal");
  const sections = document.querySelectorAll(".section");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
    return;
  }
  // Retraso escalonado dentro de cada bloque
  const groups = new Map();
  items.forEach((el) => {
    const parent = el.parentElement;
    const i = groups.get(parent) || 0;
    el.style.setProperty("--d", Math.min(i, 5) * 90 + "ms");
    groups.set(parent, i + 1);
  });
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
  );
  items.forEach((el) => io.observe(el));

  // Transición entre bloques: cada sección se "abre" al entrar
  sections.forEach((s) => s.classList.add("pre"));
  const so = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("seen");
          so.unobserve(e.target);
        }
      });
    },
    { threshold: 0.05 }
  );
  sections.forEach((s) => so.observe(s));
})();
