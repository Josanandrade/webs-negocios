#!/usr/bin/env python3
"""Genera supabase/rivales.sql a partir de mercados/rivales/<PAÍS>.json (rivales virtuales, decisión E24).

Cada fichero: {territorio: [[nombre, avatar, nivel, hora, lema], ...]}. El id es PAÍS-TERRITORIO-orden.
Se puede volver a ejecutar: actualiza los rivales existentes y desactiva (no borra: conservan su historial) los que
ya no estén en el fichero.
"""
import json, pathlib, sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
q = lambda s: "'" + str(s).replace("'", "''") + "'"

def main():
    filas, ids = [], []
    for f in sorted((RAIZ / 'mercados' / 'rivales').glob('*.json')):
        pais = f.stem
        datos = {k: v for k, v in json.loads(f.read_text('utf8')).items() if not k.startswith('_')}
        for terr, lista in datos.items():
            if not 2 <= len(lista) <= 5: sys.exit(f'{pais}-{terr}: hacen falta entre 2 y 5 rivales')
            for i, (nombre, avatar, nivel, hora, lema) in enumerate(lista, 1):
                assert 1 <= nivel <= 5 and 0 <= hora <= 23, (pais, terr, nombre)
                rid = f'{pais}-{terr}-{i}'; ids.append(rid)
                filas.append(f"({q(rid)}, {q(pais)}, {q(terr)}, {i}, {q(nombre)}, {q(avatar)}, {nivel}, {hora}, {q(lema)})")
    sql = ['-- Generado por generador/rivales_sql.py: no editar a mano.', 'begin;',
           'insert into public.rivales (id, pais, territorio, orden, nombre, avatar, nivel, hora, lema) values',
           ',\n'.join(filas),
           'on conflict (id) do update set pais = excluded.pais, territorio = excluded.territorio, orden = excluded.orden, nombre = excluded.nombre,',
           '  avatar = excluded.avatar, nivel = excluded.nivel, hora = excluded.hora, lema = excluded.lema, activo = true;',
           f"update public.rivales set activo = false where id not in ({', '.join(map(q, ids))});",
           'commit;', '']
    (RAIZ / 'supabase' / 'rivales.sql').write_text('\n'.join(sql), 'utf8')
    print(len(filas), 'rivales →', RAIZ / 'supabase' / 'rivales.sql')

main()
