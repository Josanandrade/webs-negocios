"""Modelo de puntuación y previsión financiera. Ejecutar: python3 modelo.py > ../modelo_salida.md
Todas las cifras de RPM y crecimiento son HIPÓTESIS propias (ver informe, sección 10)."""
W = dict(facilidad=.20, ingresos=.20, automat=.15, velocidad=.15, demanda=.10, ia=.10, coste=.05, riesgo=.05)
N = {
 "ES1 Calendario laboral por municipio + calculadoras de fechas/plazos": (60,55,75,60,70,50,90,75),
 "ES2 Calculadoras de nómina / IRPF / finiquito / paro":                 (30,75,75,35,80,65,90,60),
 "ES3 Precio de la luz PVPC por horas":                                  (20,70,90,30,85,85,85,65),
 "ES4 Precio de carburantes por municipio y gasolinera":                 (40,55,85,45,70,75,80,55),
 "ES5 Notas de corte y calculadora de nota PAU/FP":                      (45,40,50,45,55,60,85,70),
 "US1 Garden planning by ZIP (frost dates, planting calendar, zones) + yard calculators": (55,70,80,55,70,65,90,85),
 "US2 DIY / home-improvement calculators":                               (35,75,70,40,85,70,90,85),
 "US3 Sales-tax rates by ZIP/city + calculators":                        (35,70,65,40,70,55,75,55),
 "US4 Pet-care calculators (food, age, toxicity)":                       (40,60,60,45,65,55,90,45),
 "US5 Solunar fishing times & best fishing days by location":            (50,45,85,50,55,85,90,80),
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
 "ES": dict(pps=1.6, rpm=(1.5, 3.0, 5.0), cur="€", costs=(15, 25, 40)),       # RPM página en € (AdSense)
 "US": dict(pps=1.9, rpm=(5.0, 10.0, 18.0), cur="$", costs=(15, 25, 40)),     # RPM página en $ (AdSense); costes en €
}
LEVELS = [100,500,1000,2500,5000,10000,25000,50000,100000]
def cost_at(level, base):
    # coste mensual en €: base + herramientas a partir de cierto tráfico
    return base + (0 if level < 5000 else 30 if level < 25000 else 100)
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
 "ES": dict(cons=(5,15,40,120,400,1200), real=(10,40,120,450,1800,5000), opt=(30,120,350,1500,5500,15000)),
 "US": dict(cons=(3,10,30,120,450,1300), real=(8,30,100,450,1800,5500), opt=(25,100,300,1400,5500,18000)),
}
print("\n## Previsión de crecimiento (visitas/día e ingreso mensual a ese ritmo)\n")
print("| Sitio | Escenario | D30 | D60 | D90 | D180 | D365 | D730 | €/mes en D365 | €/mes en D730 |"); print("|---|---|---:|---:|---:|---:|---:|---:|---:|---:|")
for k, g in GROWTH.items():
    s = SITES[k]
    for i, (sc, v) in enumerate(g.items()):
        f = (USD_EUR if k=="US" else 1)*s['pps']*s['rpm'][i]*30.4/1000
        print(f"| {k} | {sc} | " + " | ".join(f"{x:,}" for x in v) + f" | {v[4]*f:,.0f} | {v[5]*f:,.0f} |")
