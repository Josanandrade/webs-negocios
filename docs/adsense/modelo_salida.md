## Matriz de puntuación

| Nicho | Facilidad 20% | Ingresos 20% | Automat. 15% | Velocidad 15% | Demanda 10% | Resist. IA 10% | Coste 5% | Riesgo 5% | **Total** |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| ES6 Buscador de ayudas y subvenciones (API BDNS) | 55 | 70 | 85 | 60 | 75 | 80 | 95 | 60 | **70.0** |
| ES7 Buscador de oposiciones y empleo público (API BOE + boletines) | 45 | 50 | 70 | 50 | 75 | 80 | 95 | 75 | **61.0** |
| ES8 Tablas de mareas de España | 40 | 40 | 55 | 45 | 55 | 90 | 90 | 60 | **53.0** |
| ES9 Farmacias de guardia por municipio | 50 | 40 | 35 | 50 | 65 | 90 | 85 | 50 | **53.0** |
| ES10 Calendario de pagos de prestaciones por banco | 30 | 55 | 30 | 45 | 85 | 50 | 95 | 50 | **49.0** |
| US6 Tide charts + fishing times by station (NOAA CO-OPS) | 45 | 55 | 95 | 50 | 75 | 95 | 95 | 85 | **67.8** |
| US7 NPI healthcare-provider lookup (NPPES) | 40 | 75 | 95 | 45 | 70 | 85 | 85 | 45 | **66.0** |
| US8 SNAP/benefit deposit schedules by state | 35 | 55 | 40 | 50 | 85 | 55 | 95 | 40 | **52.2** |
| US9 Nonprofit/charity lookup (IRS data) | 25 | 60 | 85 | 35 | 55 | 80 | 85 | 75 | **56.5** |
| US10 Grants finder (Grants.gov API) | 40 | 80 | 80 | 40 | 60 | 75 | 95 | 50 | **62.8** |
| ES1 (v1) Calendario laboral por municipio | 60 | 55 | 50 | 60 | 70 | 50 | 90 | 75 | **59.8** |
| US1 (v1) Garden planning by ZIP | 55 | 70 | 65 | 55 | 70 | 65 | 90 | 85 | **65.2** |

- 70.0 — ES6 Buscador de ayudas y subvenciones (API BDNS)
- 67.8 — US6 Tide charts + fishing times by station (NOAA CO-OPS)
- 66.0 — US7 NPI healthcare-provider lookup (NPPES)
- 65.2 — US1 (v1) Garden planning by ZIP
- 62.8 — US10 Grants finder (Grants.gov API)
- 61.0 — ES7 Buscador de oposiciones y empleo público (API BOE + boletines)
- 59.8 — ES1 (v1) Calendario laboral por municipio
- 56.5 — US9 Nonprofit/charity lookup (IRS data)
- 53.0 — ES8 Tablas de mareas de España
- 53.0 — ES9 Farmacias de guardia por municipio
- 52.2 — US8 SNAP/benefit deposit schedules by state
- 49.0 — ES10 Calendario de pagos de prestaciones por banco

## Ingresos ES (pps=2.0, RPM página € cons/real/opt=(2.0, 3.5, 6.0))

| Visitas/día | Visitas/mes | PV/mes | Ingreso/día cons | real | opt | Ingreso/mes cons | real | opt | Ingreso/año real | Coste/mes € (real) | Beneficio/mes € real |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 100 | 3,040 | 6,080 | 0.40 | 0.70 | 1.20 | 12 | 21 | 36 | 255 | 1 | 20 |
| 500 | 15,200 | 30,400 | 2.00 | 3.50 | 6.00 | 61 | 106 | 182 | 1,277 | 1 | 105 |
| 1,000 | 30,400 | 60,800 | 4.00 | 7.00 | 12.00 | 122 | 213 | 365 | 2,554 | 1 | 212 |
| 2,500 | 76,000 | 152,000 | 10.00 | 17.50 | 30.00 | 304 | 532 | 912 | 6,384 | 1 | 531 |
| 5,000 | 152,000 | 304,000 | 20.00 | 35.00 | 60.00 | 608 | 1,064 | 1,824 | 12,768 | 1 | 1,063 |
| 10,000 | 304,000 | 608,000 | 40.00 | 70.00 | 120.00 | 1,216 | 2,128 | 3,648 | 25,536 | 31 | 2,097 |
| 25,000 | 760,000 | 1,520,000 | 100.00 | 175.00 | 300.00 | 3,040 | 5,320 | 9,120 | 63,840 | 31 | 5,289 |
| 50,000 | 1,520,000 | 3,040,000 | 200.00 | 350.00 | 600.00 | 6,080 | 10,640 | 18,240 | 127,680 | 101 | 10,539 |
| 100,000 | 3,040,000 | 6,080,000 | 400.00 | 700.00 | 1,200.00 | 12,160 | 21,280 | 36,480 | 255,360 | 101 | 21,179 |

**Tráfico necesario (ES, escenario realista RPM 3.5 €, 2.0 pps):**

| Objetivo/mes | Visitas/mes | Visitas/día | (conservador) visitas/día |
|---:|---:|---:|---:|
| 100 € | 14,286 | 470 | 822 |
| 500 € | 71,429 | 2,350 | 4,112 |
| 1,000 € | 142,857 | 4,699 | 8,224 |
| 3,000 € | 428,571 | 14,098 | 24,671 |
| 5,000 € | 714,286 | 23,496 | 41,118 |
| 10,000 € | 1,428,571 | 46,992 | 82,237 |

## Ingresos US (pps=1.8, RPM página $ cons/real/opt=(4.0, 7.0, 12.0))

| Visitas/día | Visitas/mes | PV/mes | Ingreso/día cons | real | opt | Ingreso/mes cons | real | opt | Ingreso/año real | Coste/mes € (real) | Beneficio/mes € real |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 100 | 3,040 | 5,472 | 0.72 | 1.26 | 2.16 | 22 | 38 | 66 | 460 | 1 | 32 |
| 500 | 15,200 | 27,360 | 3.60 | 6.30 | 10.80 | 109 | 192 | 328 | 2,298 | 1 | 164 |
| 1,000 | 30,400 | 54,720 | 7.20 | 12.60 | 21.60 | 219 | 383 | 657 | 4,596 | 1 | 328 |
| 2,500 | 76,000 | 136,800 | 18.00 | 31.50 | 54.00 | 547 | 958 | 1,642 | 11,491 | 1 | 823 |
| 5,000 | 152,000 | 273,600 | 36.00 | 63.00 | 108.00 | 1,094 | 1,915 | 3,283 | 22,982 | 1 | 1,646 |
| 10,000 | 304,000 | 547,200 | 72.00 | 126.00 | 216.00 | 2,189 | 3,830 | 6,566 | 45,965 | 31 | 3,263 |
| 25,000 | 760,000 | 1,368,000 | 180.00 | 315.00 | 540.00 | 5,472 | 9,576 | 16,416 | 114,912 | 31 | 8,204 |
| 50,000 | 1,520,000 | 2,736,000 | 360.00 | 630.00 | 1,080.00 | 10,944 | 19,152 | 32,832 | 229,824 | 101 | 16,370 |
| 100,000 | 3,040,000 | 5,472,000 | 720.00 | 1,260.00 | 2,160.00 | 21,888 | 38,304 | 65,664 | 459,648 | 101 | 32,840 |

**Tráfico necesario (US, escenario realista RPM 7.0 $, 1.8 pps):**

| Objetivo/mes | Visitas/mes | Visitas/día | (conservador) visitas/día |
|---:|---:|---:|---:|
| 100 € | 9,228 | 304 | 531 |
| 500 € | 46,142 | 1,518 | 2,656 |
| 1,000 € | 92,285 | 3,036 | 5,312 |
| 3,000 € | 276,855 | 9,107 | 15,937 |
| 5,000 € | 461,425 | 15,178 | 26,562 |
| 10,000 € | 922,850 | 30,357 | 53,125 |

## Previsión de crecimiento (visitas/día e ingreso mensual a ese ritmo)

| Sitio | Escenario | D30 | D60 | D90 | D180 | D365 | D730 | €/mes en D365 | €/mes en D730 |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| ES | cons | 5 | 15 | 40 | 150 | 500 | 1,500 | 61 | 182 |
| ES | real | 10 | 50 | 150 | 600 | 2,200 | 6,000 | 468 | 1,277 |
| ES | opt | 30 | 150 | 450 | 1,800 | 7,000 | 20,000 | 2,554 | 7,296 |
| US | cons | 3 | 10 | 30 | 150 | 500 | 1,500 | 94 | 282 |
| US | real | 10 | 40 | 120 | 600 | 2,200 | 6,500 | 725 | 2,141 |
| US | opt | 30 | 120 | 400 | 1,800 | 7,000 | 22,000 | 3,953 | 12,424 |
