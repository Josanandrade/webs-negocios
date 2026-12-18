"""Mete los datos de las ediciones (generador/datos/<idioma>-<PAÍS>.json) y de los países (mercados/paises/*.json) en
plantilla.html y genera index.html. Uso: python3 generador/construir.py
En producción no se incrustan: el juego pide al servidor solo el idioma y el país que usa."""
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parent.parent
cfg = json.loads((raiz / "generador/idiomas.json").read_text(encoding="utf-8"))
# Idioma: textos, alfabeto y teclado. Edición (idioma-PAÍS): palabras y retos propios de ese país.
idiomas = {i: {"nombre": c["nombre"], "alfabeto": c["alfabeto"], "teclado": c["teclado"]} for i, c in cfg.items() if not i.startswith("_")}
ediciones = {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted((raiz / "generador/datos").glob("*.json"))}
# Solo palabras: el calendario (dias, soluciones) es secreto y no puede ir en la web.
ediciones = {e: {"palabras": d["palabras"], "comunes": d["comunes"]} for e, d in ediciones.items()}
paises = {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted((raiz / "mercados/paises").glob("*.json"))}
for f in paises.values():
    f.pop("fuentes", None)
datos = json.dumps({"idiomas": idiomas, "ediciones": ediciones, "paises": paises}, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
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
