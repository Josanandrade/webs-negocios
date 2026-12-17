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

Pendiente antes de lanzar: revisar la lista de palabras a mano, confirmar las licencias de los datos, cuentas con código postal, cronómetro en servidor, clasificación real (Supabase) y la solicitud de H5 Games Ads.
