"""Escaleras para Triwod LIVE (E45): reserva propia de escaleras para los directos, separada de los retos oficiales.
Uso: python3 live.py SALIDA.sql [POR_TIPO]
- Genera, para español (es-ES) e inglés (en-US), escaleras de tres dificultades y escribe el INSERT para
  public.live_pool. POR_TIPO (por defecto 120) es cuántas por cada tipo de letras-pasos.
- No conoce el calendario oficial (que es secreto): las que coincidan con un reto oficial de hoy o futuro, o con un
  reto de redes futuro, se descartan EN EL SERVIDOR al ir a usarlas (live_siguiente), sin enseñarlas nunca.
- Cada escalera se comprueba aquí con el diccionario completo del juego: el mínimo de pasos es exacto y hay un camino
  de ese mínimo solo con palabras comunes (las mismas que usa la web para pistas), así que siempre tiene solución.
- SALIDA.sql va fuera del repositorio (no es secreta, pero no hace falta versionarla).
"""
import sys, json, random, pathlib
from collections import deque

AQUI = pathlib.Path(__file__).parent
SALIDA = pathlib.Path(sys.argv[1]); POR_TIPO = int(sys.argv[2]) if len(sys.argv) > 2 else 120
TIPOS = {"facil": [(4, 3)], "media": [(4, 4), (5, 3)], "dificil": [(5, 4), (5, 5), (6, 4)]}
NO = {"es": set("""pajero pajera paja polla coño puta puto culo teta tetas pene nabo chocho zorra guarra guarro mierda
joder follar pedo caca cagar mear verga tanga porno sexo nazi droga ano matar muerte morir muere muerto muerta bomba
moro mora gueto judio judia homo mania""".split()),
      "en": set("""damn hell crap piss shit fuck dick cock cunt tits boob boobs anus anal porn sexy slut whore nazi rape
kill dead death dies bomb drug drugs gun guns nude""".split())}
# Además, nada que contenga estas raíces (se descartan de más palabras de las necesarias; es a propósito: va en directo).
RAICES = {"es": "put cul pij coñ poll pajer jod foll cag mierd verg porn sex mam tet",
          "en": "fuck shit cunt dick cock fart piss porn slut whore nigg fag bitch wank twat turd poop barf hump boob tit butt sex rap kill nud gay homo pee crap damn hell"}


def vale(w, idi):
    return w not in NO[idi] and not any(r in w for r in RAICES[idi].split())


def grafo(S):
    idx = {}
    for w in S:
        for i in range(len(w)):
            idx.setdefault(w[:i] + "_" + w[i + 1:], []).append(w)
    g = {w: set() for w in S}
    for grp in idx.values():
        for a in grp:
            g[a].update(x for x in grp if x != a)
    return g


def bfs(g, a, tope):
    dist = {a: 0}; q = deque([a])
    while q:
        x = q.popleft()
        if dist[x] == tope:
            continue
        for y in g[x]:
            if y not in dist:
                dist[y] = dist[x] + 1; q.append(y)
    return dist


rnd = random.Random()
filas = []
for ed, idi in (("es-ES", "es"), ("en-US", "en")):
    d = json.loads(next((AQUI.parent / "palabras").glob(f"{ed}.*.json")).read_text(encoding="utf-8"))
    for dif, tipos in TIPOS.items():
        for n, k in tipos:
            S = set(d["palabras"][str(n)].split()); C = {w for w in set(d["comunes"][str(n)].split()) & S if vale(w, idi)}
            G, GC = grafo(S), grafo(C)
            inicios = sorted(C); rnd.shuffle(inicios)
            vistas, hechas = set(), 0
            for a in inicios:
                da, dca = bfs(G, a, k), bfs(GC, a, k)
                cand = [b for b, v in da.items() if v == k and dca.get(b) == k]
                rnd.shuffle(cand)
                for b in cand[:2]:   # como mucho 2 por palabra de inicio, para que haya variedad
                    if frozenset((a, b)) in vistas:
                        continue
                    vistas.add(frozenset((a, b))); filas.append((ed, dif, a, b, k)); hechas += 1
                if hechas >= POR_TIPO:
                    break
            print(f"{ed} {dif} {n}-{k}: {hechas}")
SALIDA.write_text("insert into public.live_pool (edicion, dificultad, inicio, fin, minimo) values\n" +
                  ",\n".join(f"('{e}', '{f}', '{a}', '{b}', {k})" for e, f, a, b, k in filas) +
                  "\non conflict do nothing;\n", encoding="utf-8")
print(f"{len(filas)} escaleras → {SALIDA}")
