"""Convierte generador/datos/<edición>.json (palabras) y generador/privado/<edición>.json (calendario SECRETO) en
generador/privado/semilla_<edición>.sql: la edición (idioma + país), sus palabras válidas, sus retos diarios por tipo
(sustituye los del calendario desde su primer día; los días ya jugados no se tocan) y un banco de escaleras de
entrenamiento (que nunca coinciden con las del calendario). El .sql tiene las soluciones: no va al repositorio.
Uso: python3 semilla_sql.py <edición>   (p. ej. es-ES)"""
import json, pathlib, random, sys
from collections import deque
IDIOMA = sys.argv[1]
raiz = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(raiz / 'generador'))
from edicion import cargar
CFG = cargar(IDIOMA)   # IDIOMA es el código de la edición, p. ej. es-ES
d = json.loads((raiz / 'generador' / 'datos' / f'{IDIOMA}.json').read_text(encoding='utf-8'))
d['dias'] = json.loads((raiz / 'generador' / 'privado' / f'{IDIOMA}.json').read_text(encoding='utf-8'))['dias']
q = lambda s: "'" + s.replace("'", "''") + "'"
I = q(IDIOMA)
lin = [f'-- Generado por generador/semilla_sql.py {IDIOMA}. SECRETO: contiene el calendario de retos.', 'begin;',
       f"insert into public.idiomas (codigo, nombre, alfabeto) values ({q(CFG['idioma'])}, {q(CFG['nombre'])}, {q(CFG['alfabeto'])}) "
       "on conflict (codigo) do update set nombre = excluded.nombre, alfabeto = excluded.alfabeto;",
       f"insert into public.ediciones (codigo, idioma, pais, diccionario, licencias) values ({I}, {q(CFG['idioma'])}, {q(CFG['pais'])}, "
       f"{q(CFG['hunspell'].split('/')[-1])}, {q(json.dumps(CFG['licencias'], ensure_ascii=False))}) "
       "on conflict (codigo) do update set diccionario = excluded.diccionario, licencias = excluded.licencias;"]
pal = sorted({w for n in d['palabras'] for w in d['palabras'][n].split()})
for i in range(0, len(pal), 500):
    lin.append('insert into public.palabras (edicion, palabra) values ' + ','.join(f'({I},{q(w)})' for w in pal[i:i+500]) + ' on conflict do nothing;')
filas = [f"({I},{q(dia['fecha'])},{q(t)},{q(r['inicio'])},{q(r['fin'])},{r['minimo']})" for dia in d['dias'] for t, r in dia['tipos'].items()]
lin.append(f"delete from public.retos where edicion = {I} and fecha >= {q(d['dias'][0]['fecha'])};")
lin.append('insert into public.retos (edicion, fecha, tipo, inicio, fin, minimo) values ' + ','.join(filas) + ' on conflict do nothing;')

# Banco de entrenamiento: inicio y fin comunes, camino mínimo de k pasos solo por palabras comunes.
ABC = CFG['alfabeto']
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
        banco.append(f"({CFG['id_base'] + len(banco) + 1},{I},{q(t)},{q(a)},{q(b)},{k})")
lin.append('insert into public.entreno_retos (id, edicion, tipo, inicio, fin, minimo) values ' + ','.join(banco) + ' on conflict (id) do update set edicion = excluded.edicion, tipo = excluded.tipo, inicio = excluded.inicio, fin = excluded.fin, minimo = excluded.minimo;')
lin.append('commit;')
(raiz / 'generador' / 'privado' / f'semilla_{IDIOMA}.sql').write_text('\n'.join(lin) + '\n', encoding='utf-8')
print(IDIOMA, len(pal), 'palabras,', len(filas), 'retos diarios,', len(banco), 'de entrenamiento')
