#!/usr/bin/env python3
"""Monta el vídeo vertical (1080 × 1920, 30 fps, H.264) a partir de los fotogramas de grabar.js.
Uso: python3 montar.py carpeta_salida
Empieza en la primera escalera, acorta las pausas de pensar (el reloj del juego sigue con el tiempo real),
pone los rótulos de rotulos.js y termina con la pantalla de triwod.com."""
import json, subprocess, sys
from pathlib import Path

OUT = Path(sys.argv[1] if len(sys.argv) > 1 else 'salida')
d = json.loads((OUT / 'frames.json').read_text())
fr, cortes, m = d['frames'], d['cortes'], d['marcas']
ini = m['escalera1'] - 0.3

VEL = 1.5   # las escaleras (de la primera tecla al final) se ven a 1,5×; el resto, a velocidad normal
def dentro(t): return any(a <= t < b for a, b in cortes)
def bruto(t): return t - ini - sum(max(0, min(b, t) - a) for a, b in cortes if a < t and a >= ini)
FIN_JUEGO = bruto(m['final'])
def salida(t):
    x = bruto(t)
    return x / VEL if x <= FIN_JUEGO else FIN_JUEGO / VEL + (x - FIN_JUEGO)

kept = [(n, salida(t)) for n, t in fr if t >= ini and not dentro(t)]
with open(OUT / 'lista.txt', 'w') as f:
    for i, (n, t) in enumerate(kept):
        nxt = kept[i + 1][1] if i + 1 < len(kept) else t + 0.06
        f.write(f"file 'fr/{n}'\nduration {max(0.001, nxt - t):.4f}\n")
    f.write("file 'cierre.jpg'\nduration 2.8\nfile 'cierre.jpg'\n")
fin = kept[-1][1]
ventanas = {'gancho': (0, 3.8), 'registro': (salida(m['registro']), salida(m['guardado'])), 'clasificacion': (salida(m['clasificacion']) + 0.3, fin)}
entradas, filtros, prev = [], [], '[0:v]fps=30[v0]'
filtros.append(prev)
for i, (k, (a, b)) in enumerate(ventanas.items(), 1):
    entradas += ['-i', str(OUT / f'{k}.png')]
    filtros.append(f"[v{i-1}][{i}:v]overlay=0:H-h-40:enable='between(t,{a:.2f},{b:.2f})'[v{i}]")
filtros.append(f'[v{len(ventanas)}]format=yuv420p[v]')
mp4 = OUT / 'triwod-video.mp4'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(OUT / 'lista.txt'), *entradas,
                '-filter_complex', ';'.join(filtros), '-map', '[v]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18',
                '-movflags', '+faststart', str(mp4)], check=True)
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(mp4)], capture_output=True, text=True).stdout)
# Fotogramas de control para revisar el vídeo sin verlo entero.
fotos = []
for k, t in [('escalera1', 1.0), ('final', salida(m['final']) + 1), ('registro', salida(m['registro']) + 1.5), ('guardado', salida(m['guardado']) + 1), ('cuenta', salida(m['cuenta']) + 0.5), ('clasificacion', fin - 0.3), ('cierre', dur - 1)]:
    f = OUT / f'control_{k}.png'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', str(mp4), '-frames:v', '1', '-vf', 'scale=360:-1', str(f)], check=True); fotos.append(str(f))
subprocess.run(['python3', '-c', f'''
from PIL import Image
ims=[Image.open(x) for x in {fotos!r}]
o=Image.new("RGB",(sum(i.width for i in ims)+10*len(ims),ims[0].height),"white");x=0
for i in ims: o.paste(i,(x,0)); x+=i.width+10
o.save("{OUT / 'control.png'}")'''], check=True)
print(json.dumps({'video': str(mp4), 'duracion_s': round(dur, 1), 'control': str(OUT / 'control.png')}))
