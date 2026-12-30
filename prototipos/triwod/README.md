# Triwod (prototipo)

**Triwod · Three Words of the Day / Tres palabras del día** — «Three words. One day. One champion.» Dominio previsto: triwod.com (sin comprar). Antes se llamaba «La escalera del día».

Juego diario: 3 escaleras de palabras (cambia una letra en cada paso), un cronómetro.
Entre escalera y escalera hay una pausa reservada para un anuncio corto (H5 Games Ads, `adBreak()`), que hay que solicitar a Google aparte.

Plataforma multipaís y multiidioma: hoy España, Estados Unidos, Reino Unido, Francia, Italia y Portugal, todos activos y con selector de país. Cada día hay 3 escaleras (mínimos de 3, 4 y 5 pasos) con palabras de 4 a 7 letras elegidas al azar, y ninguna pareja inicio–fin se repite. Cada país juega solo en su idioma oficial y con sus propias palabras y retos (ediciones es-ES, en-US, en-GB, fr-FR, it-IT y pt-PT): el español de México, por ejemplo, no jugará con el diccionario de España. La arquitectura, cómo añadir países e idiomas y las licencias están en `ARQUITECTURA.md`; la investigación territorial por país, en `PAISES.md`.

- `index.html`: el juego completo en un solo archivo (se abre en cualquier navegador). Botón de la bandera: país (el idioma va con el país).
- `admin.html`: panel de administración (prototipo): mercados (activar/ocultar/beta por país, hora de reinicio, puntos de la clasificación, RPM estimado), escaleras del día, penalizaciones, anuncios, entrenamiento, experimentos A/B por país y métricas por país. En el prototipo guarda la configuración en el navegador; en producción, en Supabase.
- `plantilla.html`: el código fuente del juego; `index.html` se genera a partir de ella.
- `generador/`: `idiomas.json` (configuración de cada idioma), `edicion.py` (configuración de cada edición), `generar.py` (calendario de 365 días por edición a partir de un diccionario Hunspell y una lista de frecuencias, con una semilla secreta; necesita `pip install spylls`), `validar.py` (validación automática), `semilla_sql.py` (escribe `generador/privado/semilla_<edición>.sql`, que no va al repositorio) y `construir.py` (mete idiomas y países en `plantilla.html` → `index.html`, y la lista de países en `admin.html`).
- `mercados/`: `catalogo.json` (investigación de ~50 países), `ajustes/XX.json` (lo que revisa una persona), `paises/XX.json` (ficha generada y validada) y `mercados.py`.

```
TRIWOD_SEMILLA=<secreto> python3 generador/generar.py es-ES ruta/fuentes   # → datos/es-ES.json (palabras, público)
                                                    #   y privado/es-ES.json (calendario, SECRETO)
python3 generador/validar.py es-ES ruta/fuentes
python3 generador/semilla_sql.py es-ES              # → generador/privado/semilla_es-ES.sql (SECRETO: solo a Supabase)
python3 mercados/mercados.py ficha ES US && python3 mercados/mercados.py sql ES US
python3 generador/construir.py
```

## Final de la partida y compartir

- Al terminar: el tiempo en grande y, debajo, «🏆 Juega por <provincia>», que lleva a la pantalla de registro.
- Compartir solo tiempos y pasos de cada escalera (nunca las palabras), con enlace a https://www.triwod.com/:
  X (texto + enlace), Facebook (enlace con vista previa `og.png`; Facebook no deja precargar texto, así que se copia) y copiar.
  Sin Instagram (decisión del usuario: no funcionaba como quería) y sin número de día (ni en la cabecera ni en el texto).
  El texto termina invitando a jugar: «Cada partida suma. Juega hoy para que Sevilla siga arriba 👇».
- Sin zoom por doble toque en el teclado (`touch-action: manipulation`), sin quitar el zoom con dos dedos (accesibilidad).

## Entrenamiento y configuración

- Modo entrenamiento: escaleras extra que no cuentan para el ranking, con un límite que se recarga (cada X horas o a horas fijas). Nunca usa escaleras del calendario diario. Antes de cada una puede ir una pausa publicitaria.
- Todo lo ajustable vive en una configuración (`config` en Supabase) que el juego descarga al abrirse: cambiarla no requiere tocar código ni desplegar. Los cambios en las escaleras del día se aplican al día siguiente (la tabla `dias` congela la del día en curso).
- Experimentos A/B (`experimentos`): cada jugador cae siempre en la misma variante (hash de su id). Un experimento no puede cambiar lo que afecta a la clasificación (escaleras, penalizaciones, ranking).
- Métricas (`eventos`, `metricas()`, `retencion()`): usuarios, sesiones por usuario, días completados, entrenamientos, duración media, anuncios mostrados y retención D1/D7, por variante. Los ingresos se importan a `ingresos` desde el informe de AdSense.

## Cuentas y clasificación (Supabase)

Decisión: se juega sin cuenta; al terminar la primera partida se ofrece registrarse (nombre de usuario y código postal, sin email desde E14) para que el tiempo cuente para la provincia.

- `supabase/migrations/20261217000000_escalera.sql`: tablas y funciones. Probado en un PostgreSQL 16 local con un `auth` simulado.
  - Todo jugador tiene sesión: quien no se registra juega como usuario anónimo de Supabase. Al registrarse se le añade el email a ese mismo usuario, así que la partida que acaba de jugar pasa a ser suya.
  - `empezar(idx)`: entrega las palabras de la escalera solo al pulsar Empezar y apunta la hora en el servidor. La 2.ª y la 3.ª solo se entregan con la anterior terminada; recargar no reinicia el reloj.
  - `pedir_pista(idx)`: suma la pista (+30 s) en el servidor.
  - `terminar(idx, pasos)`: comprueba cada paso (una letra, palabra del diccionario, sin repetir, llega al final) y calcula el tiempo con el reloj del servidor. Una sola partida por cuenta y día.
  - `guardar_perfil(usuario, cp)`: usuario único; el código postal solo cambia una vez cada 30 días.
  - `clasificacion_provincias(fecha)`: (sustituida: ahora la clasificación de territorios es por puntos, ver `ARQUITECTURA.md`, E11). Solo cuentan cuentas con email confirmado que terminan las 3 escaleras.
  - `clasificacion_en_vivo(ccaa)`: la que ve la web. Clasificación de hoy de toda España o de una comunidad autónoma (tabla `provincias` con su CCAA). Se guarda una copia y se recalcula como mucho cada `ranking.refresco_min` minutos (configurable), para aguantar miles de consultas.
  - `clasificacion_jugadores(fecha, provincia)` y `victorias(desde, hasta, minimo, ccaa)` (máx. 2 meses por consulta) para el ranking individual y las victorias semanales y mensuales.
- `supabase/migrations/20261218000000_internacional.sql`: convierte el esquema en multipaís (países, territorios, idiomas, partidas por país e idioma, antitrampas, métricas por país). Solo se puede aplicar con las tablas de partidas vacías (lo comprueba). Las funciones de arriba pasan a recibir país e idioma; ver `ARQUITECTURA.md`.
- Datos: `generador/privado/semilla_<edición>.sql` (no está en el repositorio: tiene el calendario) y `mercados.sql`, cargados en ese orden (sustituyen a `seed.sql`).

## Juego conectado (desde el 2026-12-18)

`index.html` se conecta a Supabase al abrirse (supabase-js 2.119.2 desde jsDelivr, clave publicable en el código: es pública por diseño y los datos los protegen RLS y las funciones):
- Sesión anónima automática; países (estado y hora de reinicio) y configuración (`config_para`, con las variantes de experimentos) del servidor.
- Partida oficial: `empezar` / `pedir_pista` / `terminar` en cola, sin frenar el juego; el tiempo final que se enseña es el del servidor. Si el servidor rechaza algo (otro país, cuenta de otro país...), la partida sigue pero no puntúa y se dice por qué.
- Registro (E14): `guardar_perfil` sobre la sesión anónima, que ya puntúa, y `codigo_recuperacion()` muestra un código XXXX-XXXX una sola vez. «¿Ya tienes cuenta?» pide nombre y código (`recuperar_cuenta`) y pasa la cuenta a este dispositivo. Sin email ni Google.
- Acceso (E25): tras registrarse, «Guardar mi perfil con el móvil» llama a la función Edge `cuenta` (`supabase/functions/cuenta`, `verify_jwt = false`, comprueba ella el token) y guarda una passkey (`auth.registerPasskey`). «Acceder a mi cuenta» entra con la huella o la cara (`signInWithPasskey`) o con un enlace al email de recuperación; lo jugado como invitado en ese dispositivo pasa a la cuenta (`traspasar_invitado`). «🛡️ Protege tu perfil»: dispositivos, email de recuperación y el código antiguo.
- Rivales virtuales (E24): `mercados/rivales/<PAÍS>.json` → `python3 generador/rivales_sql.py` → `supabase/rivales.sql` (ejecutarlo en Supabase). Se ajustan en el panel («Rivales virtuales»), que también muestra cuántos quedan por provincia.
- Clasificaciones reales (`clasificacion_en_vivo`, `clasificacion_jugadores`, `victorias`) y eventos en `eventos`.
- Sin conexión, si falla la carga o con `?local` en la URL, funciona en modo local como el prototipo (el artefacto de Claude siempre va en local: no deja conectar con otros servidores).
- Calendario secreto (E16): la web no lleva retos ni soluciones; cada escalera la da `empezar` al pulsar «Empezar» (sin servidor se genera una en el móvil, que no puntúa). La solución que se enseña al final la calcula el móvil.
- Entrenamiento (E17): `estado_entreno` / `empezar_entreno` / `terminar_entreno`: las escaleras salen del banco del servidor (nunca coinciden con un reto diario) y el servidor lleva las cargas. Si no la da (sin conexión, o hoy no se jugó la oficial en el servidor), se genera una en el móvil.
- Panel de administración (`admin.html`): entra con el email del administrador (enlace mágico); lee y guarda en Supabase la configuración, los países y los experimentos, enseña las métricas de todos los jugadores y avisa de picos de registros (`alertas_registros`).

Probado de extremo a extremo con supabase-js real contra un PostgreSQL local con las mismas migraciones (partida anónima, pista, registro, usuario repetido, confirmación, clasificaciones, eventos, salir, enlace mágico, EE. UU.).

Pendiente antes de lanzar: confirmar las licencias de los datos, que una persona nativa repase las palabras (E18 es una primera revisión), correo de contacto propio y la solicitud de H5 Games Ads. El calendario antiguo (hasta el 2027-04-15) sigue en el historial de git, pero desde el 2026-12-19 el del servidor es otro.

## Supabase

Proyecto `laescaleradeldia` (se creó con el nombre anterior; el nombre del proyecto no afecta a nada y se puede cambiar en Settings → General; región eu-west-3, París). El 2026-12-18 se aplicó la migración internacional y se cargaron las semillas y `mercados.sql`. El 2026-12-18 se sustituyó el calendario desde el 2026-12-19 por el secreto (365 días por edición, comprobado con md5) y el banco de entrenamiento. Pendiente en el panel de Supabase:
- Activar el acceso anónimo (Authentication → Sign In / Providers → Allow anonymous sign-ins) y el email.
- Authentication → URL Configuration: poner la dirección de la web en Site URL y en Redirect URLs (la de la vista previa de Vercel mientras se prueba).
- El correo de Supabase por defecto solo envía a los miembros del equipo del proyecto y con límite por hora: para que otras personas confirmen su cuenta hace falta un SMTP propio.
- Añadir tu usuario a la tabla `admins` para poder usar el panel.

## Direcciones
- `/`: el juego.
- `/prueba`: redirige a `/` (se usa para validar cambios antes de pasarlos a la portada).
- `/admin`: panel de administración (email y contraseña; solo usuarios de la tabla `admins`). No se enlaza desde el juego.
- `/live`: **Triwod LIVE**, para directos de TikTok desde el móvil (solo administradores, con la misma cuenta de `/admin`; botón en el panel). No se enlaza desde el juego, no se indexa y no cuenta para nada oficial.

## Triwod LIVE (E45)
- Escaleras: retos oficiales de días ya cerrados y la reserva `live_pool`. El servidor descarta cualquier escalera que coincida, en cualquier sentido, con un reto oficial de hoy o futuro o con un reto de redes futuro. Las usadas quedan en `live_usadas`, y el disparador `live_bloquear` impide programarlas después.
- Para generar más escaleras: `python3 generador/live.py salida.sql 250`. Carga el fichero en Supabase (SQL Editor). Hazlo cuando `live_estado()` muestre pocas libres. No se sube al repositorio.
- Quien genere calendarios nuevos (oficial o de redes) debe excluir `live_excluir('es-ES')` (y la de cada edición). Si no lo hace, el disparador rechaza la fila.
- Modo interactivo: `window.triwodLive.comentario('usuario', 'palabra')` desde la consola o el simulador de ajustes, o un puente WebSocket propio con `/live?puente=wss://…` que envíe `{"usuario": "...", "texto": "..."}` por comentario. TikTok no ofrece una API oficial para leer los comentarios de un directo, así que no viene conectado a nada.
