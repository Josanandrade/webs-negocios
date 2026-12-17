"""Modelo de puntuación y previsión financiera. Ejecutar: python3 modelo.py > ../modelo_salida.md
Todas las cifras de RPM y crecimiento son HIPÓTESIS propias (ver informe, sección 10)."""
W = dict(facilidad=.20, ingresos=.20, automat=.15, velocidad=.15, demanda=.10, ia=.10, coste=.05, riesgo=.05)
N = {
 # --- v2: nichos nuevos (presupuesto mínimo: "automatización" = automatizable SIN API de IA) ---
 "ES6 Buscador de ayudas y subvenciones (API BDNS)":                     (55,70,85,60,75,80,95,60),
 "ES7 Buscador de oposiciones y empleo público (API BOE + boletines)":   (45,50,70,50,75,80,95,75),
 "ES8 Tablas de mareas de España":                                       (40,40,55,45,55,90,90,60),
 "ES9 Farmacias de guardia por municipio":                               (50,40,35,50,65,90,85,50),
 "ES10 Calendario de pagos de prestaciones por banco":                   (30,55,30,45,85,50,95,50),
 "US6 Tide charts + fishing times by station (NOAA CO-OPS)":             (45,55,95,50,75,95,95,85),
 "US7 NPI healthcare-provider lookup (NPPES)":                           (40,75,95,45,70,85,85,45),
 "US8 SNAP/benefit deposit schedules by state":                          (35,55,40,50,85,55,95,40),
 "US9 Nonprofit/charity lookup (IRS data)":                              (25,60,85,35,55,80,85,75),
 "US10 Grants finder (Grants.gov API)":                                  (40,80,80,40,60,75,95,50),
 # --- v1 re-puntuados con presupuesto mínimo (sin IA: baja automatización) ---
 "ES1 (v1) Calendario laboral por municipio":                            (60,55,50,60,70,50,90,75),
 "US1 (v1) Garden planning by ZIP":                                      (55,70,65,55,70,65,90,85),
}
print("## Matriz de puntuación\n")
print("| Nicho | Facilidad 20% | Ingresos 20% | Automat. 15% | Velocidad 15% | Demanda 10% | Resist. IA 10% | Coste 5% | Riesgo 5% | **Total** |")
print("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|")
res = []
for n, s in N.items():
    t = sum(v*w for v, w in zip(s, W.values()))
    res.append((n, t)); print(f"| {n} | " + " | ".join(map(str, s)) + f" | **{t:.1f}** |")
print()
for n, t in sorted(res, key=lambda x: -x[1]): print(f"- {t:.1f} — {n}")

# ---------- Finanzas ----------
USD_EUR = 0.86  # hipótesis de tipo de cambio; revisar
SITES = {
 "ES": dict(pps=2.0, rpm=(2.0, 3.5, 6.0), cur="€", costs=(1, 1, 1)),        # ayudas: RPM página en € (AdSense)
 "US": dict(pps=1.8, rpm=(4.0, 7.0, 12.0), cur="$", costs=(1, 1, 1)),        # tides/fishing: RPM página en $; coste €/mes (presupuesto mínimo)
}
LEVELS = [100,500,1000,2500,5000,10000,25000,50000,100000]
def cost_at(level, base):
    # coste mensual en €: base + herramientas a partir de cierto tráfico
    return base + (0 if level < 10000 else 30 if level < 50000 else 100)  # herramientas SEO solo si se aprueba escalar
for k, s in SITES.items():
    print(f"\n## Ingresos {k} (pps={s['pps']}, RPM página {s['cur']} cons/real/opt={s['rpm']})\n")
    print(f"| Visitas/día | Visitas/mes | PV/mes | Ingreso/día cons | real | opt | Ingreso/mes cons | real | opt | Ingreso/año real | Coste/mes € (real) | Beneficio/mes € real |")
    print("|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|")
    for L in LEVELS:
        vm = L*30.4; pv = vm*s['pps']
        m = [pv*r/1000 for r in s['rpm']]
        d = [x/30.4 for x in m]
        c = cost_at(L, s['costs'][1])
        m_eur = m[1]*(USD_EUR if k=="US" else 1)
        print(f"| {L:,} | {vm:,.0f} | {pv:,.0f} | {d[0]:,.2f} | {d[1]:,.2f} | {d[2]:,.2f} | {m[0]:,.0f} | {m[1]:,.0f} | {m[2]:,.0f} | {m[1]*12:,.0f} | {c} | {m_eur-c:,.0f} |")
    print(f"\n**Tráfico necesario ({k}, escenario realista RPM {s['rpm'][1]} {s['cur']}, {s['pps']} pps):**\n")
    print("| Objetivo/mes | Visitas/mes | Visitas/día | (conservador) visitas/día |"); print("|---:|---:|---:|---:|")
    for g in [100,500,1000,3000,5000,10000]:
        gl = g/(USD_EUR if k=="US" else 1)  # objetivo en € -> moneda local
        vm = gl*1000/(s['pps']*s['rpm'][1]); vmc = gl*1000/(s['pps']*s['rpm'][0])
        print(f"| {g:,} € | {vm:,.0f} | {vm/30.4:,.0f} | {vmc/30.4:,.0f} |")

GROWTH = {  # visitas/día en día 30,60,90,180,365,730
 "ES": dict(cons=(5,15,40,150,500,1500), real=(10,50,150,600,2200,6000), opt=(30,150,450,1800,7000,20000)),
 "US": dict(cons=(3,10,30,150,500,1500), real=(10,40,120,600,2200,6500), opt=(30,120,400,1800,7000,22000)),
}
print("\n## Previsión de crecimiento (visitas/día e ingreso mensual a ese ritmo)\n")
print("| Sitio | Escenario | D30 | D60 | D90 | D180 | D365 | D730 | €/mes en D365 | €/mes en D730 |"); print("|---|---|---:|---:|---:|---:|---:|---:|---:|---:|")
for k, g in GROWTH.items():
    s = SITES[k]
    for i, (sc, v) in enumerate(g.items()):
        f = (USD_EUR if k=="US" else 1)*s['pps']*s['rpm'][i]*30.4/1000
        print(f"| {k} | {sc} | " + " | ".join(f"{x:,}" for x in v) + f" | {v[4]*f:,.0f} | {v[5]*f:,.0f} |")
