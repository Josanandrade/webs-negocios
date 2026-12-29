"""Calendario del reto promocional (www.triwod.com/reto, E40): una escalera al día, fácil de entender, para redes.
Uso: python3 promo.py DESDE DIAS SALIDA.sql [EXCLUIR.json] [USADOS.json]
- DESDE: primer día (AAAA-MM-DD); DIAS: cuántos días; SALIDA.sql: el INSERT para public.retos_promo.
- EXCLUIR.json (opcional): lista de [inicio, fin] que no pueden salir (los retos oficiales y del entrenamiento de
  producción: se sacan de Supabase con una consulta de solo lectura, ver README).
- USADOS.json (opcional): lista de {fecha, inicio, fin} de retos promocionales ya cargados, para no repetirlos.
El calendario es secreto como el oficial: SALIDA.sql y los JSON van FUERA del repositorio.
Reglas:
- 4 o 5 letras y 3 o 4 pasos como mínimo (se reparten así: 4-3, 4-4, 5-3, 4-3, 5-4…).
- Inicio, fin y un camino de ese mínimo de pasos solo con palabras comunes del juego (las mismas que usa la web para
  pistas y soluciones; ya no tienen obscenidades) y fuera de la lista NO_PROMO (palabras que no queremos en un vídeo).
- Una pareja no se repite nunca (ni al revés) y una palabra no vuelve a salir antes de 60 días.
"""
import sys, json, random, datetime, pathlib
from collections import deque

AQUI = pathlib.Path(__file__).parent
DESDE, DIAS, SALIDA = datetime.date.fromisoformat(sys.argv[1]), int(sys.argv[2]), pathlib.Path(sys.argv[3])
EXCLUIR = {frozenset(p) for p in json.loads(pathlib.Path(sys.argv[4]).read_text())} if len(sys.argv) > 4 else set()
USADOS = json.loads(pathlib.Path(sys.argv[5]).read_text()) if len(sys.argv) > 5 else []
d = json.loads(next((AQUI.parent / "palabras").glob("es-ES.*.json")).read_text(encoding="utf-8"))
NO_PROMO = set("""pajero pajera paja polla coño puta puto culo teta tetas pene nabo chocho zorra zorro guarra guarro
cerdo cerda mierda joder follar moco mocos pedo pis caca cagar mear verga tanga porno sexo nazi droga coca ano
mata matar muerte morir muere muerto muerta tumba cruz bala balas arma armas sangre bomba odio feo fea gordo gorda
moro mora gueto loca loco tonto tonta
dolar caido mani vater arbol lapiz cesped azucar movil facil util debil fragil angel carcel nectar
""".split())
TIPOS = [(4, 3), (4, 4), (5, 3), (4, 3), (5, 4)]
VENTANA = 60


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


def bfs(g, a):
    dist = {a: 0}; q = deque([a])
    while q:
        x = q.popleft()
        for y in g[x]:
            if y not in dist:
                dist[y] = dist[x] + 1; q.append(y)
    return dist


PARES = {}
for n, k in set(TIPOS):
    S = set(d["palabras"][str(n)].split()); C = set(d["comunes"][str(n)].split()) & S
    C -= NO_PROMO
    G, GC = grafo(S), grafo(C)
    pares = []
    for a in sorted(C):
        da, dca = bfs(G, a), bfs(GC, a)
        pares += [(a, b) for b, v in da.items() if v == k and a < b and dca.get(b) == k]
    PARES[(n, k)] = (pares, GC)
print("parejas posibles:", {f"{n}-{k}": len(v[0]) for (n, k), v in PARES.items()})

rnd = random.Random()   # sin semilla fija: el calendario no se puede reproducir desde el repositorio
usadas = {frozenset((u["inicio"], u["fin"])) for u in USADOS} | EXCLUIR
ultima = {}
for u in USADOS:
    f = datetime.date.fromisoformat(u["fecha"])
    for w in (u["inicio"], u["fin"]):
        ultima[w] = max(ultima.get(w, f), f)
filas = []
for i in range(DIAS):
    f = DESDE + datetime.timedelta(days=i)
    n, k = TIPOS[(f - datetime.date(2026, 1, 1)).days % len(TIPOS)]
    pares, GC = PARES[(n, k)]
    for _ in range(20000):
        a, b = rnd.choice(pares)
        if rnd.random() < 0.5:
            a, b = b, a
        if frozenset((a, b)) in usadas or any((f - ultima[w]).days < VENTANA for w in (a, b) if w in ultima):
            continue
        break
    else:
        sys.exit(f"No hay pareja libre para {f} ({n}-{k})")
    usadas.add(frozenset((a, b))); ultima[a] = ultima[b] = f
    filas.append((f.isoformat(), a, b, k))
SALIDA.write_text("insert into public.retos_promo (pais, fecha, inicio, fin, minimo) values\n" +
                  ",\n".join(f"('ES', '{f}', '{a}', '{b}', {k})" for f, a, b, k in filas) +
                  "\non conflict (pais, fecha) do nothing;\n", encoding="utf-8")
(SALIDA.with_suffix(".json")).write_text(json.dumps([{"fecha": f, "inicio": a, "fin": b, "minimo": k} for f, a, b, k in filas], ensure_ascii=False, indent=0), encoding="utf-8")
print(f"{len(filas)} días: {filas[0][0]} … {filas[-1][0]} → {SALIDA}")
