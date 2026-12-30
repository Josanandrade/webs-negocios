# Vídeo diario de Triwod

Graba, sobre la web publicada (www.triwod.com), una partida del reto de España de un día **ya terminado**. El vídeo termina con el registro del nombre, «tu tiempo cuenta para &lt;provincia&gt;» y la clasificación de provincias de ese día.

## Cómo es de real
- **La web:** la publicada, sin cambios.
- **El reto:** el de ese día. Las palabras de cada escalera son el camino más repetido por los jugadores reales que la hicieron en el mínimo de pasos; si nadie lo consiguió, el más corto del diccionario del juego.
- **El servidor:** una copia local en PostgreSQL con el mismo esquema que producción. Lleva:
  - el reto;
  - las partidas reales completas de ese día, **sin nombres**: territorio, código postal, pasos, pistas y tiempos;
  - los rivales virtuales tal como quedaron ese día;
  - la configuración.
  La partida del vídeo **no llega a la base real**.
- **El jugador del vídeo:** «@Triwod», la cuenta oficial. Juega por una provincia distinta cada día, por turno.
- **Retoques del montaje:** las pausas de pensar se acortan y las escaleras se ven a 1,5×; el reloj del juego marca el tiempo real. Se fuerza el recálculo de la clasificación, que el servidor hace cada 5 minutos, y la recarga de la página no sale en el vídeo. Se añaden rótulos, círculos en los toques y una pantalla final con triwod.com.

## Uso
1. `./preparar.sh`: arranca PostgreSQL con `base.sql.gz`, que lleva el esquema, el diccionario y los rivales, sin calendario ni jugadores. También instala las dependencias.
2. Ejecuta `consulta.sql` en producción (solo lectura; por ejemplo, con el conector de Supabase). Guarda el JSON que devuelve como `datos.json` **fuera del repositorio**, porque lleva las soluciones de ese día.
3. `node grabar.js datos.json SALIDA`, después `node rotulos.js SALIDA AAAA-MM-DD` y por último `python3 montar.py SALIDA`.
4. Revisa `SALIDA/control.png`. El vídeo está en `SALIDA/triwod-video.mp4` (1080 × 1920, H.264, sin sonido).

Nunca se suben al repositorio `datos.json`, los vídeos de días recientes ni nada del calendario.

## Imágenes para grupos de Facebook
`node facebook.js SALIDA` crea `facebook-reto.png` (una escalera para resolver en los comentarios), `facebook-solucion.png` (la solución de la que se publicó el día anterior) y `facebook.json`, todo en 1080 × 1350.
- Solo usa días **ya cerrados**, leídos con la clave pública, igual que www.triwod.com/soluciones: nunca el reto en curso.
- Reto: el de hace 3 días (ya cerrado y distinto del día del vídeo, que enseña sus soluciones). Solución: el de hace 4 días, es decir, el reto publicado el día anterior. Se elige por fecha, así que no depende de la hora a la que cambia el reto.
- La escalera va rotando entre fácil, media y difícil según la fecha. `--reto AAAA-MM-DD:N` y `--solucion AAAA-MM-DD:N` fuerzan otro día y escalera (N = 0, 1 o 2).
- La solución es el camino más usado por los jugadores en el mínimo de pasos o, si nadie lo hizo, uno del diccionario del juego.
- Se publica a mano, en grupos que lo permitan y sin repetir lo mismo en muchos a la vez.

## Vídeo del reto de redes (E40)

```bash
node promo.js SALIDA                 # reto de redes de hoy (lo pide a www.triwod.com)
node promo.js SALIDA 2027-01-05      # el de un día pasado (los futuros no se pueden leer)
node promo.js SALIDA 2027-01-05 heno gato 4   # con palabras dadas (ejemplos o preparar días)
```

Genera `triwod-reto-FECHA.mp4` (20 s, 1080×1920, H.264, pista de audio en silencio para que las redes lo acepten),
`portada.jpg`, `control.png` (un fotograma de cada escena, para revisar), `texto.txt` (texto para publicar) y
`promo.json`. Escenas: 0–3 s gancho · 3–8 s ejemplo GATO→PERO con la letra que cambia en verde · 8–15 s el reto con
las casillas vacías (nunca la solución) · 15–20 s «Juega gratis en TRIWOD.COM/RETO». Tarda unos 30 s. Gratis:
Playwright + FFmpeg, letra Rubik/Nunito de Google Fonts. Los vídeos no se suben al repositorio.

Calendario del reto de redes: `prototipos/triwod/generador/promo.py DESDE DIAS SALIDA.sql [EXCLUIR.json] [USADOS.json]`
(el SQL resultante se carga en Supabase y no se guarda en el repositorio).
