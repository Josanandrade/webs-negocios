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

## Qué registra (versión 2, desde 2026-12-10)

La línea de inclusión no cambia: todas las demos que ya la llevan pasan a la
versión 2 en cuanto se publica `shared/demo-tracking.js` en Vercel.

**Robots y vistas previas.** No se envía nada si el navegador es automático
(`navigator.webdriver`, Headless, Playwright…), si el user agent es de un
robot o de una vista previa de enlace (Bing, Outlook, Teams, WhatsApp,
Telegram, Slack, Google, GPTBot…) o si la página se está prerenderizando.
Además, una visita solo cuenta cuando hay una señal humana: ratón, toque,
rueda, tecla, scroll o 10 s con la página visible y enfocada. Si llega desde
`bing.com`, `microsoft.com`, `office.com`, `live.com` o `msn.com`, solo cuenta
con interacción real (así se filtran las vistas previas de Microsoft que se
vieron en el lead 302).

**Eventos** (tabla `lead_demo_events`, columna `event_type`):

| Evento | Cuándo | `metadata` propio |
| --- | --- | --- |
| `demo_view` | La visita pasa la comprobación humana | `trigger` (mouse, touch, scroll, time…), `seconds_to_qualify`, `initial_scroll_depth` |
| `demo_engaged` | Scroll del 25 % | `scroll_depth` |
| `deep_scroll` | Scroll del 60 % | `scroll_depth` |
| `section_view` | Una sección se ve (50 % o media pantalla) durante 1 s; una vez por sección | `section` (id, `data-section` o título), `order` |
| `cta_click` | Clic en WhatsApp, teléfono, email, botón o `[data-track-cta]` | `label`, `tag`, `href`, `section` |
| `click` | Cualquier otro clic (máx. 40 por visita) | `label`, `tag`, `href`, `section` |
| `demo_leave` | Al ocultar o cerrar la página (acumulado; puede repetirse) | `active_seconds`, `total_seconds`, `max_scroll`, `sections`, `clicks`, `reason` |

Todos los eventos v2 llevan también `v: 2`, `owner`, `lead_from` y datos del
navegador: `device` (mobile, tablet, desktop), `browser`, `os`, `screen`,
`viewport`, `lang`, `tz`, `touch`. No se guarda IP ni datos personales.

El tiempo activo cuenta los segundos con la página visible y con alguna
interacción en los últimos 30 s.

Las secciones de las demos estáticas son los `<section id="…">`; para nombrar
una a mano, `data-section="nombre"`. Las barras fijas o sticky (menús) no cuentan.

`?utm_content=lead_<id>` en el enlace manda sobre el `data-lead` de la página.
Abrir cualquier demo una vez con `?soyjose` marca ese navegador como de Jose
(`source = test`, `owner = true`); `?nosoyjose` lo desmarca. La clave de
Supabase del script es la publicable (pública por diseño): no poner nunca otras
claves en el repo.

## Cambio en Supabase que necesita la versión 2

Los tipos `section_view`, `click` y `demo_leave` no los admite todavía la
tabla. La migración está en
[sql/2026-12-10_seguimiento_demos_v2.sql](sql/2026-12-10_seguimiento_demos_v2.sql):
amplía la restricción y la política de inserción, y crea la vista
`lead_demo_visits`. Hay que aplicarla **antes** de publicar el script nuevo;
si no, esos tres eventos se rechazan (los cuatro antiguos siguen funcionando).

## Cómo consultar el informe

En el editor SQL de Supabase (o pidiéndoselo a Claude en el proyecto):

```sql
select started_at, source, device, browser, os, active_seconds, max_scroll,
       sections, clicks, cta_labels
from lead_demo_visits
where lead_id = 302 and not owner
order by started_at desc;
```

Una visita de un robot antiguo (antes de la v2) aparece con `script_version`
vacío y sin tiempo ni secciones.

## Demos con seguimiento

- Bella Beauty Montequinto: lead 302 (rama `claude/project-thread-lue08g`, PR #52).
