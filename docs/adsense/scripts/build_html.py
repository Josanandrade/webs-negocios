"""Genera informe.html a partir de INFORME_ESTUDIO.md. Uso: python3 build_html.py"""
import markdown, re, json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
md = (root/"INFORME_ESTUDIO.md").read_text()
body = markdown.markdown(md, extensions=["tables", "fenced_code"])
body = re.sub(r"<table>", '<div class="scroll"><table>', body).replace("</table>", "</table></div>")
# anclas en h2
heads = []
def anchor(m):
    t = re.sub("<[^>]+>", "", m.group(1)); i = "s" + str(len(heads)+1); heads.append((i, t)); return f'<h2 id="{i}">{m.group(1)}</h2>'
body = re.sub(r"<h2>(.*?)</h2>", anchor, body)
strip = lambda t: re.sub(r"^[0-9]+\. ", "", t)
nav = "".join(f'<a href="#{i}">{strip(t)}</a>' for i, t in heads)
scores = [("ES6 Ayudas y subvenciones", 70.0, 1), ("US6 Mareas + pesca", 67.8, 1), ("US7 NPI sanitario", 66.0, 0), ("US1 Jardín (v1)", 65.2, 0), ("US10 Grants.gov", 62.8, 0), ("ES7 Oposiciones", 61.0, 0), ("ES1 Calendario (v1)", 59.8, 0), ("US9 Sin ánimo de lucro", 56.5, 0), ("ES8 Mareas España", 53.0, 0), ("ES9 Farmacias guardia", 53.0, 0), ("US8 SNAP", 52.2, 0), ("ES10 Pagos prestaciones", 49.0, 0)]
growth = {"days": [0, 30, 60, 90, 180, 365, 730],
          "es": [0, 10, 50, 150, 600, 2200, 6000], "us": [0, 10, 40, 120, 600, 2200, 6500]}
html = f"""<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Estudio de mercado AdSense</title>
<meta name="claude:search" content="Informe de estudio de mercado para dos webs monetizadas con Google AdSense, una en España y otra en Estados Unidos. Compara doce nichos con una matriz de puntuación (versión 2, presupuesto mínimo), elige dos ganadores y detalla previsiones de ingresos, competencia, arquitectura, automatización y un plan de 26 semanas. Página larga de lectura con gráficos de barras y de crecimiento.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600&family=Inter:wght@400;600&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#ffffff,#06222e);--ice:light-dark(#dff1f7,#0b3343);--ink:light-dark(#06222e,#e6f3f8);--mute:light-dark(#3d5a66,#9fbfcc);--pink:#ff2e7e;--line:light-dark(#c4dde6,#1d4a5c)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 Inter,system-ui,sans-serif;overflow-x:clip}}
pre,.scroll{{overflow-x:auto}}.scroll a{{flex:none}}code{{overflow-wrap:anywhere}}html{{scroll-padding-top:72px}}
h1,h2,h3{{font-family:"Space Grotesk",Inter,sans-serif;font-weight:600;line-height:1.1}}
h1{{font-size:clamp(32px,5vw,50px);margin:0 0 12px}}h2{{font-size:clamp(24px,3.2vw,32px);margin:56px 0 14px;padding-top:12px;border-top:2px solid var(--ink)}}h3{{font-size:20px;margin:32px 0 8px}}
.wrap{{max-width:1240px;margin:0 auto;padding:0 20px}}
header{{background:var(--ice);padding:36px 0 28px}}
.hero{{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:32px;align-items:start}}
@media(max-width:860px){{.hero{{grid-template-columns:minmax(0,1fr)}}}}
.lead{{font-size:18px;max-width:62ch}}.lead b{{color:var(--pink)}}
.kpis{{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:18px;margin-top:22px}}
.kpi b{{display:block;font:600 30px/1.1 "Space Grotesk",sans-serif}}.kpi span{{color:var(--mute);font-size:14px}}
.bars div.r{{display:grid;grid-template-columns:13em minmax(0,1fr) 3em;gap:8px;align-items:center;font-size:14px;margin:5px 0}}
.bars i{{display:block;height:14px;background:var(--line)}}.bars .w i{{background:var(--pink)}}.bars .w{{font-weight:600}}
figure{{margin:0}}figcaption{{color:var(--mute);font-size:13px;margin-top:6px}}
nav.scroll{{display:flex;gap:6px;white-space:nowrap;padding:10px 0;border-bottom:1px solid var(--line);background:var(--bg)}}
nav a{{color:var(--ink);text-decoration:none;font-size:14px;padding:6px 10px;border-radius:4px;background:var(--ice)}}nav a:focus-visible,nav a:hover{{outline:2px solid var(--pink)}}
@media(min-width:900px){{nav.scroll{{position:sticky;top:0;z-index:5}}}}
main{{padding-bottom:80px}}main p,main li{{max-width:75ch}}
table{{border-collapse:collapse;font-size:14px;margin:12px 0;width:100%}}th,td{{border-bottom:1px solid var(--line);padding:7px 8px;text-align:left;vertical-align:top}}th{{background:var(--ice);font-weight:600}}
td:has(strong){{}}blockquote{{margin:16px 0;padding:12px 16px;background:var(--ice);border-left:4px solid var(--pink)}}
pre{{background:var(--ice);padding:14px;font-size:13px}}a{{color:inherit}}
#growth{{width:100%;height:260px;display:block}}
.chart{{background:var(--bg);padding:14px;border:1px solid var(--line)}}
@media(max-width:600px){{table{{font-size:13px}}}}
</style></head><body>
<header><div class="wrap"><div class="hero"><div>
<h1>Ayudas y subvenciones en España, mareas y pesca en EE. UU.: dos webs que se actualizan solas</h1>
<p class="lead">Versión 2: diez nichos nuevos analizados con presupuesto mínimo. Propuesta: <b>buscador de ayudas y subvenciones</b> (API oficial de la BDNS, España) y <b>mareas y horas de pesca por estación</b> (API de NOAA, EE. UU.). Las dos se actualizan cada día sin IA de pago, comparten motor técnico y cuestan ~2 €/mes. Pendiente de tu aprobación.</p>
<div class="kpis"><div class="kpi"><b>~1.190 €/mes</b><span>ingresos conjuntos realistas al mes 12 (no garantizados)</span></div><div class="kpi"><b>3,5 € · 7 $</b><span>RPM de página supuesto ES · US</span></div><div class="kpi"><b>~2 €/mes</b><span>coste total (dos dominios)</span></div><div class="kpi"><b>180 días</b><span>primer punto de decisión de continuar o pivotar</span></div></div>
</div><div>
<figure class="chart"><svg id="growth" role="img" aria-label="Visitas diarias previstas, escenario realista"></svg><figcaption>Visitas/día previstas, escenario realista (<span style="color:var(--pink)">EE. UU.</span> · España). Hipótesis propias.</figcaption></figure>
</div></div></div></header>
<nav class="scroll" aria-label="Secciones"><div class="wrap" style="display:flex;gap:6px">{nav}</div></nav>
<main class="wrap">
<h2 id="matriz-visual">Puntuación de los nichos (v2 + ganadores v1 re-puntuados)</h2>
<div class="bars">{"".join(f'<div class="r{" w" if w else ""}"><span>{n}</span><i style="width:{s}%"></i><span>{s}</span></div>' for n, s, w in scores)}</div>
{body}
</main>
<script>{{
const g={json.dumps(growth)};const svg=document.getElementById('growth');
const draw=()=>{{const W=svg.clientWidth||600,H=svg.clientHeight||260,p={{l:48,r:16,t:16,b:30}};const mx=7000;
const x=d=>p.l+(W-p.l-p.r)*d/730,y=v=>H-p.b-(H-p.t-p.b)*v/mx;const css=getComputedStyle(document.documentElement);
const ink=css.getPropertyValue('--ink').trim()||'#06222e',line=css.getPropertyValue('--line').trim()||'#ccc';
const path=k=>g.days.map((d,i)=>(i?'L':'M')+x(d).toFixed(1)+' '+y(g[k][i]).toFixed(1)).join('');
let s='';[0,2000,4000,6000].forEach(v=>{{s+=`<line x1="${{p.l}}" x2="${{W-p.r}}" y1="${{y(v)}}" y2="${{y(v)}}" stroke="${{line}}"/><text x="${{p.l-6}}" y="${{y(v)+4}}" text-anchor="end" font-size="12" fill="currentColor">${{v.toLocaleString('es-ES')}}</text>`}});
[0,180,365,730].forEach(d=>{{s+=`<text x="${{x(d)}}" y="${{H-8}}" text-anchor="${{d==730?'end':d?'middle':'start'}}" font-size="12" fill="currentColor">día ${{d}}</text>`}});
s+=`<path d="${{path('es')}}" fill="none" stroke="${{ink}}" stroke-width="2.5"/><path d="${{path('us')}}" fill="none" stroke="#ff2e7e" stroke-width="3"/>`;
s+=`<text x="${{x(730)-4}}" y="${{y(6500)-8}}" text-anchor="end" font-size="13" fill="#ff2e7e">EE. UU. 6.500</text><text x="${{x(730)-4}}" y="${{y(6000)+44}}" text-anchor="end" font-size="13" fill="currentColor">España 6.000</text>`;
svg.innerHTML=s}};const ro=new ResizeObserver(draw);ro.observe(svg);draw();
}}</script></body></html>"""
(root/"informe.html").write_text(html)
print("ok", len(html))
