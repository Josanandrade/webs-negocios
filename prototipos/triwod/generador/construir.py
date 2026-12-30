"""Mete los datos de las ediciones (generador/datos/<idioma>-<PAÍS>.json) y de los países (mercados/paises/*.json) en
plantilla.html y genera index.html. Uso: python3 generador/construir.py
En producción no se incrustan: el juego pide al servidor solo el idioma y el país que usa."""
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parent.parent
cfg = json.loads((raiz / "generador/idiomas.json").read_text(encoding="utf-8"))
# Idioma: textos, alfabeto y teclado. Edición (idioma-PAÍS): palabras y retos propios de ese país.
idiomas = {i: {"nombre": c["nombre"], "alfabeto": c["alfabeto"], "teclado": c["teclado"]} for i, c in cfg.items() if not i.startswith("_")}
ediciones = {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted((raiz / "generador/datos").glob("*.json"))}
# Solo palabras: el calendario (dias, soluciones) es secreto y no puede ir en la web. Cada edición va en su propio
# fichero palabras/<edición>.<huella>.json, que la web pide solo para el país elegido (todas juntas pesan ~1,7 MB).
# La huella cambia cuando cambian las palabras: así el navegador nunca usa una lista vieja de la caché.
import hashlib
carpeta = raiz / "palabras"
carpeta.mkdir(exist_ok=True)
for viejo in carpeta.glob("*.json"):
    viejo.unlink()
eds = {}
for e, d in ediciones.items():
    txt = json.dumps({"palabras": d["palabras"], "comunes": d["comunes"]}, ensure_ascii=False, separators=(",", ":"))
    nombre = f"palabras/{e}.{hashlib.sha256(txt.encode()).hexdigest()[:10]}.json"
    (raiz / nombre).write_text(txt, encoding="utf-8")
    eds[e] = nombre
paises = {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted((raiz / "mercados/paises").glob("*.json"))}
for f in paises.values():
    f.pop("fuentes", None)
datos = json.dumps({"idiomas": idiomas, "eds": eds, "paises": paises}, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
html = (raiz / "plantilla.html").read_text(encoding="utf-8").replace("__DATOS__", datos)
(raiz / "index.html").write_text(html, encoding="utf-8")
print("index.html", len(html), "bytes; ediciones:", ", ".join(ediciones), "; países:", ", ".join(paises))

# El panel de administración recibe solo el resumen de cada país (sin territorios) entre dos marcas.
import re
resumen = {c: {"estado": f["estado"], "idiomas": f["idiomas"], "zona": f["zona"], "reinicio": f["reinicio"],
               "unidad": f["unidad"], "n": len(f["territorios"])} for c, f in paises.items()}
adm = raiz / "admin.html"
txt = adm.read_text(encoding="utf-8")
nuevo = re.sub(r"(/\*MERCADOS\*/).*?(/\*FIN\*/)", lambda m: m.group(1) + json.dumps(resumen, ensure_ascii=False) + m.group(2), txt, flags=re.S)
assert nuevo != txt or "/*MERCADOS*/" in txt, "admin.html sin marca /*MERCADOS*/"
adm.write_text(nuevo, encoding="utf-8")
print("admin.html: países", ", ".join(resumen))

# Triwod LIVE (E45): live.html recibe solo dónde están las palabras de es-ES y en-US y el teclado de cada idioma.
lv = raiz / "live.html"
if lv.exists():
    datos_live = {"eds": {e: eds[e] for e in ("es-ES", "en-US")}, "idiomas": {i: {"alfabeto": idiomas[i]["alfabeto"], "teclado": idiomas[i]["teclado"]} for i in ("es", "en")}}
    txt = lv.read_text(encoding="utf-8")
    nuevo = re.sub(r"(/\*LIVE\*/).*?(/\*FIN\*/)", lambda m: m.group(1) + json.dumps(datos_live, ensure_ascii=False, separators=(",", ":")) + m.group(2), txt, flags=re.S)
    assert "/*LIVE*/" in nuevo, "live.html sin marca /*LIVE*/"
    lv.write_text(nuevo, encoding="utf-8")
    print("live.html: ediciones", ", ".join(datos_live["eds"]))
