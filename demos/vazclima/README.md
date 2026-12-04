# Vazclima S.C.A. · demo estática

- Rama: `demo/vazclima` (desde `demo/cloudflare-base`).
- Web publicada: `demo-host/` (Cloudflare Pages, preview por rama, noindex): https://demo-vazclima.webs-negocios.pages.dev
- Documentación interna (no se publica): `docs/INTERNAL_AUDIT.md`, `docs/README_ASSETS.md`.

## Datos editables
- `demo-host/main.js` → `PHONE_E164` (teléfono/WhatsApp) y `WA_GREETING` (texto inicial de WhatsApp). Los enlaces `tel:` y `wa.me` se generan desde ahí.
- Textos en `demo-host/index.html`.
