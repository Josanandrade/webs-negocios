"""Convierte generador/datos.json en supabase/seed.sql (palabras válidas y retos por fecha)."""
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parent.parent
d = json.loads((raiz / 'generador' / 'datos.json').read_text(encoding='utf-8'))
q = lambda s: "'" + s.replace("'", "''") + "'"
lin = ['-- Generado por generador/semilla_sql.py a partir de datos.json', 'begin;']
pal = sorted({w for n in d['palabras'] for w in d['palabras'][n].split()})
for i in range(0, len(pal), 500):
    lin.append('insert into public.palabras (palabra) values ' + ','.join(f'({q(w)})' for w in pal[i:i+500]) + ' on conflict do nothing;')
filas = [f"({q(dia['fecha'])},{k},{q(r['inicio'])},{q(r['fin'])},{r['minimo']})" for dia in d['dias'] for k, r in enumerate(dia['retos'])]
lin.append('insert into public.retos (fecha, idx, inicio, fin, minimo) values ' + ','.join(filas) + ' on conflict do nothing;')
lin.append('commit;')
(raiz / 'supabase' / 'seed.sql').write_text('\n'.join(lin) + '\n', encoding='utf-8')
print(len(pal), 'palabras,', len(filas), 'retos')
