# La escalera del día (prototipo)

Juego diario: 3 escaleras de palabras (cambia una letra en cada paso), un cronómetro.
Entre escalera y escalera hay una pausa reservada para un anuncio corto (H5 Games Ads, `adBreak()`), que hay que solicitar a Google aparte.

- `index.html`: el juego completo en un solo archivo (se abre en cualquier navegador).
- `admin.html`: panel de administración (prototipo): escaleras del día, penalizaciones, posiciones de anuncios, entrenamiento (cada X horas u horas fijas, cuántas, máximo), experimentos A/B y métricas. En el prototipo guarda la configuración en el navegador; en producción, en Supabase.
- `plantilla.html`: el código fuente del juego; `index.html` se genera a partir de ella.
- `generador/generar.py`: crea las escaleras de 120 días (`datos.json`) a partir del diccionario es_ES (LibreOffice/RLA-ES, Hunspell) y de la lista de frecuencias hermitdave/FrequencyWords (MIT). Necesita `pip install spylls`.
- `generador/construir.py`: mete `datos.json` en `plantilla.html` y escribe `index.html`.

```
python3 generador/generar.py ruta/es_ES ruta/es_full.txt generador/datos.json
python3 generador/construir.py
```

## Entrenamiento y configuración

- Modo entrenamiento: escaleras extra que no cuentan para el ranking, con un límite que se recarga (cada X horas o a horas fijas). Nunca usa escaleras del calendario diario. Antes de cada una puede ir una pausa publicitaria.
- Todo lo ajustable vive en una configuración (`config` en Supabase) que el juego descarga al abrirse: cambiarla no requiere tocar código ni desplegar. Los cambios en las escaleras del día se aplican al día siguiente (la tabla `dias` congela la del día en curso).
- Experimentos A/B (`experimentos`): cada jugador cae siempre en la misma variante (hash de su id). Un experimento no puede cambiar lo que afecta a la clasificación (escaleras, penalizaciones, ranking).
- Métricas (`eventos`, `metricas()`, `retencion()`): usuarios, sesiones por usuario, días completados, entrenamientos, duración media, anuncios mostrados y retención D1/D7, por variante. Los ingresos se importan a `ingresos` desde el informe de AdSense.

## Cuentas y clasificación (Supabase)

Decisión: se juega sin cuenta; al terminar la primera partida se ofrece registrarse (usuario, email y código postal, o Google) para que el tiempo cuente para la provincia.

- `supabase/migrations/20261217000000_escalera.sql`: tablas y funciones. Probado en un PostgreSQL 16 local con un `auth` simulado.
  - Todo jugador tiene sesión: quien no se registra juega como usuario anónimo de Supabase. Al registrarse se le añade el email a ese mismo usuario, así que la partida que acaba de jugar pasa a ser suya.
  - `empezar(idx)`: entrega las palabras de la escalera solo al pulsar Empezar y apunta la hora en el servidor. La 2.ª y la 3.ª solo se entregan con la anterior terminada; recargar no reinicia el reloj.
  - `pedir_pista(idx)`: suma la pista (+30 s) en el servidor.
  - `terminar(idx, pasos)`: comprueba cada paso (una letra, palabra del diccionario, sin repetir, llega al final) y calcula el tiempo con el reloj del servidor. Una sola partida por cuenta y día.
  - `guardar_perfil(usuario, cp)`: usuario único; el código postal solo cambia una vez cada 30 días.
  - `clasificacion_provincias(fecha)`: mediana del tiempo total por provincia, con un mínimo de jugadores (15 por defecto). Solo cuentan cuentas con email confirmado que terminan las 3 escaleras.
  - `clasificacion_en_vivo(ccaa)`: la que ve la web. Clasificación de hoy de toda España o de una comunidad autónoma (tabla `provincias` con su CCAA). Se guarda una copia y se recalcula como mucho cada `ranking.refresco_min` minutos (configurable), para aguantar miles de consultas.
  - `clasificacion_jugadores(fecha, provincia)` y `victorias(desde, hasta, minimo, ccaa)` (máx. 2 meses por consulta) para el ranking individual y las victorias semanales y mensuales.
- `generador/semilla_sql.py`: crea `supabase/seed.sql` (palabras y retos) desde `datos.json`.

En el prototipo (`index.html`) el registro es simulado y se guarda solo en el navegador.

Pendiente antes de lanzar: revisar la lista de palabras a mano, confirmar las licencias de los datos, cuentas con código postal, cronómetro en servidor, clasificación real (Supabase) y la solicitud de H5 Games Ads.

## Supabase

Proyecto `laescaleradeldia` (región eu-west-3, París) creado con la migración aplicada. Pendiente:
- Cargar `supabase/seed.sql` (palabras, retos y banco de entrenamiento): en el editor SQL de Supabase o con `supabase db push` + `psql`.
- Activar el acceso anónimo (Authentication → Sign In / Providers → Anonymous) y el login con email (enlace mágico) y Google.
- Añadir tu usuario a la tabla `admins` para poder usar el panel.
