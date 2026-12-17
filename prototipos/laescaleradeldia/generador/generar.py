"""Genera las palabras válidas y los retos diarios de La Escalera del Día.
Uso: python3 generar.py <ruta/es_ES (sin extensión)> <es_full.txt> <salida.json>
- Diccionario: RLA-ES / LibreOffice es_ES (formas base: singular, masculino, infinitivo).
- Frecuencias: hermitdave/FrequencyWords es_full (MIT). Sirven para (a) aceptar formas flexionadas reales
  (plurales, conjugaciones) que el diccionario valida con spylls, y (b) decidir qué palabras son "comunes".
- Se aceptan todas las palabras válidas; las de inicio/fin y la solución salen solo de palabras base comunes.
"""
import sys, json, random, unicodedata, datetime
from collections import deque

DIC, FREQ, OUT = sys.argv[1:4]
INICIO = datetime.date(2026, 12, 17)   # reto nº 1
DIAS = 120
# Tipos de escalera (longitud, pasos mínimos). Cada día se genera una escalera de cada tipo;
# el panel de administración elige cuántas y cuáles se juegan (p. ej. ["4-3", "4-4", "5-5"]).
RETOS = [(4, 3), (4, 4), (4, 5), (5, 4), (5, 5)]
VENTANA = {4: 100, 5: 160}   # cuántas palabras recientes no se repiten como inicio/fin, por longitud
BLOQUEO = set("puta puto puta coño pene culo joder polla nazi nazis teta tetas caca pedo mear pis follar ojete ano anal sexo cagar zorra porno mamar verga cipote chocho".split())

def norm(w):
    w = w.replace("ñ", "\0")
    w = "".join(c for c in unicodedata.normalize("NFD", w) if unicodedata.category(c) != "Mn")
    return w.replace("\0", "ñ")

ok = set("abcdefghijklmnopqrstuvwxyzñ")
acept = {4: set(), 5: set()}
from spylls.hunspell import Dictionary
hun = Dictionary.from_files(DIC)
for line in open(DIC + ".dic", encoding="utf-8").read().splitlines()[1:]:
    st = line.split("/")[0].strip()
    if not st or st != st.lower():  # fuera nombres propios y siglas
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
EXCLUIR_EXTREMOS = set("""
    alla alli aqui caca coño culo daba dale dame dara dare date dean debe deja dejo deme dije dile dilo dime dira
    dire eran eras eres esta este esto ello grey hall haya hice hizo hubo iban ibas iran iras iria irme irse irte jane
    juan juro lady lord luis mear miss nazi paul pene pude pudo puta puto rita sean seas sera sere sexo sexy show sida
    sido sois srta troy vais vaya veis vete york yang boom rock tour test golf chef chip film jazz cuan unas unos coja
    andan andas canta carla colin corea dados damos dando danos daran daras daria darle darme darse darte demos denme
    diana diego diera diles dimos dinos diran diras diria diste entro estan estas esten estes estoy fuera fuese gatos
    grant green habia habra habre hayan hayas hazlo hazme hazte henry irnos joder jorge juega lados llega lleva manda
    maria marta meses niego pares patas pelos podia podra podre polis polla porno pueda puede puedo queda quedo quita
    quito ratas romeo salga salio seran seras serlo simon solia suele tenia vamos vayan vayas vendi vendo venia verga
    verme yendo zorra huele huelo cuida""".split())
comun = {n: {w for w in s if rango.get(w, 10**9) < 25000 and w not in EXCLUIR_EXTREMOS} for n, s in base.items()}
muy = {n: {w for w in s if rango.get(w, 10**9) < 8000 and w not in EXCLUIR_EXTREMOS} for n, s in base.items()}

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

rnd = random.Random(20261217)
usadas, dias = [], []
for d in range(DIAS):
    fecha = INICIO + datetime.timedelta(days=d)
    retos = {}
    for n, k in RETOS:
        recientes = set([w for w in usadas if len(w) == n][-VENTANA[n]:])
        cand = sorted(muy[n] - recientes)
        for _ in range(20000):
            a = rnd.choice(cand)
            da = bfs(G[n], a)
            fin = [b for b, v in da.items() if v == k and b in muy[n] and b not in recientes]
            if not fin:
                continue
            b = rnd.choice(sorted(fin))
            p = camino_comun(n, a, b, k)
            if p:
                retos[f"{n}-{k}"] = ({"inicio": a, "fin": b, "minimo": k, "solucion": p})
                usadas += [a, b]
                break
        else:
            raise SystemExit(f"Sin reto para {fecha} longitud {n}")
    dias.append({"n": d + 1, "fecha": fecha.isoformat(), "tipos": retos})

json.dump({"palabras": {str(n): " ".join(sorted(s)) for n, s in acept.items()},
           "comunes": {str(n): " ".join(sorted(s)) for n, s in comun.items()},  # preferidas para pistas
           "dias": dias}, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print({n: (len(acept[n]), len(base[n]), len(comun[n]), len(muy[n])) for n in acept})
for x in dias[:3]:
    print(x["fecha"], {t: " > ".join(r["solucion"]) for t, r in x["tipos"].items()})
