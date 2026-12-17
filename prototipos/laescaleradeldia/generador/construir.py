"""Inserta generador/datos.json en plantilla.html y genera index.html. Uso: python3 generador/construir.py"""
import pathlib
raiz = pathlib.Path(__file__).resolve().parent.parent
datos = (raiz / "generador/datos.json").read_text(encoding="utf-8").replace("</", "<\\/")
html = (raiz / "plantilla.html").read_text(encoding="utf-8").replace("__DATOS__", datos)
(raiz / "index.html").write_text(html, encoding="utf-8")
print("index.html", len(html), "bytes")
