"""Configuración de una edición (idioma + país, p. ej. es-ES, es-US, en-US) a partir de idiomas.json.
Cada edición hereda lo común de su idioma (alfabeto, teclado, frecuencias, exclusiones) y añade lo suyo: el diccionario
de su variante regional, su propia semilla (para que los retos no coincidan con los de otro país) y palabras que se
vetan solo allí (p. ej. "coger" es malsonante en buena parte de América y normal en España)."""
import json, pathlib
AQUI = pathlib.Path(__file__).parent


def cargar(edicion):
    idioma, pais = edicion.split("-")
    todo = json.loads((AQUI / "idiomas.json").read_text(encoding="utf-8"))
    base = {k: v for k, v in todo[idioma].items() if k != "ediciones"}
    ed = todo[idioma]["ediciones"][pais]
    cfg = {**base, **ed, "idioma": idioma, "pais": pais, "edicion": edicion}
    cfg["obscenas"] = (base.get("obscenas", "") + " " + ed.get("obscenas_extra", "")).strip()
    cfg["excluir_extremos"] = (base["excluir_extremos"] + " " + ed.get("excluir_extremos_extra", "")).strip()
    cfg["licencias"] = base["licencias"] + ed.get("licencias", [])
    return cfg


def ediciones():
    todo = json.loads((AQUI / "idiomas.json").read_text(encoding="utf-8"))
    return [f"{i}-{p}" for i, c in todo.items() if not i.startswith("_") for p in c["ediciones"]]
