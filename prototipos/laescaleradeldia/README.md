# La escalera del día (prototipo)

Juego diario: 3 escaleras de palabras (cambia una letra en cada paso), un cronómetro.
Entre escalera y escalera hay una pausa reservada para un anuncio corto (H5 Games Ads, `adBreak()`), que hay que solicitar a Google aparte.

- `index.html`: el juego completo en un solo archivo (se abre en cualquier navegador).
- `plantilla.html`: el código fuente del juego; `index.html` se genera a partir de ella.
- `generador/generar.py`: crea las escaleras de 120 días (`datos.json`) a partir del diccionario es_ES (LibreOffice/RLA-ES, Hunspell) y de la lista de frecuencias hermitdave/FrequencyWords (MIT). Necesita `pip install spylls`.
- `generador/construir.py`: mete `datos.json` en `plantilla.html` y escribe `index.html`.

```
python3 generador/generar.py ruta/es_ES ruta/es_full.txt generador/datos.json
python3 generador/construir.py
```

## Cuentas y clasificación (Supabase)

Decisión: se juega sin cuenta; al terminar la primera partida se ofrece registrarse (usuario, email y código postal, o Google) para que el tiempo cuente para la provincia.

- `supabase/migrations/20261217000000_escalera.sql`: tablas y funciones. Probado en un PostgreSQL 16 local con un `auth` simulado.
  - Todo jugador tiene sesión: quien no se registra juega como usuario anónimo de Supabase. Al registrarse se le añade el email a ese mismo usuario, así que la partida que acaba de jugar pasa a ser suya.
  - `empezar(idx)`: entrega las palabras de la escalera solo al pulsar Empezar y apunta la hora en el servidor. La 2.ª y la 3.ª solo se entregan con la anterior terminada; recargar no reinicia el reloj.
  - `pedir_pista(idx)`: suma la pista (+30 s) en el servidor.
  - `terminar(idx, pasos)`: comprueba cada paso (una letra, palabra del diccionario, sin repetir, llega al final) y calcula el tiempo con el reloj del servidor. Una sola partida por cuenta y día.
  - `guardar_perfil(usuario, cp)`: usuario único; el código postal solo cambia una vez cada 30 días.
  - `clasificacion_provincias(fecha)`: mediana del tiempo total por provincia, con un mínimo de jugadores (15 por defecto). Solo cuentan cuentas con email confirmado que terminan las 3 escaleras.
  - `clasificacion_jugadores(fecha, provincia)` y `victorias(desde, hasta)` para el ranking individual y las victorias semanales y mensuales.
- `generador/semilla_sql.py`: crea `supabase/seed.sql` (palabras y retos) desde `datos.json`.

En el prototipo (`index.html`) el registro es simulado y se guarda solo en el navegador.

Pendiente antes de lanzar: revisar la lista de palabras a mano, confirmar las licencias de los datos, cuentas con código postal, cronómetro en servidor, clasificación real (Supabase) y la solicitud de H5 Games Ads.
