# Seguimiento de visitas en las demos

Documento interno. No se despliega (Cloudflare Pages solo publica `demo-host/`).

Cada demo lleva una línea que registra cuándo el negocio abre su web, para
saber a quién llamar. Los eventos van a la tabla `lead_demo_events` de
Supabase (proyecto `rreagxqpptjikpcktsyo`), ligados al lead por su `id` de la
tabla `leads`. Reglas generales y enlaces UTM: [TRACKING_DEMOS_2026-10-30.md](TRACKING_DEMOS_2026-10-30.md).
Este documento añade el paso a paso para las demos estáticas de Cloudflare Pages.

## Cómo añadirlo a una demo nueva

1. Buscar el lead del negocio en `leads` (por `business_name`). Si no existe,
   crearlo antes desde el panel comercial.
2. En `demo-host/index.html`, justo después de `<script src="main.js" defer></script>`:

   ```html
   <script src="https://webs-negocios-kappa.vercel.app/shared/demo-tracking.js" data-lead="ID_DEL_LEAD" defer></script>
   ```

   (En demos servidas desde este mismo Vercel, `src="/shared/demo-tracking.js"`.)
3. Commit con el mensaje `Seguimiento de visitas de la demo (lead ID)`.
4. En `leads`, poner `demo_tracking_enabled = true` y `demo_url` con la URL
   real de la demo.

## Qué registra

`demo_view` (a los 1,2 s visible), `demo_engaged` (interacción y 25 % de
scroll), `deep_scroll` (60 %) y `cta_click` (WhatsApp, teléfono, email y
botones). Detecta Instagram/Facebook por el navegador o el referer.

- `?utm_content=lead_<id>` en el enlace manda sobre el `data-lead` de la página.
- Abrir cualquier demo una vez con `?soyjose` marca ese navegador como de Jose
  (sus visitas se guardan como `source = test`); `?nosoyjose` lo desmarca.
- La clave de Supabase del script es la publicable (pública por diseño). No
  poner nunca otras claves en el repo.

## Demos con seguimiento

- Bella Beauty Montequinto: lead 302 (rama `claude/project-thread-lue08g`, PR #52).
