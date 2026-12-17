"""Convierte generador/datos.json en supabase/seed.sql: palabras válidas, retos diarios por tipo
y un banco de escaleras de entrenamiento (que nunca coinciden con las del calendario diario)."""
import json, pathlib, random
from collections import deque
raiz = pathlib.Path(__file__).resolve().parent.parent
d = json.loads((raiz / 'generador' / 'datos.json').read_text(encoding='utf-8'))
q = lambda s: "'" + s.replace("'", "''") + "'"
lin = ['-- Generado por generador/semilla_sql.py a partir de datos.json', 'begin;']
pal = sorted({w for n in d['palabras'] for w in d['palabras'][n].split()})
for i in range(0, len(pal), 500):
    lin.append('insert into public.palabras (palabra) values ' + ','.join(f'({q(w)})' for w in pal[i:i+500]) + ' on conflict do nothing;')
filas = [f"({q(dia['fecha'])},{q(t)},{q(r['inicio'])},{q(r['fin'])},{r['minimo']})" for dia in d['dias'] for t, r in dia['tipos'].items()]
lin.append('insert into public.retos (fecha, tipo, inicio, fin, minimo) values ' + ','.join(filas) + ' on conflict do nothing;')

# Banco de entrenamiento: inicio y fin comunes, camino mínimo de k pasos solo por palabras comunes.
ABC = 'abcdefghijklmnñopqrstuvwxyz'
diarios = {(r['inicio'], r['fin']) for dia in d['dias'] for r in dia['tipos'].values()}
diarios |= {(b, a) for a, b in diarios}
def vecinos(w, S):
    return [w[:k] + c + w[k+1:] for k in range(len(w)) for c in ABC if c != w[k] and w[:k] + c + w[k+1:] in S]
def bfs(a, S):
    dist = {a: 0}; cola = deque([a])
    while cola:
        x = cola.popleft()
        for y in vecinos(x, S):
            if y not in dist: dist[y] = dist[x] + 1; cola.append(y)
    return dist
rnd = random.Random(42)
POR_TIPO = 400
banco, vistos = [], set()
for t in ['4-3', '4-4', '4-5', '5-4', '5-5']:
    n, k = map(int, t.split('-'))
    S, C = set(d['palabras'][str(n)].split()), sorted(d['comunes'][str(n)].split())
    Cs = set(C); hechos = 0
    for _ in range(20000):
        if hechos >= POR_TIPO: break
        a = rnd.choice(C)
        total, com = bfs(a, S), bfs(a, Cs)
        fines = [b for b in C if total.get(b) == k and com.get(b) == k and (a, b) not in diarios and (a, b) not in vistos]
        if not fines: continue
        b = rnd.choice(fines); vistos.add((a, b)); hechos += 1
        banco.append(f"({len(banco)+1},{q(t)},{q(a)},{q(b)},{k})")
lin.append('insert into public.entreno_retos (id, tipo, inicio, fin, minimo) values ' + ','.join(banco) + ' on conflict do nothing;')
lin.append('commit;')
(raiz / 'supabase' / 'seed.sql').write_text('\n'.join(lin) + '\n', encoding='utf-8')
print(len(pal), 'palabras,', len(filas), 'retos diarios,', len(banco), 'de entrenamiento')
