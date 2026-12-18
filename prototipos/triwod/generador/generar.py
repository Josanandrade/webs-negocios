"""Genera las palabras válidas y los retos diarios de una edición (idioma + país: cada país tiene sus palabras).
Uso: TRIWOD_SEMILLA=<secreto> [TRIWOD_DESDE=AAAA-MM-DD] python3 generar.py <edición> <carpeta de fuentes>
- datos/<edición>.json: palabras válidas y comunes (públicas: van en la web para validar y dar pistas).
- privado/<edición>.json: el calendario de retos (SECRETO: no va en la web ni en el repositorio, que es público;
  solo en la tabla retos de Supabase). La semilla es secreta y no se guarda: el calendario de verdad es el de Supabase.
La configuración (alfabeto, diccionario de la variante, frecuencias, exclusiones, licencias) está en idiomas.json.
- Diccionario Hunspell: formas base (singular, masculino, infinitivo...). Con spylls se aceptan además las formas
  flexionadas (plurales, conjugaciones) que aparecen en la lista de frecuencias y el diccionario reconoce.
- Frecuencias: deciden qué palabras son "comunes". Inicio, fin y solución salen solo de palabras base comunes.
- Se quitan las palabras malsonantes (lista del idioma + LDNOOBW) de todo: no se pueden ni escribir.
Necesita: pip install spylls
"""
import os, sys, json, random, unicodedata, datetime, pathlib
from collections import deque

AQUI = pathlib.Path(__file__).parent
from edicion import cargar
EDICION, FUENTES = sys.argv[1], pathlib.Path(sys.argv[2])
OUT = AQUI / "datos" / f"{EDICION}.json"
PRIV = AQUI / "privado" / f"{EDICION}.json"
SEMILLA = os.environ.get("TRIWOD_SEMILLA") or sys.exit("Falta TRIWOD_SEMILLA (secreta; no la guardes en el repositorio)")
CFG = cargar(EDICION)
DIC, FREQ = str(FUENTES / CFG["hunspell"]), FUENTES / CFG["frecuencias"]
INICIO = datetime.date.fromisoformat(os.environ.get("TRIWOD_DESDE", (datetime.date.today() + datetime.timedelta(days=1)).isoformat()))
DIAS = int(os.environ.get("TRIWOD_DIAS", "365"))
# Tipos de escalera (longitud, pasos mínimos). Cada día se genera una de cada tipo;
# el panel de administración elige cuántas y cuáles se juegan en cada país (p. ej. ["4-3", "4-4", "5-5"]).
RETOS = [(4, 3), (4, 4), (4, 5), (5, 4), (5, 5)]
VENTANA = {4: 100, 5: 160}   # cuántas palabras recientes no se repiten como inicio/fin, por longitud
CONSERVAR = CFG["conservar"]  # letras con tilde/diacrítico que son letras propias (ñ en español)


def norm(w):
    for i, c in enumerate(CONSERVAR):
        w = w.replace(c, chr(i + 1))
    w = "".join(c for c in unicodedata.normalize("NFD", w) if unicodedata.category(c) != "Mn")
    for i, c in enumerate(CONSERVAR):
        w = w.replace(chr(i + 1), c)
    return w


def malsonantes():
    ruta = FUENTES / CFG["malsonantes"]
    return {norm(l.strip().lower()) for l in ruta.read_text(encoding="utf-8").splitlines() if l.strip() and " " not in l.strip()} if ruta.exists() else set()


BLOQUEO = set(CFG["bloqueo"].split())       # no se aceptan ni como paso intermedio
# Lista LDNOOBW: en inglés se quita de todo (ni como paso). En español tiene falsos positivos (asno, trío, orina),
# así que no se usa para generar; validar.py comprueba después que ninguna sale en inicio, fin ni solución.
MALAS = BLOQUEO | malsonantes() if CFG.get("malsonantes_fuera_del_diccionario") else BLOQUEO
BLOQUEO = MALAS
ok = set(CFG["alfabeto"])
acept = {4: set(), 5: set()}
from spylls.hunspell import Dictionary
hun = Dictionary.from_files(DIC)
propios = set()   # palabras que también son nombres propios (Harry, Mick...): válidas, pero no de inicio/fin
for line in open(DIC + ".dic", encoding="utf-8").read().splitlines()[1:]:
    st = line.split("/")[0].strip()
    if not st or st != st.lower():  # fuera nombres propios y siglas
        if st[:1].isupper():
            propios.add(norm(st.lower()))
        continue
    w = norm(st)
    if len(w) in acept and set(w) <= ok and w not in BLOQUEO:
        acept[len(w)].add(w)

base = {n: set(s) for n, s in acept.items()}   # formas base (lemas) del diccionario
rango = {}
for i, line in enumerate(open(FREQ, encoding="utf-8")):
    orig, f = line.split()
    if int(f) < 5:
        break
    w = norm(orig)
    rango.setdefault(w, i)
    if len(w) in acept and set(w) <= ok and w not in BLOQUEO and w not in acept[len(w)] and hun.lookup(orig):
        acept[len(w)].add(w)
EXCLUIR_EXTREMOS = set(CFG["excluir_extremos"].split()) | MALAS
if CFG.get("excluir_nombres_propios"):
    EXCLUIR_EXTREMOS |= propios
comun = {n: {w for w in s if rango.get(w, 10**9) < CFG["comun"] and w not in EXCLUIR_EXTREMOS} for n, s in base.items()}
muy = {n: {w for w in s if rango.get(w, 10**9) < CFG["muy_comun"] and w not in EXCLUIR_EXTREMOS} for n, s in base.items()}


def vecinos(s):
    idx = {}
    for w in s:
        for i in range(len(w)):
            idx.setdefault(w[:i] + "_" + w[i+1:], []).append(w)
    g = {w: set() for w in s}
    for grp in idx.values():
        for a in grp:
            g[a].update(x for x in grp if x != a)
    return g


G = {n: vecinos(s) for n, s in acept.items()}


def bfs(g, a):
    d = {a: 0}; q = deque([a])
    while q:
        x = q.popleft()
        for y in g[x]:
            if y not in d:
                d[y] = d[x] + 1; q.append(y)
    return d


GC = {n: {w: G[n][w] & comun[n] for w in comun[n] if w in G[n]} for n in G}   # grafo solo de palabras comunes


def camino_comun(n, a, b, k):
    """Camino de longitud k de a a b solo por palabras comunes (o None)."""
    gc = GC[n]
    db = bfs(gc, b)
    if db.get(a) != k:
        return None
    p = [a]
    while p[-1] != b:
        p.append(min((y for y in gc[p[-1]] if db.get(y) == db[p[-1]] - 1), key=lambda y: rango.get(y, 10**9)))
    return p


# Cada país juega retos propios: se evitan los retos que las ediciones anteriores del mismo idioma (en el orden de
# idiomas.json) tienen ese mismo día. Así una edición ya publicada nunca cambia al añadir otra.
from edicion import ediciones
OTRAS = {}
for e in ediciones():
    if e == EDICION:
        break
    ruta = AQUI / "privado" / f"{e}.json"
    if e.split("-")[0] == CFG["idioma"] and ruta.exists():
        for dia in json.loads(ruta.read_text(encoding="utf-8"))["dias"]:
            for r in dia["tipos"].values():
                OTRAS.setdefault(dia["fecha"], set()).update({(r["inicio"], r["fin"]), (r["fin"], r["inicio"])})

rnd = random.Random(f"{SEMILLA}:{EDICION}")
usadas, dias = [], []
DIST = {}
for d in range(DIAS):
    fecha = INICIO + datetime.timedelta(days=d)
    retos = {}
    for n, k in RETOS:
      # Si con la ventana completa no sale ningún reto, se reduce (antes repetir una palabra que quedarse sin día).
      for ventana in (VENTANA[n], VENTANA[n] // 2, VENTANA[n] // 4):
        recientes = set([w for w in usadas if len(w) == n][-ventana:])
        cand = sorted(muy[n] - recientes)
        for _ in range(20000 if ventana == VENTANA[n] else 5000):
            a = rnd.choice(cand)
            da = DIST.get((n, a)) or DIST.setdefault((n, a), bfs(G[n], a))   # distancias desde a (no cambian)
            fin = [b for b, v in da.items() if v == k and b in muy[n] and b not in recientes]
            if not fin:
                continue
            b = rnd.choice(sorted(fin))
            if (a, b) in OTRAS.get(fecha.isoformat(), ()):
                continue
            p = camino_comun(n, a, b, k)
            if p:
                retos[f"{n}-{k}"] = ({"inicio": a, "fin": b, "minimo": k, "solucion": p})
                usadas += [a, b]
                break
        else:
            continue
        break
      else:
        raise SystemExit(f"Sin reto para {fecha} longitud {n}")
    dias.append({"n": d + 1, "fecha": fecha.isoformat(), "tipos": retos})

json.dump({"palabras": {str(n): " ".join(sorted(s)) for n, s in acept.items()},
           "comunes": {str(n): " ".join(sorted(s)) for n, s in comun.items()}},  # preferidas para pistas
          open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
PRIV.parent.mkdir(exist_ok=True)
json.dump({"dias": dias}, open(PRIV, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(EDICION, {n: (len(acept[n]), len(base[n]), len(comun[n]), len(muy[n])) for n in acept})
print(f"calendario: {dias[0]['fecha']} … {dias[-1]['fecha']} en {PRIV} (no lo subas al repositorio)")
