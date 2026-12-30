# PROJECT_STATUS — Webs AdSense (Proyecto A · ES, Proyecto B · US)

**Última actualización:** 2026-12-17 · **Fase:** 0 — Estudio v2 entregado (nichos nuevos + presupuesto mínimo), **esperando aprobación**

> Vive en `docs/adsense/`, que está excluida del despliegue de Vercel, para que no se publique. Cuando exista el repositorio `adsense-sites`, se moverá a su raíz.

## Estado
| Proyecto | Nicho propuesto | Estado | Dominio | AdSense | Visitas/día | Ingresos/mes |
|---|---|---|---|---|---|---|
| A · ES | Buscador de ayudas y subvenciones (API BDNS) | Estudio v2 entregado | — | — | 0 | 0 € |
| B · US | Tide charts + fishing times (NOAA CO-OPS) | Estudio v2 entregado | — | — | 0 | 0 $ |

## Documentos
- Informe completo: `INFORME_ESTUDIO.md` (v2; la v1 en `INFORME_ESTUDIO_v1.md`) (versión visual: `informe.html`)
- Decisiones: `DECISIONES.md` · Fuentes: `FUENTES.md`
- Modelo de puntuación y finanzas: `scripts/modelo.py` → `modelo_salida.md`

## Esperando al humano (bloqueante)
1. Aprobar los nichos ES6 + US6 con el presupuesto mínimo (~2 €/mes, sin API de IA). Historial: la v1 (ES1 + US1) se rechazó con petición de nichos nuevos y menor gasto.
2. Tras aprobar (bloque único, ~90 min): cuenta de Google Ads para Keyword Planner, compra de 2 dominios, decisión sobre el titular legal.

## Próximos pasos (tras la aprobación)
- S1: validación de keywords, prueba en vivo de las APIs de la BDNS y NOAA, licencia de NOAA, ficha de competidores.
- S2: monorepo `adsense-sites` + CI + Cloudflare Pages.

## Triwod (juego, antes «La escalera del día»; `prototipos/triwod/`)
- 2026-12-30: Triwod LIVE (E45) en `www.triwod.com/live`, solo administradores: escaleras ilimitadas para directos de TikTok sin desvelar retos de hoy ni futuros (reserva propia de 3.005 escaleras es/en + retos de días cerrados; las usadas quedan bloqueadas para siempre en el calendario oficial y de redes). Modo interactivo con comentarios preparado, sin conexión a TikTok (no hay API oficial).
- 2026-12-30: plan de crecimiento en la portada (E44): www.triwod.com/reto activo; ya se pueden publicar los vídeos diarios del reto de redes.
- 2026-12-30: España cambia de reto a las 00:00 (E42, aplicado en Supabase a las 7:49; el día 29 se cerró en ese momento, sin partidas a medias).
- 2026-12-29: plan de crecimiento (objetivo: 100 jugadores al día el 1-2-2027, sin publicidad pagada). En `/prueba` (E40–E41): empezar sin código postal, «Reta a un amigo», reto de redes `/reto`, enlaces con UTM, carga más rápida, panel «Crecimiento» en `/admin` y vídeo diario de 20 s (`herramientas/triwod-video/promo.js`). Probado en local de principio a fin (30 comprobaciones). Aplicado en Supabase el 29-12 (migraciones `reto_promo` y `metricas_crecimiento`) y cargado el calendario del reto de redes: 125 días (29-12-2026 a 2-5-2027), comprobado que ninguno repite una escalera oficial ni de entrenamiento (14 que coincidían se cambiaron). La tarea diaria de las 8:12 genera ya el vídeo del reto de redes. Pendiente: que el usuario lo valide en `/prueba` y lo pase a la portada (hasta entonces triwod.com/reto da 404 y el vídeo no se debe publicar).
- 2026-12-22: páginas de soluciones de días cerrados publicadas (E37–E38): `www.triwod.com/soluciones`, con `robots.txt` y `sitemap.xml`. Google Search Console verificado (dominio triwod.com, TXT en Hostinger), sitemap enviado y «Probar URL publicada» correcto: Google puede leer las páginas (la protección de Vercel no le bloquea). Indexación solicitada para la portada, /soluciones y un día. Vídeo diario automático para redes (tarea programada 8:12, `herramientas/triwod-video/`). Análisis de palabreja.com: sin datos públicos de tráfico; su tráfico de Google viene de 1.712 páginas de soluciones diarias y usa AdSense.
- 2026-12-22: anuncios apagados hasta tener AdSense (E36): sin pausas ni «Otro intento». Se encienden en `/admin` → «Anuncios activos».
- 2026-12-22: visitas por día y en directo en `/admin` (E33). Datos reales hasta hoy (estimación propia de qué es robot): 2–8 visitantes humanos al día, casi todos del entorno del usuario. Google Analytics (`G-P4SYEHKYXR`) con aviso de cookies, ya en la portada (E34–E35). Pendiente: email de contacto real en las políticas y revisión legal.
- 2026-12-21: passkeys activadas por el usuario en Supabase y comprobadas en producción (guardar y entrar; rpId `triwod.com`). En prueba en `/prueba` (E31): teclado siempre visible con teclas más grandes, ✓ verde para enviar, y fuera «Protege tu perfil». Validado por el usuario y ya en la portada (E32).
- 2026-12-20: registro en un paso al terminar (E30). Comprobado en los registros de Supabase que «Acceder a mi cuenta» falla porque las passkeys siguen desactivadas en el panel de Supabase (`passkey_disabled`): **pendiente del usuario activarlas** (Authentication → Passkeys). Mientras, el juego lo explica y ofrece email o código.
- 2026-12-20: corregido (E29) que el reto se pudiera volver a empezar con el juego abierto en dos pestañas o tras perder lo guardado en el navegador; ahora manda el servidor también para invitados.
- 2026-12-20: la pantalla inicial nueva ya es la portada de todos (validada por el usuario, E28).
- 2026-12-20: pantalla inicial nueva en prueba en www.triwod.com/prueba (E27), pendiente de validar por el usuario; la portada de siempre no cambia hasta entonces. Quitado el aviso «Beta» y el enlace al panel. Panel en www.triwod.com/admin con email y contraseña (el usuario crea la contraseña con el enlace «¿Primera vez…?»).
- 2026-12-20: España reinicia a las 9:00 de Madrid (E26; migración `reinicio_es_9h` aplicada). Primer reinicio nuevo: 21-12 a las 9:00.
- 2026-12-19: rivales virtuales (E24) y acceso con huella/cara/código del móvil (E25). Aplicado en Supabase: migraciones `rivales_virtuales` y `passkeys`, 156 rivales (3 por provincia), resultados de hoy generados (146; 10 descansan) y función Edge `cuenta`. **Pendiente del usuario en el panel de Supabase:** activar Passkeys (RP ID `triwod.com`, nombre `Triwod`, orígenes `https://www.triwod.com,https://triwod.com`) y desactivar «Secure email change». Hasta entonces el botón de guardar en el móvil avisa de que no ha funcionado y el resto del juego sigue igual. El modelo de tiempos de los rivales es una estimación propia que hay que calibrar con datos reales. Resend gratis: 100 emails/día.
- 2026-12-18: cambio de nombre a Triwod. Dominio triwod.com comprado por el usuario en Hostinger (DNS en Hostinger). Hecho: proyecto de Vercel «triwod» (Root Directory prototipos/triwod, rama de trabajo), www.triwod.com como principal, DNS en Hostinger hacia Vercel y dominio verificado en Resend. Pendiente: SMTP y plantillas en Supabase, URL en Supabase, prueba de registro real.
- 2026-12-18: «Otro intento» con anuncio voluntario (no puntúa; simulado hasta tener H5 Games Ads). Eventos nuevos en `registrar_evento` (migración aplicada).
- 2026-12-18: cuenta sin email (decisión del usuario, por los jugadores mayores): nombre + provincia y ya puntúa; código de recuperación para cambiar de móvil. Migración `cuenta_sin_email` aplicada y probada. Resend deja de usarse en el juego.
- 2026-12-18: puesta a punto para la beta. El usuario confirma hechos SMTP de Resend, plantillas, URL de Supabase y prueba de registro real. Añadido: política de privacidad y aviso legal/condiciones (ES y EN; `privacidad.html`, `condiciones.html`, `privacy.html`, `terms.html`) enlazados desde el registro y el pie; botón «Borrar mis datos» (RPC `borrar_mi_cuenta`, migración aplicada y probada); usuario @Josanandrade dado de alta en `admins`. Pendiente del usuario: rellenar titular, NIF, dirección y email de contacto en las 4 páginas (marcados en amarillo); que un abogado revise los textos; un buzón que reciba correo (el dominio no tiene MX).
- 2026-12-17: arquitectura internacional (país e idioma independientes, fichas de país generadas de fuentes públicas, retos por idioma, clasificaciones individual/territorial/entre países, antitrampas, panel de mercados, métricas por país). Ver `ARQUITECTURA.md` y `PAISES.md` del prototipo.
- Cada país juega solo en su idioma oficial, con palabras y retos propios: es-ES y en-US, validadas. Países: ES activo, US beta (en inglés).
- 2026-12-18: migración internacional aplicada en Supabase y datos es-ES, en-US y mercados cargados. La web se conecta a Supabase (sesión anónima, partida cronometrada en servidor, registro con email, clasificaciones reales, eventos) y vuelve al modo local si no hay conexión.
- 2026-12-18 (punto 2): calendario secreto (semilla fuera del repo, 365 días por edición solo en Supabase desde el 2026-12-19; la web ya no lleva soluciones), revisión manual de las palabras de inicio/fin/solución (E18), panel de administración contra Supabase (entra por email), entrenamiento con el banco del servidor y alerta de picos de registros (migración `alerta_registros` aplicada).
- 2026-12-18 (producción): 3 escaleras al día con longitud al azar (4–7 letras), parejas inicio–fin sin repetir, seis ediciones (es-ES, en-US, en-GB, fr-FR, it-IT, pt-PT) cargadas en Supabase con 366 días × 3 escaleras y 1.800 retos de entrenamiento; países ES, US, FR, IT, PT y GB activos con sus territorios; selector de país. Migración `largas_y_paises` aplicada. El 2026-12-18 de España queda con las escaleras antiguas de 4/5 letras porque el día ya estaba empezado (los días empezados no se cambian).
- Pendiente: solicitud de H5 Games Ads; revisión legal de licencias y de las páginas legales (faltan los datos del titular); repaso de palabras por un nativo; subir el límite de inicios de sesión anónimos de Supabase antes de lanzar; renovar el calendario antes del 2027-12-18 (en en-GB casi no quedan parejas nuevas de 7 letras); rellenar los datos del titular en las páginas legales de FR, IT y PT.

## Gastos acumulados
0 €

## Problemas abiertos
- Volúmenes de búsqueda sin validar (no hay acceso a Keyword Planner).
- Licencia de reutilización de las predicciones de NOAA por confirmar por escrito.
- URL base y parámetros de la API de la BDNS por probar en vivo.
