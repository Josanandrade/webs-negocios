"""Fichas de país (mercados) de Triwod, generadas a partir de fuentes públicas.

Uso:
  python3 mercados.py descargar            # baja la fuente de Google (libaddressinput) a mercados/fuentes/
  python3 mercados.py ficha ES US          # genera mercados/paises/ES.json y US.json
  python3 mercados.py borrador FR          # crea mercados/ajustes/FR.json con lo que se puede deducir (para revisar)
  python3 mercados.py catalogo             # tabla de los países del catálogo con lo que da la fuente (para PAISES.md)
  python3 mercados.py sql ES US            # escribe supabase/mercados.sql (países, grupos y territorios)

Qué sale automático de cada país (fuente: Google libaddressinput, Apache 2.0, datos de direcciones que usan
Android y Chrome): formato del código postal, lista de divisiones de primer nivel con su código ISO 3166-2 y,
en unos 20 países, el prefijo postal de cada división. La zona horaria sale de la base de datos de zonas de
IANA (zone.tab). Lo que no está en las fuentes (idiomas, agrupaciones, nombres locales, estado del lanzamiento)
va en mercados/ajustes/XX.json, que revisa una persona.

Cada ficha se valida sola: todos los códigos de ejemplo de la fuente tienen que caer en su división,
y en los países con códigos de 5 cifras se recorren los 100 000 posibles para contar cuántos quedan sin
división o con dos (si dos divisiones encajan, gana el prefijo más largo).
"""
import sys, json, re, hashlib, pathlib, urllib.request, datetime

AQUI = pathlib.Path(__file__).parent
FUENTE = AQUI / "fuentes" / "countryinfo.txt"
URL = "https://raw.githubusercontent.com/google/libaddressinput/master/testdata/countryinfo.txt"
ZONAS = pathlib.Path("/usr/share/zoneinfo/zone.tab")


def descargar():
    FUENTE.parent.mkdir(exist_ok=True)
    urllib.request.urlretrieve(URL, FUENTE)
    print("Descargado", FUENTE, sha(FUENTE))


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def fuente():
    if not FUENTE.exists():
        sys.exit("Falta la fuente: python3 mercados.py descargar")
    d = {}
    for linea in FUENTE.read_text(encoding="utf-8").splitlines():
        k, _, v = linea.partition("=")
        if k.count("/") == 1:
            d[k[5:]] = json.loads(v)
    return d


def zona_de(pais):
    for l in ZONAS.read_text().splitlines():
        p = l.split("\t")
        if p[0] == pais:
            return p[2]   # la primera de cada país es la de la capital o la zona principal
    return "UTC"


def lista(x, k):
    return x[k].split("~") if x.get(k) else []


def prefijo(cp, territorios):
    """Territorio de un código postal: el que encaja con el prefijo más largo."""
    mejor, largo = None, -1
    for t in territorios:
        m = t.get("cp") and re.match("(?:%s)" % t["cp"], cp)
        if m and m.end() > largo:
            mejor, largo = t["c"], m.end()
    return mejor


def iso_subdivisiones(pais, tipos=None):
    """Divisiones de un país según ISO 3166-2 (paquete pycountry, datos de Debian iso-codes, LGPL-2.1).
    Sin tipos: las de primer nivel. Con tipos (p. ej. ["County"] en Irlanda): esas, agrupadas por su división madre."""
    import pycountry
    s = list(pycountry.subdivisions.get(country_code=pais) or [])
    sel = [x for x in s if x.type in tipos] if tipos else [x for x in s if x.parent_code is None]
    madre = {x.code: x.name for x in s}
    corto = lambda c: c.split("-", 1)[1]
    terr = [{"c": corto(x.code), "n": x.name, **({"g": corto(x.parent_code)} if tipos and x.parent_code else {}), "_ej": []} for x in sel]
    grupos = {corto(x.parent_code): madre[x.parent_code] for x in sel if tipos and x.parent_code}
    return terr, grupos


def ficha(pais):
    d = fuente()
    x = d.get(pais)
    if x is None:
        sys.exit(f"{pais}: no está en la fuente")
    aj_ruta = AQUI / "ajustes" / f"{pais}.json"
    aj = json.loads(aj_ruta.read_text(encoding="utf-8")) if aj_ruta.exists() else {}
    claves, nombres = lista(x, "sub_keys"), lista(x, "sub_names") or lista(x, "sub_keys")
    isos, zips = lista(x, "sub_isoids") or claves, lista(x, "sub_zips")
    ejemplos = lista(x, "sub_zipexs")
    solo = set(aj["solo"].split()) if aj.get("solo") else None
    grupo_de = {t: g for g, ts in aj.get("grupo_de", {}).items() for t in ts.split()}
    terr = []
    if aj.get("territorios"):   # lista fijada en los ajustes (con su prefijo postal, si lo hay)
        isos = []
        terr = [{**t, "_ej": []} for t in aj["territorios"]]
    for i, c in enumerate(isos):
        if solo and c not in solo:
            continue
        t = {"c": c, "n": aj.get("nombres", {}).get(c, nombres[i] if i < len(nombres) else claves[i])}
        if grupo_de:
            t["g"] = grupo_de.get(c)
        if i < len(zips) and zips[i]:
            t["cp"] = zips[i]
        t["_ej"] = [e for r in (ejemplos[i].split(":") if i < len(ejemplos) else []) for e in r.split(",") if e]
        terr.append(t)
    if (not terr and not aj.get("territorios")) or aj.get("iso_tipos"):   # sin divisiones en la fuente (o se piden otras): lista oficial ISO 3166-2
        terr, grupos_iso = iso_subdivisiones(pais, aj.get("iso_tipos"))
        aj.setdefault("grupos", grupos_iso)
        if grupos_iso:
            aj.setdefault("grupo", {"es": ["grupo", "grupos", "Mi grupo"], "en": ["group", "groups", "My group"]})
    terr.sort(key=lambda t: t["n"])
    modo = "prefijo" if terr and all(t.get("cp") for t in terr) else "eleccion"
    cp_regex = x.get("zip")
    if cp_regex and aj.get("cp_excluir"):
        cp_regex = "(?!%s$)(?:%s)" % (aj["cp_excluir"], cp_regex)
    ej = (x.get("zipex") or "").split(",")[0]
    f = {
        "codigo": pais,
        "estado": aj.get("estado", "oculto"),
        # Regla de producto: cada país juega solo en su primer idioma oficial.
        "idiomas": (aj.get("idiomas") or [l.split("-")[0] for l in lista(x, "languages")] or [x.get("lang", "en")])[:1],
        "zona": aj.get("zona", zona_de(pais)),
        "reinicio": aj.get("reinicio", "00:00"),
        "unidad": aj.get("unidad", {"es": ["región", "regiones"], "en": ["region", "regions"]}),
        "grupo": aj.get("grupo") if aj.get("grupos") else None,
        "cp": {"regex": cp_regex, "ejemplo": ej, "modo": modo if cp_regex else "eleccion",
               "max": max((len(e) for e in (x.get("zipex") or "").split(",")), default=10),
               "numerico": bool(cp_regex) and bool(re.fullmatch(r"[\d\- ]+", (x.get("zipex") or "a").replace(",", "")))},
        "grupos": aj.get("grupos", {}),
        "territorios": terr,
        "fuentes": [{"dato": "Formato del código postal, divisiones (ISO 3166-2) y prefijos postales",
                     "fuente": "Google libaddressinput (Apache 2.0)", "url": URL,
                     "sha256": sha(FUENTE), "fecha": datetime.date.fromtimestamp(FUENTE.stat().st_mtime).isoformat()},
                    {"dato": "Divisiones cuando la fuente anterior no las tiene", "fuente": "ISO 3166-2 vía pycountry (Debian iso-codes, LGPL-2.1)", "url": "https://salsa.debian.org/iso-codes-team/iso-codes"},
                    {"dato": "Zona horaria", "fuente": "IANA tz database (zone.tab)", "url": "https://www.iana.org/time-zones"}]
                   + aj.get("fuentes", []),
    }
    errores = validar(f)
    for t in f["territorios"]:
        t.pop("_ej", None)
    return f, errores


def validar(f):
    err, terr = [], f["territorios"]
    if not terr:
        err.append("sin territorios")
    if f["grupos"]:
        sin = [t["c"] for t in terr if not t.get("g") or t["g"] not in f["grupos"]]
        if sin:
            err.append("territorios sin grupo: " + " ".join(sin))
    rx = f["cp"]["regex"] and re.compile("(?:%s)$" % f["cp"]["regex"])
    if f["cp"]["ejemplo"] and rx and not rx.match(f["cp"]["ejemplo"]):
        err.append("el ejemplo %s no cumple el formato" % f["cp"]["ejemplo"])
    if f["cp"]["modo"] == "prefijo":
        for t in terr:
            for e in t["_ej"]:
                if prefijo(e, terr) != t["c"]:
                    err.append(f"el código de ejemplo {e} debería ser de {t['c']} y sale {prefijo(e, terr)}")
        n = len(f["cp"]["ejemplo"])
        if rx and f["cp"]["ejemplo"].isdigit() and n <= 6:   # códigos solo de cifras: se prueban todos
            validos = [c for c in (f"{i:0{n}d}" for i in range(10 ** n)) if rx.match(c)]
            sin = [c for c in validos if prefijo(c, terr) is None]
            f["_cobertura"] = {"validos": len(validos), "con_territorio": len(validos) - len(sin)}
    return err


def borrador(pais):
    """Crea ajustes/XX.json con lo que se puede deducir del catálogo, para que una persona lo complete."""
    cat = {p["c"]: p for p in json.loads((AQUI / "catalogo.json").read_text(encoding="utf-8"))["paises"]}
    p = cat.get(pais, {})
    ruta = AQUI / "ajustes" / f"{pais}.json"
    if ruta.exists():
        sys.exit(f"{ruta} ya existe")
    uni = p.get("unidad", "región")
    aj = {"_leeme": "Borrador generado por mercados.py: revisa idiomas, zona, nombres y, si hace falta, añade grupos.",
          "estado": "oculto", "idiomas": p.get("idiomas", ["en"])[:1], "zona": zona_de(pais), "reinicio": "00:00",
          "unidad": {"es": [uni, uni + "s"], "en": ["region", "regions"]}, "fuentes": []}
    ruta.write_text(json.dumps(aj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Escrito", ruta)


def catalogo():
    d = fuente()
    cat = json.loads((AQUI / "catalogo.json").read_text(encoding="utf-8"))["paises"]
    print("| País | Fase | Compite | Grupo | Identidad | Divisiones en la fuente | CP | CP → división |")
    print("|---|---|---|---|---|---|---|---|")
    for p in cat:
        x = d.get(p["c"], {})
        subs = len(lista(x, "sub_keys"))
        cp = "sí" if x.get("zip") else "no"
        auto = "automático" if x.get("sub_zips") else ("elección" if x.get("zip") else "elección (sin CP)")
        print(f"| {p['c']} | {p['fase']} | {p['unidad']} ({p['n']}) | {p['grupo'] or '–'} | {p['identidad']} | {subs or '–'} | {cp} | {auto} |")


def sql(paises):
    q = lambda s: "null" if s is None else "'" + str(s).replace("'", "''") + "'"
    j = lambda o: q(json.dumps(o, ensure_ascii=False))
    out = ["-- Generado por mercados/mercados.py a partir de mercados/paises/*.json. No editar a mano.", "begin;"]
    for pais in paises:
        f = json.loads((AQUI / "paises" / f"{pais}.json").read_text(encoding="utf-8"))
        c = f["cp"]
        out.append(
            "insert into public.paises (codigo, estado, idiomas, zona_horaria, hora_reinicio, cp_regex, cp_modo, cp_ejemplo, unidad, grupo, fuentes) values "
            f"({q(pais)}, {q(f['estado'])}, {q('{' + ','.join(f['idiomas']) + '}')}, {q(f['zona'])}, {q(f['reinicio'])}, {q(c['regex'])}, {q(c['modo'])}, {q(c['ejemplo'])}, {j(f['unidad'])}, {j(f['grupo']) if f['grupo'] else 'null'}, {j(f['fuentes'])})\n"
            "  on conflict (codigo) do update set idiomas = excluded.idiomas, zona_horaria = excluded.zona_horaria, cp_regex = excluded.cp_regex, "
            "cp_modo = excluded.cp_modo, cp_ejemplo = excluded.cp_ejemplo, unidad = excluded.unidad, grupo = excluded.grupo, fuentes = excluded.fuentes;")
        # Se actualiza sin borrar lo que usan los perfiles: si un territorio desaparece de la fuente y aún tiene
        # jugadores, el borrado falla y hay que decidir a mano a dónde se mueven.
        if f["grupos"]:
            out.append("insert into public.territorio_grupos (pais, codigo, nombre) values\n" + ",\n".join(
                f"({q(pais)}, {q(g)}, {j(n if isinstance(n, dict) else {'*': n})})" for g, n in f["grupos"].items())
                + "\n  on conflict (pais, codigo) do update set nombre = excluded.nombre;")
        out.append("insert into public.territorios (pais, codigo, nombre, grupo, cp_patron) values\n" + ",\n".join(
            f"({q(pais)}, {q(t['c'])}, {q(t['n'])}, {q(t.get('g'))}, {q(t.get('cp'))})" for t in f["territorios"])
            + "\n  on conflict (pais, codigo) do update set nombre = excluded.nombre, grupo = excluded.grupo, cp_patron = excluded.cp_patron;")
        codigos = ", ".join(q(t["c"]) for t in f["territorios"])
        out.append(f"delete from public.territorios where pais = {q(pais)} and codigo not in ({codigos});")
        grupos = ", ".join(q(g) for g in f["grupos"])
        out.append(f"delete from public.territorio_grupos where pais = {q(pais)}" + (f" and codigo not in ({grupos});" if grupos else ";"))
    out.append("commit;")
    ruta = AQUI.parent / "supabase" / "mercados.sql"
    ruta.write_text("\n".join(out) + "\n", encoding="utf-8")
    print("Escrito", ruta)


if __name__ == "__main__":
    orden, args = sys.argv[1], sys.argv[2:]
    if orden == "descargar":
        descargar()
    elif orden == "ficha":
        mal = False
        for p in args:
            f, errores = ficha(p.upper())
            cob = f.pop("_cobertura", None)
            (AQUI / "paises" / f"{f['codigo']}.json").write_text(json.dumps(f, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
            print(f"{f['codigo']}: {len(f['territorios'])} territorios, CP {f['cp']['modo']}, zona {f['zona']}"
                  + (f", {cob['con_territorio']}/{cob['validos']} códigos válidos con territorio" if cob else ""))
            for e in errores:
                print("  ERROR:", e); mal = True
        sys.exit(1 if mal else 0)
    elif orden == "borrador":
        borrador(args[0].upper())
    elif orden == "catalogo":
        catalogo()
    elif orden == "sql":
        sql([a.upper() for a in args])
