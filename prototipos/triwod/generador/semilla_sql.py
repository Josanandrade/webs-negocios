"""Prepara la carga en Supabase del calendario SECRETO de una edición y de su banco de entrenamiento.
Lee generador/privado/<edición>.json y generador/datos/<edición>.json y escribe dos bloques SQL compactos (con
comprobación md5 dentro), para ejecutarlos tal cual en Supabase (SQL editor o execute_sql):
  generador/privado/subir_<edición>_retos.sql   retos diarios desde DESDE (los anteriores no se tocan; si un día ya
                                                tiene reto de ese tipo, se conserva: puede que ya se esté jugando)
  generador/privado/subir_<edición>_banco.sql   escaleras de entrenamiento (nunca coinciden con el calendario)
Las palabras válidas no van aquí: son públicas y se cargan desde palabras/<edición>.<huella>.json (ver README).
Uso: python3 semilla_sql.py <edición> [DESDE=AAAA-MM-DD]   (p. ej. semilla_sql.py es-ES 2026-12-19)"""
import json, pathlib, random, sys, hashlib
from collections import deque
ED = sys.argv[1]
DESDE = sys.argv[2] if len(sys.argv) > 2 else None
AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
from edicion import cargar
CFG = cargar(ED)
d = json.loads((AQUI / 'datos' / f'{ED}.json').read_text(encoding='utf-8'))
dias = json.loads((AQUI / 'privado' / f'{ED}.json').read_text(encoding='utf-8'))['dias']
dias = [x for x in dias if not DESDE or x['fecha'] >= DESDE]
ok = lambda w: all(c in CFG['alfabeto'] for c in w)

# Retos: "fecha tipo inicio fin minimo" seguidos, separados por espacios.
filas = [(x['fecha'], t, r['inicio'], r['fin'], r['minimo']) for x in dias for t, r in sorted(x['tipos'].items())]
assert all(ok(a) and ok(b) for _, _, a, b, _ in filas)
p1 = ' '.join(f'{f} {t} {a} {b} {m}' for f, t, a, b, m in filas)


def bloque(p, n, campos, cuerpo):
    return f"""do $x$ declare p text := '{p}'; a text[]; begin
if md5(p) <> '{hashlib.md5(p.encode()).hexdigest()}' then raise exception 'md5 distinto'; end if;
a := string_to_array(p, ' ');
if array_length(a, 1) <> {campos * n} then raise exception 'longitud'; end if;
{cuerpo}
end $x$;
"""


s1 = bloque(p1, len(filas), 5, f"""delete from public.retos where edicion = '{ED}' and fecha > '{filas[0][0]}';
insert into public.retos (edicion, fecha, tipo, inicio, fin, minimo)
select '{ED}', a[5*g+1]::date, a[5*g+2], a[5*g+3], a[5*g+4], a[5*g+5]::smallint from generate_series(0, {len(filas)-1}) g
on conflict do nothing;""")

# Banco de entrenamiento: inicio y fin comunes, camino mínimo solo por palabras comunes, nunca una pareja del calendario.
ABC = CFG['alfabeto']
# Igual que el reto diario: mínimos de 3, 4 y 5 pasos y longitud al azar (4 a 7 letras) en cada escalera.
TIPOS = ['*-3', '*-4', '*-5']
POR_TIPO = 600
todos = json.loads((AQUI / 'privado' / f'{ED}.json').read_text(encoding='utf-8'))['dias']
diarios = {frozenset((r['inicio'], r['fin'])) for x in todos for r in x['tipos'].values()}


def vecinos(w, S):
    return [w[:k] + c + w[k+1:] for k in range(len(w)) for c in ABC if c != w[k] and w[:k] + c + w[k+1:] in S]


def bfs(a, S):
    dist = {a: 0}; cola = deque([a])
    while cola:
        x = cola.popleft()
        for y in vecinos(x, S):
            if y not in dist:
                dist[y] = dist[x] + 1; cola.append(y)
    return dist


rnd = random.Random(42)
conjuntos = {n: (set(d['palabras'][str(n)].split()), sorted(d['comunes'][str(n)].split())) for n in (4, 5, 6, 7)}
banco, vistos = [], set()
for t in TIPOS:
    lo = hi = int(t.split('-')[1]); hechos = 0
    for _ in range(40000):
        if hechos >= POR_TIPO:
            break
        n = rnd.choice([4, 5, 6, 7])
        S, C = conjuntos[n]
        a = rnd.choice(C)
        total, com = bfs(a, S), bfs(a, set(C))
        fines = [b for b in C if lo <= total.get(b, 0) <= hi and com.get(b) == total[b]
                 and frozenset((a, b)) not in diarios and frozenset((a, b)) not in vistos]
        if not fines:
            continue
        b = rnd.choice(fines); vistos.add(frozenset((a, b))); hechos += 1
        banco.append((t, a, b, total[b]))
id0 = CFG['id_base']
p2 = ' '.join(f'{t} {a} {b} {m}' for t, a, b, m in banco)
s2 = bloque(p2, len(banco), 4, f"""insert into public.entreno_retos (id, edicion, tipo, inicio, fin, minimo)
select {id0} + g + 1, '{ED}', a[4*g+1], a[4*g+2], a[4*g+3], a[4*g+4]::smallint from generate_series(0, {len(banco)-1}) g
on conflict (id) do update set edicion = excluded.edicion, tipo = excluded.tipo, inicio = excluded.inicio, fin = excluded.fin, minimo = excluded.minimo;""")
(AQUI / 'privado' / f'subir_{ED}_retos.sql').write_text(s1, encoding='utf-8')
(AQUI / 'privado' / f'subir_{ED}_banco.sql').write_text(s2, encoding='utf-8')
print(ED, len(filas), 'retos desde', filas[0][0], f'({len(s1)} bytes);', len(banco), 'de entrenamiento', {t: sum(1 for x in banco if x[0] == t) for t in TIPOS}, f'({len(s2)} bytes)')
