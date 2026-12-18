"""Validación automática de las escaleras de un idioma (se ejecuta después de generar.py y antes de cargar datos).
Uso: python3 validar.py <edición> [carpeta de fuentes]   (p. ej. validar.py es-ES ~/fuentes)
Comprueba, día a día y tipo a tipo:
  - que no falta ningún día ni ningún tipo de escalera;
  - que inicio, fin y cada paso de la solución son palabras del diccionario del juego, solo con letras del alfabeto;
  - que cada paso cambia exactamente una letra, sin repetir palabras, y que la solución tiene "minimo" pasos;
  - que NO existe un camino más corto en todo el diccionario (el mínimo anunciado es el real);
  - que inicio, fin y solución no contienen obscenidades (lista del idioma; con la carpeta de fuentes, también LDNOOBW);
  - que inicio y fin son palabras comunes (las que se usan para pistas);
  - que ninguna pareja inicio–fin se repite en todo el calendario (ni al revés ni en otro tipo).
Devuelve código 1 si hay errores.
"""
import sys, json, pathlib, datetime
from collections import deque

AQUI = pathlib.Path(__file__).parent
from edicion import cargar
IDIOMA = sys.argv[1]   # código de la edición, p. ej. es-ES
CFG = cargar(IDIOMA)
D = json.loads((AQUI / "datos" / f"{IDIOMA}.json").read_text(encoding="utf-8"))
D["dias"] = json.loads((AQUI / "privado" / f"{IDIOMA}.json").read_text(encoding="utf-8"))["dias"]
TIPOS = sorted(D["dias"][0]["tipos"])   # "*-3" = cualquier longitud, 3 pasos mínimos; "4-3" = 4 letras
RANGO = {5: (3, 5), 6: (3, 5), 7: (2, 4)}   # el mismo que generar.py
malas = set(CFG.get("obscenas", "").split())
if len(sys.argv) > 2:
    ruta = pathlib.Path(sys.argv[2]) / CFG["malsonantes"]
    malas |= {l.strip().lower() for l in ruta.read_text(encoding="utf-8").splitlines() if l.strip() and " " not in l.strip()}

S = {n: set(D["palabras"][n].split()) for n in D["palabras"]}
C = {n: set(D["comunes"][n].split()) for n in D["comunes"]}
abc = set(CFG["alfabeto"])
err, avisos = [], []
for n, s in S.items():
    raras = [w for w in s if not set(w) <= abc or len(w) != int(n)]
    if raras:
        err.append(f"palabras de {n} letras con caracteres fuera del alfabeto: {raras[:5]}")


def vecinos(w, s):
    return [w[:k] + c + w[k+1:] for k in range(len(w)) for c in abc if c != w[k] and w[:k] + c + w[k+1:] in s]


def distancia(a, b, s):
    d = {a: 0}; q = deque([a])
    while q:
        x = q.popleft()
        if x == b:
            return d[x]
        for y in vecinos(x, s):
            if y not in d:
                d[y] = d[x] + 1; q.append(y)
    return None


dif1 = lambda a, b: len(a) == len(b) and sum(x != y for x, y in zip(a, b)) == 1
parejas = {}
fecha0 = datetime.date.fromisoformat(D["dias"][0]["fecha"])
for i, dia in enumerate(D["dias"]):
    f = dia["fecha"]
    if datetime.date.fromisoformat(f) != fecha0 + datetime.timedelta(days=i):
        err.append(f"{f}: fecha fuera de orden")
    for t in TIPOS:
        r = dia["tipos"].get(t)
        if not r:
            err.append(f"{f} {t}: falta"); continue
        n, k = (t.split("-") + [None])[:2]
        if n == "*":   # cualquier longitud: la de la escalera de ese día
            n = str(len(r["inicio"]))
        a, b, sol, s = r["inicio"], r["fin"], r["solucion"], S[n]
        lo, hi = (int(k), int(k)) if k else RANGO[int(n)]
        if not lo <= r["minimo"] <= hi or len(a) != int(n):
            err.append(f"{f} {t}: mínimo {r['minimo']} o longitud no corresponde al tipo")
        par = frozenset((a, b))
        if par in parejas:
            err.append(f"{f} {t}: la pareja {a}–{b} ya salió el {parejas[par]}")
        parejas[par] = f
        if sol[0] != a or sol[-1] != b or len(sol) != r["minimo"] + 1:
            err.append(f"{f} {t}: la solución no va de {a} a {b} en {r['minimo']} pasos")
        if len(set(sol)) != len(sol):
            err.append(f"{f} {t}: la solución repite palabras")
        for x, y in zip(sol, sol[1:]):
            if not dif1(x, y):
                err.append(f"{f} {t}: paso no válido {x} → {y}")
        fuera = [w for w in sol if w not in s]
        if fuera:
            err.append(f"{f} {t}: palabras fuera del diccionario {fuera}")
        m = [w for w in sol if w in malas]
        if m:
            err.append(f"{f} {t}: palabras malsonantes {m}")
        if a not in C[n] or b not in C[n]:
            avisos.append(f"{f} {t}: inicio o fin no está entre las comunes ({a}, {b})")
        dmin = distancia(a, b, s)
        if dmin != r["minimo"]:
            err.append(f"{f} {t}: el camino más corto real es {dmin}, no {r['minimo']}")

# Cada país juega retos propios: ningún reto puede coincidir el mismo día con otra edición del mismo idioma.
for otra in sorted((AQUI / "privado").glob(CFG["idioma"] + "-??.json")):
    if otra.stem == IDIOMA:
        continue
    O = {d["fecha"]: {frozenset((r["inicio"], r["fin"])) for r in d["tipos"].values()} for d in json.loads(otra.read_text(encoding="utf-8"))["dias"]}
    for dia in D["dias"]:
        iguales = {frozenset((r["inicio"], r["fin"])) for r in dia["tipos"].values()} & O.get(dia["fecha"], set())
        if iguales:
            err.append(f"{dia['fecha']}: mismo reto que {otra.stem} {sorted(iguales)}")

print(f"{IDIOMA}: {len(D['dias'])} días × {len(TIPOS)} tipos ({' '.join(TIPOS)}), {len(parejas)} parejas distintas, {sum(len(s) for s in S.values())} palabras válidas")
for a in avisos[:10]:
    print("  aviso:", a)
for e in err[:50]:
    print("  ERROR:", e)
print("  OK" if not err else f"  {len(err)} errores")
sys.exit(1 if err else 0)
