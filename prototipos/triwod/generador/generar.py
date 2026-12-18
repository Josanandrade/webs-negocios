"""Genera las palabras válidas y los retos diarios de una edición (idioma + país: cada país tiene sus palabras).
Uso: TRIWOD_SEMILLA=<secreto> [TRIWOD_DESDE=AAAA-MM-DD] [TRIWOD_DIAS=365] python3 generar.py <edición> <carpeta de fuentes>
     TRIWOD_ANALIZAR=1 python3 generar.py <edición> <fuentes>   → cuántas parejas posibles hay de cada tipo (no escribe nada)
- datos/<edición>.json: palabras válidas y comunes de 4 a 7 letras (públicas: la web las usa para validar y dar pistas).
- privado/<edición>.json: el calendario de retos (SECRETO: no va en la web ni en el repositorio, que es público;
  solo en la tabla retos de Supabase). La semilla es secreta y no se guarda: el calendario de verdad es el de Supabase.
Reglas:
- Vale como paso toda palabra del diccionario oficial abierto de la variante (Hunspell), sea cual sea su significado,
  más las formas flexionadas (plurales, conjugaciones) que aparecen en la lista de frecuencias y el diccionario reconoce.
- Inicio, fin y solución salen de palabras base comunes (lista de frecuencias). Ahí no entran: nombres propios,
  extranjerismos y formas raras (excluir_extremos) ni obscenidades (lista del idioma + LDNOOBW), por las normas de las
  redes de anuncios y porque el reto del día lo ve todo el mundo.
- Una pareja inicio–fin no se repite nunca en el calendario (ni al revés, ni en otro tipo); una palabra sí puede volver
  con otra pareja, pero no antes de VENTANA retos de su longitud.
Necesita: pip install spylls
"""
import os, sys, json, random, unicodedata, datetime, pathlib
from collections import deque

AQUI = pathlib.Path(__file__).parent
from edicion import cargar
EDICION, FUENTES = sys.argv[1], pathlib.Path(sys.argv[2])
OUT = AQUI / "datos" / f"{EDICION}.json"
PRIV = AQUI / "privado" / f"{EDICION}.json"
ANALIZAR = bool(os.environ.get("TRIWOD_ANALIZAR"))
SEMILLA = os.environ.get("TRIWOD_SEMILLA") or ("analisis" if ANALIZAR else sys.exit("Falta TRIWOD_SEMILLA (secreta; no la guardes en el repositorio)"))
CFG = cargar(EDICION)
DIC, FREQ = str(FUENTES / CFG["hunspell"]), FUENTES / CFG["frecuencias"]
INICIO = datetime.date.fromisoformat(os.environ.get("TRIWOD_DESDE", (datetime.date.today() + datetime.timedelta(days=1)).isoformat()))
DIAS = int(os.environ.get("TRIWOD_DIAS", "365"))
LONG = (4, 5, 6, 7)
# Tipos de escalera. "4-3" = 4 letras y 3 pasos mínimos. "6" = 6 letras y un mínimo que cambia cada día dentro de
# RANGO (las palabras largas tienen pocas escaleras posibles: con un mínimo fijo no llegarían para un año sin repetir).
# Cada día se genera uno de cada tipo; el panel de administración elige cuáles se juegan (p. ej. ["4-3","5-4","6","7"]).
RETOS = [tuple(map(int, t.split("-"))) if "-" in t else (int(t), None) for t in CFG.get("tipos", "4-3 4-4 5 6 7").split()]
RANGO = {5: (3, 5), 6: (3, 5), 7: (2, 4)}
nombre_tipo = lambda n, k: f"{n}-{k}" if k else str(n)
# Palabras "comunes" (pistas, inicio y fin): rango en la lista de frecuencias. Las largas son menos frecuentes, así que
# para 6 y 7 letras el corte es más amplio (siguen siendo palabras del diccionario que aparecen en textos reales).
CORTE_LARGAS = CFG.get("comun_largas", 100000)
VENTANA = {4: 60, 5: 100, 6: 100, 7: 100}   # retos de esa longitud antes de que una palabra pueda volver a salir
CONSERVAR = CFG["conservar"]  # letras con tilde/diacrítico que son letras propias (ñ en español)


def norm(w):
    for i, c in enumerate(CONSERVAR):
        w = w.replace(c, chr(i + 1))
    w = "".join(c for c in unicodedata.normalize("NFD", w) if unicodedata.category(c) != "Mn")
    for i, c in enumerate(CONSERVAR):
        w = w.replace(chr(i + 1), c)
    return w


def lista_malsonantes():
    ruta = FUENTES / CFG["malsonantes"]
    return {norm(l.strip().lower()) for l in ruta.read_text(encoding="utf-8").splitlines() if l.strip() and " " not in l.strip()} if ruta.exists() else set()


ok = set(CFG["alfabeto"])
acept = {n: set() for n in LONG}
from spylls.hunspell import Dictionary
hun = Dictionary.from_files(DIC)
propios = set()   # palabras que también son nombres propios (Harry, Mick...): válidas, pero no de inicio/fin
for line in open(DIC + ".dic", encoding="utf-8", errors="ignore").read().splitlines()[1:]:
    st = line.split("/")[0].split("\t")[0].strip()
    if not st or st != st.lower():  # fuera nombres propios y siglas
        if st[:1].isupper():
            propios.add(norm(st.lower()))
        continue
    w = norm(st)
    if len(w) in acept and set(w) <= ok:
        acept[len(w)].add(w)

base = {n: set(s) for n, s in acept.items()}   # formas base (lemas) del diccionario
rango = {}
for i, line in enumerate(open(FREQ, encoding="utf-8")):
    orig, f = line.split()
    if int(f) < 5:
        break
    w = norm(orig)
    rango.setdefault(w, i)
    if len(w) in acept and set(w) <= ok and w not in acept[len(w)] and hun.lookup(orig):
        acept[len(w)].add(w)
EXCLUIR_EXTREMOS = set(CFG["excluir_extremos"].split()) | set(CFG.get("obscenas", "").split()) | lista_malsonantes()
if CFG.get("excluir_nombres_propios"):
    EXCLUIR_EXTREMOS |= propios
corte = lambda n, c: c if n < 6 else CORTE_LARGAS
comun = {n: {w for w in s if rango.get(w, 10**9) < corte(n, CFG["comun"]) and w not in EXCLUIR_EXTREMOS} for n, s in base.items()}
muy = {n: {w for w in s if rango.get(w, 10**9) < corte(n, CFG["muy_comun"]) and w not in EXCLUIR_EXTREMOS} for n, s in base.items()}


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
    gc, db = GC[n], bfs(GC[n], b)
    if db.get(a) != k:
        return None
    p = [a]
    while p[-1] != b:
        p.append(min((y for y in gc[p[-1]] if db.get(y) == db[p[-1]] - 1), key=lambda y: rango.get(y, 10**9)))
    return p


# Para cada tipo, las parejas posibles: a y b muy comunes, a distancia k en el diccionario y con un camino de k pasos
# por palabras comunes. Se calculan una vez (son pocas miles) y el calendario las va gastando.
PAREJAS = {}
for n, k in RETOS:
    pares = []
    for a in sorted(muy[n]):
        da = bfs(G[n], a)
        dca = bfs(GC[n], a) if a in GC[n] else {}
        lo, hi = (k, k) if k else RANGO[n]
        pares += [(a, b, v) for b, v in da.items() if lo <= v <= hi and b in muy[n] and dca.get(b) == v and a < b]
    PAREJAS[(n, k)] = pares
print(EDICION, "palabras", {n: len(acept[n]) for n in LONG}, "comunes", {n: len(comun[n]) for n in LONG}, "muy comunes", {n: len(muy[n]) for n in LONG})
print("parejas posibles por tipo:", {nombre_tipo(n, k): len(v) for (n, k), v in PAREJAS.items()})
if ANALIZAR:
    sys.exit(0)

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
                OTRAS.setdefault(dia["fecha"], set()).add(frozenset((r["inicio"], r["fin"])))

# Los días ya publicados antes de INICIO se conservan y sus parejas cuentan como usadas: tampoco se repiten de un año a otro.
previos = [d for d in json.loads(PRIV.read_text(encoding="utf-8"))["dias"] if d["fecha"] < INICIO.isoformat()] if PRIV.exists() else []
rnd = random.Random(f"{SEMILLA}:{EDICION}")
for v in PAREJAS.values():
    rnd.shuffle(v)
usadas_par = {frozenset((r["inicio"], r["fin"])) for d in previos for r in d["tipos"].values()}
ultima, dias = {}, list(previos)   # ultima[palabra] = nº de reto de su longitud en que salió por última vez
cuenta = {n: 0 for n in LONG}
for d in range(DIAS):
    fecha = INICIO + datetime.timedelta(days=d)
    retos = {}
    for n, k in RETOS:
        cuenta[n] += 1
        elegido = None
        for ventana in (VENTANA[n], VENTANA[n] // 2, VENTANA[n] // 4, 0):   # si no queda nada, se acorta la espera
            for i, (a, b, m) in enumerate(PAREJAS[(n, k)]):
                par = frozenset((a, b))
                if par in usadas_par or par in OTRAS.get(fecha.isoformat(), ()):
                    continue
                if any(cuenta[n] - ultima.get(w, -10**9) <= ventana for w in (a, b)):
                    continue
                elegido = (a, b) if rnd.random() < 0.5 else (b, a); minimo = m
                PAREJAS[(n, k)].pop(i)
                break
            if elegido:
                break
        if not elegido:
            raise SystemExit(f"Sin pareja nueva para {fecha} tipo {nombre_tipo(n, k)}: hacen falta más palabras comunes o menos días")
        a, b = elegido
        usadas_par.add(frozenset(elegido))
        ultima[a] = ultima[b] = cuenta[n]
        retos[nombre_tipo(n, k)] = {"inicio": a, "fin": b, "minimo": minimo, "solucion": camino_comun(n, a, b, minimo)}
    dias.append({"n": len(dias) + 1, "fecha": fecha.isoformat(), "tipos": retos})

json.dump({"palabras": {str(n): " ".join(sorted(s)) for n, s in acept.items()},
           "comunes": {str(n): " ".join(sorted(s)) for n, s in comun.items()}},  # preferidas para pistas
          open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
PRIV.parent.mkdir(exist_ok=True)
json.dump({"dias": dias}, open(PRIV, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
quedan = {nombre_tipo(n, k): len(v) for (n, k), v in PAREJAS.items()}
print(f"calendario: {dias[0]['fecha']} … {dias[-1]['fecha']} en {PRIV} (no lo subas al repositorio); parejas sin usar: {quedan}")
