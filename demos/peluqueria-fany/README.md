# Peluquería Fany · demo estática

- Rama: `demo/peluqueria-fany` (desde `demo/cloudflare-base`).
- Web publicada: `demo-host/` (Cloudflare Pages, preview por rama, noindex).
- Documentación interna (no se publica): `docs/INTERNAL_AUDIT.md`, `docs/README_ASSETS.md`.

## Datos editables
- `demo-host/main.js` → `BOOKING_URL` (vacío = pendiente; pega el enlace de Booksy o Fresha) y `WHATSAPP_NUMBER`.
- Precios, descripción de Estética y Peluquería de señoras, horario y texto de presentación: en `demo-host/index.html`, marcados con la clase `editable` / `editable-block`.
