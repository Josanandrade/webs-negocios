# Arquitectura internacional

Una sola plataforma (una web, un código, una base de datos) para todos los países e idiomas. Se lanza por países: España primero (activo), Estados Unidos en beta, y el resto se activa desde el panel cuando tenga su ficha.

## Tres conceptos

| Concepto | Qué decide | Dónde vive |
|---|---|---|
| **Idioma** (`es`, `en`) | Diccionario, retos diarios, banco de entrenamiento, teclado y textos | `generador/idiomas.json` + `generador/datos/<idioma>.json` → tablas `idiomas`, `palabras`, `retos`, `entreno_retos` |
| **País** (`ES`, `US`) | Estado del lanzamiento (oculto/beta/activo), zona horaria y hora de reinicio, sistema de códigos postales, división que compite, configuración propia | `mercados/ajustes/XX.json` → `mercados/paises/XX.json` → tablas `paises`, `territorio_grupos`, `territorios` |
| **Territorio** | La unidad que compite (provincia, estado, departamento, condado...) y su grupo opcional para filtrar (CCAA, región censal...) | Dentro de la ficha del país |

**País e idioma son independientes.** Todos los países que juegan en español comparten los retos en español; un jugador de Estados Unidos puede jugar en inglés o en español. La clasificación se calcula por (país, idioma), y la clasificación entre países por idioma, para que la comparación sea siempre con las mismas palabras.

El selector de país e idioma (botón con la bandera) se puede cambiar en cualquier momento. La primera vez se deduce de `?pais=`/`?idioma=` en la URL, de la elección guardada o del idioma del navegador.

## Día, reinicio y participación oficial

- Cada país tiene su zona horaria (IANA) y su hora de reinicio (configurable en el panel). El reto del día es el de la fecha local contando desde esa hora (`dia_mercado()`); `proximo_reinicio()` da la hora exacta del cambio.
- Estados Unidos usa una sola hora para todo el país (00:00 de Nueva York) para que el estado de Hawái y el de Maine compitan con el mismo reto: es una decisión de producto que se puede cambiar en el panel.
- **Una única participación oficial al día**: con cuenta, solo se puntúa en el país de la cuenta; tampoco se puede jugar el reto en un segundo país en las 20 h siguientes, ni cambiar de idioma a mitad del día. En otro país se puede jugar, pero sin puntuar.
- **Modo entrenamiento**: escaleras de un banco aparte por idioma, que nunca coinciden con las del calendario y no cuentan para ninguna clasificación.

## Registro y antitrampas

- Registro único (Supabase Auth) con un país y un territorio. En los países con CP → división automático, el territorio se deduce del código postal (el patrón con el prefijo más largo gana); en el resto se elige de una lista y el CP solo se valida.
- El reloj es el del servidor (`empezar` / `terminar`), cada paso se valida contra el diccionario del idioma y la partida queda marcada como sospechosa si va más rápido que `antitrampas.ms_min_paso` por paso: no entra en las clasificaciones. El país y el territorio solo se cambian una vez cada `antitrampas.dias_cambio_territorio` días. `revisar_trampas()` lista las partidas sospechosas y los dispositivos compartidos.
- Solo puntúan las cuentas con email confirmado que terminan todas las escaleras del día.

## Clasificaciones

- **Individual**: `clasificacion_jugadores(pais, idioma, fecha, territorio)`.
- **Territorial**: `clasificacion_territorios(...)` (mediana del tiempo total; con un mínimo de jugadores, configurable por país) y `clasificacion_en_vivo(pais, idioma, grupo)`, que es la que consulta la web y se recalcula como mucho cada `ranking.refresco_min` minutos. `victorias()` para la semana y el mes.
- **Nacional / internacional**: `clasificacion_paises(idioma, fecha, paises)` compara países que juegan el mismo idioma. La tabla `competiciones` está preparada para torneos entre países (sin uso todavía).

## Configuración y panel

- Configuración global (`config`) + lo que cada país sobrescribe (`paises.config`) + experimentos A/B (que pueden limitarse a unos países y no pueden tocar lo que afecta a la clasificación).
- El panel (`admin.html`) permite: activar, ocultar o poner en beta cada país; cambiar su hora de reinicio y su mínimo de jugadores; experimentos por país; métricas por país, idioma y variante.
- Métricas en producción: `metricas(desde, hasta, pais, experimento)` y `retencion(...)` dan usuarios, sesiones, días completados, entrenamientos, duración, impresiones de anuncios, ingresos (importados del informe de AdSense por país y día, tabla `ingresos`) y RPM, y retención D1/D7, todo por país.

## Añadir un país con un idioma que ya existe (≈ 30–60 min de una persona)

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
4. En el panel, poner el país en **beta**, probarlo y luego en **activo**.

No hay que tocar el código del juego ni de la base de datos.

## Añadir un idioma (≈ 1 día, la mayor parte revisando palabras)

1. Elegir un diccionario Hunspell con licencia que permita el uso comercial y una lista de frecuencias; añadir el bloque del idioma a `generador/idiomas.json` (alfabeto, teclado, letras que se conservan como la ñ, umbrales de palabras comunes, licencias).
2. Generar, validar y crear la semilla:
```bash
python3 generador/generar.py fr ~/fuentes
python3 generador/validar.py fr ~/fuentes
python3 generador/semilla_sql.py fr
```
3. Añadir los textos del idioma a la tabla `T` de `plantilla.html` y revisar a mano una muestra de las palabras de inicio y fin.

`validar.py` comprueba cada día: que no falta ninguno, que cada paso cambia una letra y es palabra del diccionario, que el mínimo anunciado es el real (búsqueda en todo el diccionario) y que no aparecen palabras malsonantes.

## Licencias de los datos de idioma

| Idioma | Diccionario | Frecuencias | Malsonantes |
|---|---|---|---|
| es | RLA-ES es_ES (Hunspell; triple licencia GPL/LGPL/MPL 1.1, se usa la MPL) | hermitdave/FrequencyWords (CC BY-SA 4.0) | lista propia + LDNOOBW (CC BY 4.0) solo como control en `validar.py` |
| en | SCOWL en_US (Hunspell, licencia permisiva tipo MIT/BSD) | hermitdave/FrequencyWords (CC BY-SA 4.0) | lista propia + LDNOOBW (CC BY 4.0), quitadas del diccionario |

La lista de frecuencias exige atribución (y, si se publica la lista derivada, compartirla con la misma licencia): hay que citarla en los créditos de la web. Conviene una revisión legal antes de lanzar.

## Decisiones

| # | Fecha | Decisión | Motivo |
|---|---|---|---|
| E1 | 2026-12-17 | Idioma y país separados; retos por idioma, clasificaciones por (país, idioma) | Un diccionario sirve a 20 países; un país puede tener varios idiomas |
| E2 | 2026-12-17 | Países y territorios como datos (fichas generadas de fuentes públicas), no como código | Abrir un país es cargar una ficha y activarlo en el panel |
| E3 | 2026-12-17 | ES compite por provincia (filtro por CCAA); US por estado (filtro por región censal) | Ver `PAISES.md` |
| E4 | 2026-12-17 | US en beta, con reinicio único a las 00:00 de Nueva York y retos en inglés y español | Todo el país con el mismo reto; mercado hispano de EE. UU. |
| E5 | 2026-12-17 | Una participación oficial al día por cuenta, solo en su país | Evitar jugar el reto dos veces cambiando de país |
| E6 | 2026-12-17 | En inglés se quitan del diccionario las palabras de la lista LDNOOBW; en español no (falsos positivos: asno, trío, orina) y solo se vigilan en la validación | Evitar palabras ofensivas sin vaciar el español |
| E7 | 2026-12-17 | Marca en inglés provisional ("Daily Word Ladder") | Pendiente de decidir nombre y dominio |
