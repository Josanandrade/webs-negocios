# Arquitectura internacional

Una sola plataforma (una web, un código, una base de datos) para todos los países e idiomas. **Cada país juega solo en su idioma oficial (el primero de su ficha)**: España en español, EE. UU. en inglés, México en español, Francia en francés. Se lanza por países: España primero (activo), Estados Unidos en beta, y el resto se activa desde el panel cuando tenga su ficha.

## Cuatro conceptos

| Concepto | Qué decide | Dónde vive |
|---|---|---|
| **Idioma** (`es`, `en`) | Alfabeto, teclado y textos de la web. Lo decide el país | `generador/idiomas.json` → tabla `idiomas` |
| **Edición** (`es-ES`, `en-US`, `es-MX`...) | Las palabras válidas, los retos diarios y el banco de entrenamiento **del país** (una por país, en su idioma) | bloque `ediciones` de `generador/idiomas.json` + `generador/datos/<edición>.json` → tablas `ediciones`, `palabras`, `retos`, `entreno_retos` |
| **País** (`ES`, `US`) | Su idioma (uno), estado del lanzamiento (oculto/beta/activo), zona horaria y hora de reinicio, sistema de códigos postales, división que compite, configuración propia | `mercados/ajustes/XX.json` → `mercados/paises/XX.json` → tablas `paises`, `territorio_grupos`, `territorios` |
| **Territorio** | La unidad que compite (provincia, estado, departamento, condado...) y su grupo opcional para filtrar (CCAA, región censal...) | Dentro de la ficha del país |

**Cada país tiene sus propias palabras, aunque comparta idioma.** El español de México no es el de España: hay palabras que allí son normales y aquí no existen, y al revés. Cada edición usa:
- **el diccionario de su variante regional.** RLA-ES publica uno por país: `es_MX` acepta *chido, güey, cuate, milpa, tamal, nomás*, que `es_ES` no tiene, y `es_ES` acepta formas de *vosotros* (*haced, ibais*) y palabras como *gofio* o *grelo*, que `es_MX` no tiene;
- **sus propias palabras vetadas.** Por ejemplo, *coger* es malsonante en buena parte de América y normal en España: habrá que quitarlo de `es-MX`, `es-AR`... y se mantiene en `es-ES` (anotado en `generador/idiomas.json`);
- **su propia semilla**, así que sus retos son distintos. `generar.py` evita los retos que otra edición del mismo idioma ya tiene ese día, y `validar.py` comprueba que ningún reto se repite el mismo día entre ediciones.

La lista de frecuencias (qué palabras son "comunes") es por idioma, no por país: es la única pieza compartida.

**Un idioma por país.** No hay selector de idioma: el botón con la bandera solo elige el país, y con él llegan el idioma, las palabras, los textos y el teclado. Pedir otro idioma no sirve: `?idioma=es` en EE. UU. sigue en inglés, y la base de datos lo impone (`paises.idiomas` admite un solo idioma, y `empezar`/`guardar_perfil` rechazan cualquier otro). El país se deduce la primera vez de `?pais=` en la URL, de la elección guardada, de la región del navegador (es-ES, en-US) o del idioma del navegador. Las clasificaciones son siempre de una edición: compiten entre sí los jugadores que han resuelto las mismas escaleras.

Consecuencia en países con varios idiomas oficiales: Canadá juega en inglés (no en francés, Quebec incluido), Suiza en alemán, Bélgica en neerlandés, Marruecos en árabe. Se puede revisar país a país si hiciera falta.

## Día, reinicio y participación oficial

- Cada país tiene su zona horaria (IANA) y su hora de reinicio (configurable en el panel). El reto del día es el de la fecha local contando desde esa hora (`dia_mercado()`); `proximo_reinicio()` da la hora exacta del cambio.
- Estados Unidos usa una sola hora para todo el país (00:00 de Nueva York) para que el estado de Hawái y el de Maine compitan con el mismo reto: es una decisión de producto que se puede cambiar en el panel.
- **Una única participación oficial al día**: con cuenta, solo se puntúa en el país de la cuenta; tampoco se puede jugar el reto en un segundo país en las 20 h siguientes, ni cambiar de idioma a mitad del día. En otro país se puede jugar, pero sin puntuar.
- **Modo entrenamiento**: escaleras de un banco aparte por idioma, que nunca coinciden con las del calendario y no cuentan para ninguna clasificación.

## Registro y antitrampas

- Registro único (Supabase Auth) con un país y un territorio. En los países con CP → división automático, el territorio se deduce del código postal (el patrón con el prefijo más largo gana); en el resto se elige de una lista y el CP solo se valida.
- El reloj es el del servidor (`empezar` / `terminar`), cada paso se valida contra el diccionario del idioma y la partida queda marcada como sospechosa si va más rápido que `antitrampas.ms_min_paso` por paso: no entra en las clasificaciones. El país y el territorio solo se cambian una vez cada `antitrampas.dias_cambio_territorio` días. `revisar_trampas()` lista las partidas sospechosas y los dispositivos compartidos.
- Puntúan las cuentas con perfil (nombre de usuario y territorio, sin email: E14) que terminan todas las escaleras del día.

## Clasificaciones

- **Individual**: `clasificacion_jugadores(pais, idioma, fecha, territorio)`.
- **Territorial**: `clasificacion_territorios(...)` (**por puntos**, sin mínimo de jugadores: cada jugador que completa el día suma `ranking.puntos_completar` (40) + por cada escalera, según su tiempo con penalizaciones, 20 si tarda menos de 1′, 10 si menos de 2′ y 5 si más (`ranking.puntos_tramos`, `ranking.puntos_resto`); máximo 100, mínimo 55. Gana el territorio que más suma: más jugadores = más opciones. Migraciones `20261218120000_puntos.sql` y `20261218150000_puntos_tramos.sql`) y `clasificacion_en_vivo(pais, idioma, grupo)`, que es la que consulta la web y se recalcula como mucho cada `ranking.refresco_min` minutos. `victorias()` para la semana y el mes.
- **Nacional**: `clasificacion_jugadores` sin territorio (todo el país).
- **Mi puesto**: `mi_posicion(pais, idioma, territorio)`: puesto de hoy en mi territorio y en mi país por la suma de tiempos; sin cuenta dice dónde quedaría.
- **Internacional (preparado, sin uso todavía)**: como cada país juega retos distintos, sus tiempos no se comparan. Una competición entre países (tabla `competiciones`) jugará una **edición común** (`es-INT`, `en-INT`; tabla `ediciones` con país vacío), generada solo con palabras válidas en todas las ediciones participantes.

## Configuración y panel

- Configuración global (`config`) + lo que cada país sobrescribe (`paises.config`) + experimentos A/B (que pueden limitarse a unos países y no pueden tocar lo que afecta a la clasificación).
- El panel (`admin.html`) permite: activar, ocultar o poner en beta cada país; cambiar su hora de reinicio; los puntos de la clasificación; experimentos por país; métricas por país, idioma y variante.
- Métricas en producción: `metricas(desde, hasta, pais, experimento)` y `retencion(...)` dan usuarios, sesiones, días completados, entrenamientos, duración, impresiones de anuncios, ingresos (importados del informe de AdSense por país y día, tabla `ingresos`) y RPM, y retención D1/D7, todo por país.

## Añadir un país con un idioma que ya existe (≈ 1–2 h de una persona, la mayor parte revisando palabras)

```bash
python3 mercados/mercados.py descargar        # una vez: baja la fuente de Google (libaddressinput)
python3 mercados/mercados.py borrador MX      # crea mercados/ajustes/MX.json con lo que se deduce solo
```
1. Revisar `mercados/ajustes/MX.json`: idiomas, zona y hora de reinicio, nombre de la unidad y del grupo en cada idioma, agrupaciones si las hay. La investigación de qué división usar ya está en `PAISES.md`.
2. Generar y validar la ficha (comprueba que los códigos de ejemplo caen en su territorio y, en códigos de 5 cifras, recorre los 100 000 posibles):
```bash
python3 mercados/mercados.py ficha MX
```
3. Cargarla y reconstruir el prototipo:
```bash
python3 mercados/mercados.py sql ES US MX     # escribe supabase/mercados.sql; cargarlo en Supabase
python3 generador/construir.py
```
4. Crear su edición (diccionario de su variante y retos propios). En `generador/idiomas.json`, añadir al idioma una entrada `ediciones.MX` con su diccionario (`es/es_MX`), una semilla nueva, un `id_base` libre y las palabras vetadas propias del país. Después:
```bash
python3 generador/generar.py es-MX ~/fuentes
python3 generador/validar.py es-MX ~/fuentes
python3 generador/semilla_sql.py es-MX      # → supabase/semilla_es-MX.sql; cargarla antes que mercados.sql
```
   Una persona del país revisa las palabras vetadas y una muestra de las palabras de inicio y fin.
5. En el panel, poner el país en **beta**, probarlo y luego en **activo**. La base de datos no deja sacar un país de "oculto" si falta la edición de alguno de sus idiomas.

No hay que tocar el código del juego ni el esquema de la base de datos.

## Añadir un idioma (≈ 1 día, la mayor parte revisando palabras)

1. Elegir un diccionario Hunspell con licencia que permita el uso comercial (uno por variante regional si existe) y una lista de frecuencias. Añadir el bloque del idioma a `generador/idiomas.json`: alfabeto, teclado, letras que se conservan como la ñ, umbrales de palabras comunes, licencias y una edición por país.
2. Generar, validar y crear la semilla de cada edición:
```bash
python3 generador/generar.py fr-FR ~/fuentes
python3 generador/validar.py fr-FR ~/fuentes
python3 generador/semilla_sql.py fr-FR
```
3. Añadir los textos del idioma a la tabla `T` de `plantilla.html` y revisar a mano una muestra de las palabras de inicio y fin.

`validar.py` comprueba cada día:
- que no falta ninguno;
- que cada paso cambia una letra y es palabra del diccionario de la edición;
- que el mínimo anunciado es el real (búsqueda en todo el diccionario);
- que no aparecen palabras malsonantes;
- que ningún reto coincide el mismo día con otra edición del mismo idioma.

## Licencias de los datos de idioma

| Edición | Diccionario | Frecuencias | Malsonantes |
|---|---|---|---|
| es-ES | RLA-ES es_ES (Hunspell; triple licencia GPL/LGPL/MPL 1.1, se usa la MPL) | hermitdave/FrequencyWords es (CC BY-SA 4.0) | lista propia + LDNOOBW (CC BY 4.0) solo como control en `validar.py` |
| en-US | SCOWL en_US (Hunspell, licencia permisiva tipo MIT/BSD) | hermitdave/FrequencyWords en (CC BY-SA 4.0) | lista propia + LDNOOBW (CC BY 4.0), quitadas del diccionario |

RLA-ES también publica es_MX, es_AR, es_CO, es_CL y el resto de variantes de América, con la misma licencia.

La lista de frecuencias exige atribución (y, si se publica la lista derivada, compartirla con la misma licencia): hay que citarla en los créditos de la web. Conviene una revisión legal antes de lanzar.

## Decisiones

| # | Fecha | Decisión | Motivo |
|---|---|---|---|
| E1 | 2026-12-17 | Idioma (textos) y edición (palabras y retos de un idioma en un país) separados; clasificaciones por edición | Cada país tiene su vocabulario (pedido expreso del usuario: México no debe jugar las palabras de España); un país puede tener varios idiomas |
| E2 | 2026-12-17 | Países y territorios como datos (fichas generadas de fuentes públicas), no como código | Abrir un país es cargar una ficha y activarlo en el panel |
| E3 | 2026-12-17 | ES compite por provincia (filtro por CCAA); US por estado (filtro por región censal) | Ver `PAISES.md` |
| E4 | 2026-12-17 | US en beta, con reinicio único a las 00:00 de Nueva York | Todo el país con el mismo reto |
| E9 | 2026-12-18 | Cada país juega solo en su primer idioma oficial (EE. UU. sin español; se retira la edición es-US) | Decisión del usuario |
| E5 | 2026-12-17 | Una participación oficial al día por cuenta, solo en su país | Evitar jugar el reto dos veces cambiando de país |
| E6 | 2026-12-17 | En inglés se quitan del diccionario las palabras de la lista LDNOOBW; en español no (falsos positivos: asno, trío, orina) y solo se vigilan en la validación | Evitar palabras ofensivas sin vaciar el español |
| E7 | 2026-12-18 | Marca única en todos los países: Triwod (triwod.com), lema «Three Words of the Day» / «Tres palabras del día». Sustituye a «La escalera del día» y «Daily Word Ladder» | Decisión del usuario: nombre en inglés y .com para crecer fuera de España |
| E10 | 2026-12-18 | La web usa Supabase si puede y, si no, sigue en modo local | Que el juego no deje de funcionar por un fallo de red o del CDN |
| E11 | 2026-12-18 | Clasificación de territorios por suma de puntos (50 por terminar + hasta 50 por rapidez), sin mínimo de jugadores; el texto para compartir dice el puesto real y anima a traer gente de la misma provincia | Decisión del usuario: que gane la provincia que más aporte y que los de abajo compartan para remontar. Riesgo: cuentas falsas para sumar puntos (ver pendientes) |
| E12 | 2026-12-18 | Puntos por tramos de tiempo (40 + 20/10/5 por escalera) en lugar de rapidez relativa; clasificación individual por provincia y por país, y puesto propio al terminar | Decisión del usuario: que el sistema se entienda. No se bloquean cuentas múltiples (más tráfico); riesgos anotados: límite de 100 emails/día de Resend y credibilidad del ranking |
| E13 | 2026-12-18 | Páginas legales estáticas (ES/EN) y «Borrar mis datos» para cualquier sesión, también la anónima: `borrar_mi_cuenta()` borra el usuario de Auth (perfil, partidas y entrenos en cascada) y sus eventos, y el juego limpia su almacenamiento local | RGPD (información y supresión) y LSSI (aviso legal) antes de la beta. Los textos son un borrador: falta el titular y la revisión de un abogado |
| E14 | 2026-12-18 | Cuenta sin email: el perfil (nombre y territorio) se guarda sobre la sesión anónima del dispositivo y ya puntúa. Para cambiar de móvil, código de recuperación XXXX-XXXX (se guarda solo su huella; 5 intentos por hora y nombre): `recuperar_cuenta` pasa perfil, partidas, entrenos y eventos a la sesión nueva y borra la antigua | Decisión del usuario: muchos jugadores mayores no tienen email. Menos datos personales y sin límite de Resend. Riesgos: perder la cuenta sin el código; más facilidad para cuentas múltiples (aceptado) |
| E15 | 2026-12-18 | «🔁 Otro intento»: al terminar, el jugador puede repetir las escaleras del día tras un anuncio que elige ver (bonificado de H5 Games Ads en producción). No llama al servidor, no se guarda y no puntúa; se avisa en la tarjeta, en el anuncio, en la barra del juego y al terminar | Propuesta del usuario para más ingresos. No se pueden detectar las cuentas múltiples sin huella digital del dispositivo (consentimiento) y Google no permite forzar anuncios: los bonificados deben ser voluntarios |
| E16 | 2026-12-18 | Calendario secreto: se genera con una semilla secreta (variable `TRIWOD_SEMILLA`, no se guarda), solo se sube a la tabla `retos` y la web no lo lleva; cada escalera la da `empezar()` al empezarla | El repositorio es público: con el calendario dentro, cualquiera podía ver las soluciones de cualquier día |
| E17 | 2026-12-18 | Entrenamiento con el servidor (banco `entreno_retos` y cargas en `entreno_estado`), con escalera generada en el móvil si el servidor no la da | Que las cargas no se salten borrando datos y que no se repitan retos diarios |
| E18 | 2026-12-18 | Revisión manual de las ~4.200 palabras que pueden salir de inicio, fin o solución: fuera de esos puestos (siguen valiendo como paso) palabras delicadas (sexuales, drogas, insultos, grupos étnicos o religiosos), nombres propios, extranjerismos, interjecciones y formas raras (enclíticos, arcaísmos). Listas en `excluir_extremos` de `idiomas.json` | Que el reto del día nunca sea ofensivo ni raro |
| E19 | 2026-12-18 | Alerta de picos de registros en el panel (≥ 10 cuentas nuevas en 24 h en un territorio y más de 5 veces su media), sin bloquear a nadie | Ver cuentas falsas sin estorbar a los jugadores de verdad |
| E20 | 2026-12-18 | Siguen siendo 3 escaleras al día (mínimos de 3, 4 y 5 pasos); la longitud de cada una (4 a 7 letras) sale al azar. Tipos `*-3`, `*-4`, `*-5`; el entrenamiento usa el mismo formato | Decisión del usuario: no cambiar la base del juego (se descartó una versión de 4 escaleras) |
| E21 | 2026-12-18 | Ninguna pareja inicio–fin se repite en el calendario de una edición (1.098 parejas distintas por año) ni coincide con el banco de entrenamiento | Pedido del usuario: que nunca salga dos veces el mismo reto |
| E22 | 2026-12-18 | Diccionarios abiertos por país (el de la RAE y los de otras academias no tienen licencia para copiarlos); palabras cargadas bajo demanda en `palabras/<edición>.<huella>.json`; francés sin tildes | Legalidad y peso de la página |
| E23 | 2026-12-18 | Se abren Francia, Italia, Portugal y Reino Unido (activos) y EE. UU. pasa de beta a activo con clasificación por estados; selector de país en la web | Pedido del usuario: salir a producción ya |
| E8 | 2026-12-17 | Sin comparación de tiempos entre países en el día a día; competiciones internacionales con una edición común | Con retos distintos por país, comparar tiempos no sería justo |
| E24 | 2026-12-19 | Rivales virtuales de lanzamiento: 3 por provincia española (`mercados/rivales/ES.json` → `supabase/rivales.sql`), en tablas propias (`rivales`, `rivales_dia`, `rivales_resultados`). Resultados generados una vez al día al crear el día del país (`dia_de_hoy` → `rivales_preparar`), deterministas, con un modelo de tiempo por nivel, longitud y mínimo de pasos (más forma del día, pasos de más y pistas, con suelo realista) y visibles a «su» hora. Solo salen en la clasificación individual de su provincia, siempre con la etiqueta «🤖 Rival virtual»; no cuentan en `tiempos_dia`, en la clasificación de territorios ni en las métricas, y no generan eventos ni anuncios. Retirada según los jugadores reales recurrentes (≥ 3 retos en 7 días; umbrales 5/10/20 → 2/1/0, configurables en el panel), calculada solo al empezar el día y con histéresis: se retiran al momento, pero solo vuelven tras 14 días seguidos en los que la regla pida más | Pedido del usuario: que nadie compita solo en el lanzamiento sin falsear métricas ni el ranking entre provincias. El modelo de tiempos es una **estimación propia**: hay que calibrarlo con los tiempos reales |
| E25 | 2026-12-19 | Acceso sin contraseña con las passkeys de Supabase Auth (WebAuthn/FIDO2; opción `experimental.passkey` de supabase-js). El invitado se registra (nombre y provincia) y la función Edge `cuenta` le pone un email interno confirmado (`<id>@sin-email.triwod.com`, no recibe correo) para que Supabase le deje guardar passkeys: mismo id, mismo historial. «Protege tu perfil»: varios dispositivos, quitar dispositivos, email de recuperación opcional (verificado al cambiarlo) y entrada por enlace de un solo uso (`signInWithOtp`, sin crear cuentas), que también sirve a navegadores sin passkeys. Lo jugado como invitado en un dispositivo pasa a la cuenta al entrar (`preparar_traspaso`/`traspasar_invitado`). El código de recuperación antiguo sigue para las cuentas de antes | Pedido del usuario (jugadores mayores): nada que recordar ni escribir. Apps futuras: misma cuenta si comparten el RP ID `triwod.com` (iOS: `webcredentials` en `apple-app-site-association` servido en triwod.com sin redirección; Android: `assetlinks.json` y su origen `android:apk-key-hash:` añadido en el panel de Supabase). Limitación: `recuperar_cuenta` (código antiguo) pasa el perfil a otro usuario, así que en una cuenta con passkeys se pierden sus dispositivos y su email |
| E26 | 2026-12-20 | España reinicia el reto a las 9:00 de Madrid (antes 00:00; 8:00 en Canarias). La jornada va de 9:00 a 9:00 y lleva la fecha del día en que empieza. Los rivales aparecen a su hora de reloj habitual dentro de esa jornada (quien suele jugar a las 7:00 sale a las 7:00 del día siguiente) | Decisión del usuario. Se aplicó el 20 a las 10:56, ya pasadas las 9:00, así que el reto del 20 siguió igual y el 21 empieza a las 9:00 |
| E27 | 2026-12-20 | Pantalla inicial nueva, en prueba en `/prueba` (o con `?nuevo`) hasta que el usuario la valide: «¿Cómo se juega?» en tres frases con una escalera de ejemplo animada (letra que cambia en verde), botón grande «Jugar reto de hoy» (el código postal se pide después, solo si hace falta), clasificación de territorios de hoy con datos reales (`clasificacion_en_vivo`, sin rivales; top 3 destacado; 5 filas en móvil y 10 en ordenador) y accesos a Entrenamiento y Mi perfil; dos columnas en ordenador. Fuera de la web el aviso «Beta» y el enlace al panel. El panel pasa a `/admin` (reescritura en `vercel.json`, `noindex`) con email y contraseña (la contraseña se crea con un enlace al email; solo enseña el formulario hasta entrar como administrador; sesión guardada aparte de la del juego) | Pedido del usuario: que se entienda en menos de 10 segundos (personas mayores) y que la competición entre provincias se vea desde el principio. Los datos del panel ya los protegían RLS y `es_admin()`; ahora además no se ve nada sin entrar |
| E28 | 2026-12-20 | La pantalla inicial de E27 pasa a ser la de todos (validada por el usuario); se quita la de antes y `/prueba` redirige a `/` | Decisión del usuario |
| E29 | 2026-12-20 | El estado del reto del día lo manda el servidor también para los invitados: al abrir, al volver a la pestaña y antes de empezar se mira `partidas`; si allí hay escaleras terminadas que este dispositivo no tiene (o lo de aquí no puntúa), se enseña el resultado del servidor y no se deja empezar otra vez. Si el juego está abierto en dos pestañas, la que sigue en la portada pasa sola al resultado cuando la otra termina | Fallo real del 20-12: una jugadora terminó las 3 escaleras en una pestaña y la otra, abierta a la vez, le volvió a ofrecer el reto; esa segunda partida no puntuaba y le tapaba el resultado bueno y el registro |
| E30 | 2026-12-20 | Registro en un paso en la pantalla final: solo «Escribe tu nombre» y «Guardar mi resultado» (el código postal ya se sabe del principio; se pide solo si falta). El nombre se adapta solo al formato de usuario (sin tildes ni espacios: «Mª Carmen García» → @Ma_Carmen_Garcia) y, si ya existe, se le añade un número en vez de pedir otro. La casilla de edad y condiciones se sustituye por el aviso junto al botón («Al guardar confirmas que tienes 14 años o más y aceptas…», 15 en Francia). Mensajes claros cuando las passkeys no están activadas en Supabase (`passkey_disabled`) o el móvil no tiene ningún perfil guardado | Pedido del usuario: su madre no supo registrarse. Conviene que la revisión legal pendiente confirme el aviso junto al botón en lugar de la casilla |
| E31 | 2026-12-21 | En prueba en `/prueba` (`prueba.html`, copia construida de la plantilla; la portada no cambia hasta validarla). Pantalla de juego a la altura justa de la pantalla (`100dvh`): el teclado siempre se ve y, si hay más pasos de los que caben, se desplaza solo la escalera, con la palabra de salida y la de meta fijas arriba y abajo y la fila que se escribe siempre a la vista. El tamaño de casilla se calcula con el hueco real (caben todas las filas previstas si salen de 40 px o más; si no, 5 filas de al menos 34 px). Teclas más grandes y juntas, como en otros juegos de palabras (58 px de alto, 4 px de separación); «Subir» pasa a un ✓ verde y el icono de borrar es más grande. Fuera «Protege tu perfil» (lista de dispositivos, email de recuperación y códigos nuevos): tras guardar el resultado solo se ofrece «Guardar mi perfil con el móvil», y en «Mi perfil» ese mismo botón si en ese dispositivo aún no se guardó. Entrar con email o con un código antiguo sigue funcionando para quien ya los tenía | Pedido del usuario tras probarlo en un móvil: el teclado se escondía con un pequeño scroll y «Protege tu perfil» confundía |
| E32 | 2026-12-21 | Lo de E31 pasa a la portada (validado por el usuario); se quita `prueba.html` y `/prueba` vuelve a redirigir a `/` | Decisión del usuario |
| E33 | 2026-12-22 | Visitas en el panel `/admin`: «en directo» con el canal de presencia de Supabase Realtime `en-linea` (cada pestaña visible del juego se anuncia con su país y si está jugando; clave al azar por carga, no se guarda nada) y, por días (hora de España, 30 días), `metricas_dia()` (solo administradores): visitantes, «solo abren», empiezan, terminan, registros, entrenan, compartidos, por horas de hoy y origen de 7 días; se refresca cada minuto y cuando entra alguien. El juego deja de enviar eventos y de anunciarse si es un robot que se identifica (`navigator.webdriver` o agente de buscador o de vista previa de enlaces) | Pedido del usuario: ver cuántos usuarios entran cada día y en tiempo real. Antes de esto, 31 de 48 «visitantes» eran casi seguro robots |
| E34 | 2026-12-22 | En prueba en `/prueba`: Google Analytics 4 (`G-P4SYEHKYXR`, gtag.js directo, sin Tag Manager) solo tras «Aceptar» en un aviso de cookies propio con «Rechazar» igual de visible; Consent Mode v2 con todo lo de publicidad denegado; cookies de 13 meses como máximo; sin elección no se carga nada; la elección se cambia en «Cookies» al pie (al rechazar se borran las cookies `_ga`). Se envían a GA solo eventos clave (`dia_inicio`, `dia_fin`, `registro`, `compartir`, `entreno_inicio`, `passkey_guardada`). El aviso no sale a los robots ni durante una partida. Políticas de privacidad de los 5 idiomas actualizadas | Pedido del usuario. El código de Tag Manager que dio Analytics se cargaba antes de pedir permiso y necesitaba configurar el contenedor: con el ID `G-` es más simple |
| E35 | 2026-12-22 | El aviso de cookies y Google Analytics de E34 pasan a la portada (decisión del usuario); se quita `prueba.html` y `/prueba` vuelve a redirigir a `/` | Decisión del usuario |
| E36 | 2026-12-22 | Interruptor general `anuncios.activos` (apagado por defecto y en el servidor). Apagado: no hay pausa entre escaleras ni antes del entrenamiento (si alguien se había quedado en una pausa, se salta) y no se ofrece «Otro intento», que es a cambio de un anuncio. Se enciende en el panel («Anuncios activos») cuando AdSense/H5 Games Ads esté funcionando; el resto de ajustes de anuncios se conserva | Pedido del usuario: la pausa «Aquí irá un anuncio» sin anuncio da mala impresión |
| E37 | 2026-12-22 | En prueba (noindex, sin enlazar): páginas de soluciones de días **ya cerrados** en `/soluciones` y `/soluciones/AAAA-MM-DD` (España). Las genera una función de Vercel (`api/soluciones.js`) con la clave pública y dos funciones SQL de solo lectura (`soluciones_dia`, `soluciones_lista`) que no devuelven nunca el día en curso. Muestran el camino más usado en el mínimo de pasos (o uno del diccionario si nadie lo hizo), datos reales agregados y anónimos y la clasificación de provincias. Nada del calendario va al repositorio. Al pasar a la portada: `PUBLICO = true` (solo se indexan días con alguien que terminó), mapa del sitio y enlaces desde el juego | Pedido del usuario tras analizar palabreja.com: SEO a medio plazo y contenido propio para la revisión de AdSense |
| E38 | 2026-12-22 | Las soluciones de E37 pasan a la portada: Google puede indexarlas (los días sin nadie que terminara siguen con noindex), `robots.txt` (fuera `/admin` y `/api/`), mapa del sitio dinámico en `/sitemap.xml` (`api/sitemap.js`: portada, lista y días con alguien que terminó) y enlaces «Soluciones de días anteriores» en el pie y bajo «Soluciones de hoy» (solo España) | Decisión del usuario («Pasar a la portada») |
| E39 | 2026-12-22 | Botón «WhatsApp» (el primero, a todo el ancho) para compartir el resultado: `wa.me/?text=` con el texto y el enlace, en todos los países; se registra como `compartir` con `red: 'whatsapp'`. Probado en `/prueba` y pasado a la portada | Pedido del usuario |
| E40 | 2026-12-29 | En **/prueba** (plan de crecimiento): (1) se empieza a jugar **sin código postal ni registro**; la provincia se pide al terminar (registro final), y sin cuenta la clasificación solo enseña el puesto en el país. El límite de un intento oficial al día y la seguridad del ranking no cambian. Carga más rápida: las palabras del país se piden en paralelo con la conexión a Supabase, `preconnect`/`modulepreload` y caché de un año para `palabras/*` (nombres con hash). (2) Botón **«¿Puedes superar mi tiempo? Reta a un amigo»**: tarjeta PNG 1080×1080 (logo, tiempo, escaleras resueltas, web; nunca palabras) con `navigator.share`, o texto, o WhatsApp; evento `retar`. (3) **Reto de redes** en `/reto` y `/reto/AAAA-MM-DD` (España): una escalera al día independiente de las oficiales, tabla secreta `retos_promo` (sin políticas RLS; se lee solo con `reto_promo()`, que nunca da días futuros) cargada con `generador/promo.py` (palabras comunes del diccionario, distancia mínima verificada con el diccionario completo, sin parejas repetidas ni palabras repetidas en 60 días). Cambia a medianoche (hora de España). No pide registro, no cuenta para la clasificación ni gasta el intento oficial; al terminar invita a «las tres escaleras oficiales de hoy». Eventos `promo_inicio`, `promo_fin`, `promo_a_oficial`. (4) **UTM**: los enlaces compartidos llevan `utm_source`/`utm_medium`; la web guarda el primer origen, lo envía en el evento `sesion` y limpia la dirección. Migración `20261229120000_reto_promo.sql`. **Revertir**: `git revert` del commit y, en la base, `drop function reto_promo, dia_promo, promo_quedan; drop table retos_promo` (los eventos nuevos son inofensivos). |
| E41 | 2026-12-29 | Panel `/admin` → «🚀 Crecimiento»: `metricas_crecimiento()` (solo administradores) cuenta por persona y día (hora de España): visitantes, jugadores (empiezan el oficial) con cuenta / invitados, terminan, reto de redes (visitan / juegan / resuelven / pasan al oficial), compartidos y retos a amigos, vuelven al día siguiente (D1) y a los 7 días (D7), y canal de la primera visita del día (UTM o web de procedencia: TikTok, Instagram, YouTube, Facebook, X, WhatsApp, Google…). Lista de enlaces con UTM por red y aviso si quedan menos de 21 días de reto de redes. Vídeo diario del reto de redes: `herramientas/triwod-video/promo.js` (20 s, 1080×1920, sin música, sin la solución). Migración `20261229130000_metricas_crecimiento.sql`. |
| E42 | 2026-12-30 | España cambia de reto a **las 00:00** (hora de Madrid) en lugar de a las 9:00 (sustituye a E26), igual que el reto de redes: al entrar por la mañana ya está el reto del día. Migración `reinicio_es_medianoche` (solo `paises.hora_reinicio`; `dia_mercado()` y los rivales ya la usan). Textos «a las 9:00» de las páginas de soluciones y del reto de redes cambiados. La imagen diaria de Facebook elige los días por fecha (hace 3 y 4 días) y no por posición. **Revertir**: `update paises set hora_reinicio='09:00' where codigo='ES'` y `git revert`. |
