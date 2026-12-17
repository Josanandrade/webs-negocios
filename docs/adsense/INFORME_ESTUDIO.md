# Estudio de mercado y plan de negocio: dos webs monetizadas con Google AdSense

**Fecha:** 17-12-2026 · **Versión:** 2.0 · **Estado:** pendiente de aprobación (nichos y presupuesto)

> **Qué cambia respecto a la v1** (a petición tuya): (1) se investigan **diez nichos nuevos** (cinco por mercado), distintos de los diez de la v1; (2) el **presupuesto pasa a ser el mínimo (~2 €/mes, sin API de IA)**. La v1 se conserva en `INFORME_ESTUDIO_v1.md`.
>
> **Cómo leer las cifras:** **[V]** verificado en fuente primaria u oficial · **[T]** estimación de terceros (Semrush/Ahrefs/Similarweb: modelos, no analítica real) · **[P]** cálculo o hipótesis propia · **[N/D]** no obtenido. Fuentes consultadas el 17-12-2026 (`FUENTES.md`).

---

## 1. Resumen ejecutivo

**El presupuesto mínimo cambia qué nicho conviene.** Sin una API de IA de pago, nada "inteligente" se ejecuta sin una sesión conmigo. Por eso la operación diaria autónoma tiene que ser **100 % determinista**: leer una API oficial, validar y regenerar páginas. Los nichos de la v1 dependían de la IA para extraer datos de los boletines (España) o redactar guías (EE. UU.). Los nuevos ganadores se alimentan **solos** de APIs públicas estructuradas.

| | Proyecto A · España (ES) | Proyecto B · Estados Unidos (EN) |
|---|---|---|
| **Nicho** | **Buscador de ayudas y subvenciones** abiertas, por comunidad, provincia, perfil (autónomos, pymes, particulares, entidades) y tema, alimentado a diario por la **API de la BDNS** (Base de Datos Nacional de Subvenciones) | **Mareas y horas de pesca por estación**: mareas de hoy, 7 días y mes, salida y puesta de sol y luna, y tabla solunar, alimentado por la **API CO-OPS de NOAA** y cálculos astronómicos propios |
| **Puntuación** | **70,0** / 100 (1.º de 12 en total) | **67,8** / 100 (1.º de los nichos de EE. UU.) |
| **Por qué** | Demanda alta y recurrente (cada semana se abren convocatorias nuevas), **la IA no conoce las convocatorias abiertas hoy**, el portal oficial es poco usable y la competencia está fragmentada (guías, prensa, consultoras) | Resistencia a la IA máxima (dato diario por lugar), **automatización total sin IA**, visitas diarias repetidas, y varios sitios con millones de visitas al mes demuestran que el mercado admite a más de un actor |
| **Prueba de mercado** | El portal oficial infosubvenciones tuvo **7,5 M de visitas en sus primeros 11 meses** [V/T, datos.gob.es] y no está optimizado para buscadores | tide-forecast.com 2-4,8 M/mes, tideschart.com 2,1-2,4 M/mes, tides4fishing.com 0,5-0,8 M/mes [T, Semrush]. El fundador de tideschart (proyecto privado de Australia) declara **55 M de visitas/año** [T, autodeclarado] |
| **Riesgo principal** | Precisión de plazos y estados (los datos de la BDNS "pueden corregirse" [V]); páginas de convocatorias que caducan; tema de dinero (YMYL) | Competencia ya consolidada; anuncios peor pagados que en finanzas; dependencia de una sola API (mitigada guardando caché de las predicciones anuales) |

**Sinergia:** ambos son el mismo producto técnico, *API oficial → normalizar → validar → páginas estáticas regeneradas cada día*. Mismo motor, mismo flujo de publicación en GitHub Actions y mismo panel. Coste de alojamiento: 0 €.

**Economía (hipótesis realistas [P], no garantizadas):**
- Ingreso por cada 1.000 páginas vistas (RPM de página): ES ≈ **3,5 €** (temática de empresa y finanzas); EE. UU. ≈ **7 $** (ocio al aire libre, náutica, pesca).
- Cada 1.000 visitas/día ≈ **213 €/mes (ES)** y ≈ **383 $/mes (EE. UU.)**.
- **A 12 meses:** ~2.200 visitas/día por sitio → **~470 €/mes (ES) + ~725 €/mes (EE. UU.) ≈ 1.190 €/mes**. **A 24 meses:** ≈ **3.400 €/mes**.
- **Coste: ~25 € el primer año (2 dominios) ≈ 2 €/mes.** Punto de equilibrio: **~10 visitas/día** por sitio.

**Lo que cambia por el presupuesto mínimo (debes saberlo):**
1. **Lo que funciona solo, sin Claude:** datos, validación, despliegues, sitemaps, IndexNow, métricas, alertas e informes con plantilla. Es ~70-75 % de la operación.
2. **Lo que requiere una sesión conmigo:** guías editoriales, herramientas nuevas, análisis competitivo profundo, decisiones. Propongo **una sesión semanal programada** que tú solo tienes que abrir (≈ 5 min de tu tiempo, incluido en tu dedicación).
3. **Ritmo:** el contenido editorial crece más despacio que con IA de pago, lo que se compensa con nichos donde **los datos son el contenido**.

**Tu dedicación:** ~1,5-2 h en la semana 1 y **20-40 min/semana** después (contando abrir la sesión semanal).

**Criterio de abandono:** si a los **180 días** un sitio no supera **10.000 impresiones/semana** en Search Console y **50 % de páginas indexables indexadas**, cambio de enfoque; si a los **12 meses** no genera **100 €/mes**, pivote al siguiente nicho (ES7 oposiciones / US1 jardín de la v1). Pérdida máxima acotada: ~25 € y tiempo.

---

## 2. Metodología y limitaciones

Igual que en la v1: búsquedas, fichas públicas gratuitas de Semrush/Ahrefs/Similarweb, documentación oficial y catálogos de datos abiertos.

**Limitaciones:** (1) sin Keyword Planner ni herramientas de pago, **los volúmenes son estimaciones [P] de confianza baja** que se validan en la semana 1 antes de comprar dominios; (2) el tráfico de los competidores es [T] y puede desviarse ±50 %, con instantáneas de 2025-2026 de meses no siempre fechados; (3) no hay datos oficiales de RPM por país y temática, así que los RPM son hipótesis [P]; (4) antigüedad de los dominios y páginas indexadas por competidor: [N/D], tarea de la semana 1.

**Contexto verificado que condiciona la selección** (detalle en la v1, §2): los AI Overviews reducen el CTR informativo entre un 38 % y un 58 % [T]; la política de contenido a escala de Google sigue vigente en 2026 [T]; y en el EEE AdSense exige una CMP certificada con TCF [V]. **Consecuencia:** se prioriza el **dato fresco, local y oficial** que la IA no tiene, y **solo se indexan páginas con datos sustanciales y únicos**.

**Ajuste de criterio con el presupuesto mínimo:** "Capacidad de automatización" se puntúa ahora como **automatizable sin API de IA**. Los dos ganadores de la v1 se han vuelto a puntuar con este criterio para compararlos de forma justa (§7).

---

## 3. Mercado español: las cinco oportunidades nuevas

### ES6 · Buscador de ayudas y subvenciones (API BDNS) ✅ GANADOR ES
- **Necesidad:** "ayudas autónomos 2027 [comunidad]", "subvenciones pymes [provincia]", "ayudas alquiler jóvenes [comunidad]", "ayudas placas solares [comunidad]", "kit digital", "subvenciones asociaciones", "ayudas contratación", "ayudas agricultores", "ayudas eficiencia energética vivienda". Demanda **permanente**, con picos cuando se abren las convocatorias.
- **Dato oficial:** la BDNS, regulada por el art. 20 de la Ley General de Subvenciones y el RD 130/2019, ofrece una **API REST con JSON**, con consulta por código y por filtros, y exportación en CSV/XLS [V, alta]. Datos dinámicos que pueden corregirse [V].
- **Volumen [P, baja]:** varios millones de búsquedas/año en el clúster. Indicio: 7,5 M de visitas al portal oficial en 11 meses [V/T].
- **Competencia [V: SERP]:** infosubvenciones (oficial), Plataforma Pyme (Ministerio), sedes autonómicas, infoautonomos.com, iberley.es, prensa económica, pedirayudas.com, ayudatpymes.com y consultoras. **Ninguno combina** cobertura nacional + filtro por perfil + estado y plazo claros + avisos.
- **Hueco:** fichas claras (qué es, para quién, importe, plazo con cuenta atrás, enlace a la sede oficial), páginas de agrupación por comunidad × perfil × tema, **calendario de plazos** y **alertas por email** ("ayudas nuevas para autónomos en Andalucía").
- **RPM [P, baja-media]:** 2-6 € (audiencia de autónomos y empresas: anunciantes de gestorías, banca, software, energía).
- **Resistencia a la IA:** alta (convocatorias de esta semana, con plazos vivos).
- **Automatización sin IA:** alta. Las fichas salen de campos estructurados (título, órgano, beneficiarios, sector, región, fechas, importe, bases y enlace). Mis sesiones aportan solo las guías editoriales y las mejoras de plantilla.
- **Riesgos:** YMYL moderado (mitigación: enlace a la fuente oficial, fecha de la última sincronización y aviso de "verifica en la sede"); **no publicar datos de beneficiarios personas físicas** (RGPD); convocatorias que caducan (ciclo de vida definido en §11); fichas pobres (solo se indexan las que tienen datos suficientes).
- **Expansión:** fondos europeos (portal de Funding & Tenders de la UE, con API pública), Portugal, Latinoamérica.

### ES7 · Buscador de oposiciones y empleo público (BOE + boletines)
- **Competidores:** buscaoposiciones.com, con **185-286 K visitas/mes** (abr-jun 2025); opobusca.com, **112-151 K/mes** (2025); mad.es, 390 K/mes; academias (opositatest.com, 525 K/mes; masterd.es, 663 K/mes) [T, Semrush].
- **Dato:** API de sumarios del BOE (JSON/XML) [V], pero las ofertas autonómicas y locales están en ~60 boletines con formatos dispares (sin IA, cobertura parcial).
- **Veredicto:** demanda enorme y fiel (los opositores consultan a diario), pero RPM bajo-medio y el sector está copado por academias con mucho presupuesto. **Segundo en España** y primer pivote.

### ES8 · Tablas de mareas de España
- **Competencia:** tablademareas.com (mismo grupo que tides4fishing.com), Puertos del Estado, apps. **Dato:** las predicciones españolas no tienen una API abierta clara (Puertos del Estado / IHM: licencia por verificar). **Veredicto:** demanda menor y dato menos accesible que en EE. UU.

### ES9 · Farmacias de guardia por municipio
- **Ventajas:** recurrencia diaria y resistencia a la IA máxima. **Inconvenientes:** los datos están repartidos entre ~50 colegios provinciales de farmacéuticos, sin API y con condiciones de reutilización a revisar. Automatizarlo exigiría scraping frágil. **Veredicto:** descartado por riesgo legal y técnico.

### ES10 · Calendario de pagos de prestaciones (paro, pensiones, IMV) por banco
- **Volumen:** muy alto y mensual. **Competencia:** prensa (Marca, AS, 20minutos, El Economista) con artículos diarios en Discover. **Dato:** anuncios de cada banco, sin fuente oficial estructurada. Sin IA, actualizarlo es manual. **Veredicto:** descartado.

## 4. Mercado estadounidense: las cinco oportunidades nuevas

### US6 · Mareas + horas de pesca por estación (NOAA CO-OPS) ✅ GANADOR EE. UU.
- **Necesidad:** "tide chart [place]", "tides [beach] today", "high tide [town]", "fishing times [place]", "best time to fish today [place]", "sunrise [beach]". Bañistas, pescadores, kayak, surf, mariscadores y náutica.
- **Dato oficial:** la API CO-OPS de NOAA devuelve **predicciones de marea** (altas y bajas o intervalos de 15 min) en JSON, XML o CSV. Las tablas anuales oficiales se publican el 1 de octubre para el año siguiente [V, alta]. Salida y puesta de sol y luna, fases lunares y periodos solunares se **calculan localmente** con librerías astronómicas de código abierto (sin depender de terceros). Licencia: los datos federales suelen ser de dominio público; **confirmación explícita pendiente en la semana 1** (contacto oficial: tide.predictions@noaa.gov).
- **Competencia [T, Semrush]:** tide-forecast.com (2,05 M en abril; 4,1-4,8 M en ene-mar), tideschart.com (2,1-2,4 M/mes), tides4fishing.com (0,5-0,8 M/mes), usharbors.com, tidesnear.me, tidesandcurrents.noaa.gov (oficial, poco usable).
- **Caso de viabilidad para un equipo pequeño:** tideschart.com figura como entidad comercial privada con sede en Melbourne y su fundador declara 55 M de visitas al año [T, autodeclarado, no verificado].
- **Hueco:** páginas rapidísimas (los competidores cargan muchos anuncios y scripts), mareas + sol + luna + solunar + "mejor hora para pescar hoy" en **una sola vista**, "¿marea alta o baja ahora?" en tiempo real (calculado en el navegador), calendario mensual imprimible, exportación .ics y avisos ("marea baja al amanecer este sábado").
- **RPM [P, baja-media]:** 4-12 $ (náutica, pesca, seguros de embarcación, viajes de costa). Estacionalidad media: pico de mayo a septiembre, con demanda todo el año en Florida, el Golfo, California y Hawái.
- **Resistencia a la IA:** máxima (hora exacta de la marea de hoy en un punto concreto).
- **Automatización sin IA:** **total**. Descarga anual de las predicciones + actualización diaria de la vista + cálculos locales.
- **Riesgos:** competencia consolidada (el long-tail de estaciones pequeñas es la vía de entrada); seguridad (aviso de que no sirve para navegación: "not for navigation"); dependencia de NOAA (caché anual en git).
- **Expansión:** Canadá (CHS), Reino Unido (licencia UKHO: restringida), Australia; versión en español para Puerto Rico y Florida.

### US7 · Buscador de profesionales sanitarios por número NPI (NPPES)
- **Competencia:** npidb.org (1,3-1,8 M/mes), npiprofile.com (~0,8 M/mes) [T]. Datos mensuales gratuitos del NPPES y automatización total. **Problema:** más de 7 millones de registros idénticos a los de decenas de directorios → riesgo alto de contenido a escala y de "páginas duplicadas de bajo valor"; datos de personas físicas. **Puntuación 66,0**, muy cerca de US6, pero su **riesgo (45 frente a 85) lo descarta como primera opción**.

### US8 · Calendarios de depósito de SNAP y otros beneficios por estado
- **Competencia:** Propel, prensa (Newsweek, GOBankingRates), agregadores con fechas contradictorias [V: SERP]. Audiencia vulnerable, cambios normativos frecuentes y fechas por estado y por dígito de caso que cambian (Connecticut cambió en marzo de 2026 [V]). **Descartado** por riesgo de desinformación.

### US9 · Buscador de organizaciones sin ánimo de lucro (datos del IRS)
- **Competencia:** ProPublica Nonprofit Explorer, Candid, Charity Navigator: autoridad muy alta. **Descartado.**

### US10 · Buscador de subvenciones federales (API Grants.gov)
- **Dato:** el endpoint `search2` de la API de Grants.gov es accesible sin autenticación [V, media]. grants.gov: 1,28 M visitas/mes [T]. **RPM muy alto**, pero el clúster "free government grants" está plagado de estafas, lo que supone un riesgo de políticas de anuncios y de reputación, y la audiencia real (organizaciones) busca poco en Google. **Puntuación 62,8.** Interesante como versión estadounidense de ES6 en el futuro (mismo motor).

---

## 5. Estudio de la competencia de los ganadores

### 5.1 ES6: ayudas y subvenciones

| Competidor | Tráfico | Fuentes / modelo | Fortalezas | Debilidades / hueco |
|---|---|---|---|---|
| infosubvenciones (portal oficial del SNPSAP) | 7,5 M de visitas en 11 meses (~680 K/mes) [V/T, datos.gob.es] | Directo + orgánico; público, sin anuncios | Exhaustivo y oficial | Interfaz de base de datos, sin fichas legibles ni filtros por perfil; no está pensado para posicionar |
| Plataforma Pyme (Ministerio) | [N/D] | Público | Guía por comunidad y sector [V] | Diseño antiguo, poco frecuente |
| infoautonomos.com | [N/D] | Orgánico + afiliación y servicios | Marca entre autónomos | Guías generales, no un buscador vivo |
| iberley.es | [N/D] | Orgánico + suscripción jurídica | Fichas por convocatoria [V: SERP] | Orientado a profesionales del derecho, muro de pago parcial |
| Sedes autonómicas (p. ej., sede.comunidad.madrid) | n/a | Público | Fuente primaria | Una por comunidad: el usuario tiene que saber dónde buscar |
| Prensa económica y blogs (finantresnoticias, emprendedores.es, holded.com) | [N/D] | Discover + orgánico, display | Rapidez y actualidad | Artículos que caducan, sin filtros |
| pedirayudas.com / ayudatpymes.com | [N/D]; pedirayudas recibe un 37,6 % de su tráfico de un solo referente [T] | Display / servicios | Nicho similar | Cobertura y calidad por verificar en la S1 |

**Las 8 preguntas (ES6):** (1) *Tráfico:* el portal oficial ronda ~680 K visitas/mes [V/T]; las webs privadas [N/D] (tarea S1). (2) *Cómo:* autoridad oficial y tráfico directo. (3) *Tiempo:* [N/D]. (4) *Qué hacen mejor:* exhaustividad. (5) *Qué haremos mejor:* fichas legibles, filtros por perfil, cuenta atrás del plazo, agrupaciones por comunidad × perfil × tema, alertas y velocidad. (6) *¿Realista?* Captar 60-150 K visitas/mes en 18-24 meses es realista-optimista [P]. (7) *Recursos:* motor + plantillas + 20-30 guías de calidad redactadas en las sesiones. (8) *Ingresos con 100 K visitas/mes:* 100 K × 2 páginas/visita × 3,5 € ≈ **700 €/mes** [P].

### 5.2 US6: mareas y pesca

| Competidor | Tráfico [T, Semrush] | Media diaria (aprox.) | Modelo | Fortalezas | Debilidades / hueco |
|---|---|---|---|---|---|
| tide-forecast.com | 2,05 M (abr) · 4,1-4,8 M (ene-mar, año no indicado) | ~70-160 K/día | Display | Cobertura mundial, antigüedad | Mucha publicidad, interfaz recargada |
| tideschart.com | 2,1-2,4 M/mes; 55 M/año declarados por su fundador | ~70-80 K/día | Display | Diseño limpio, cobertura mundial, proyecto privado pequeño | Poca profundidad en pesca local |
| tides4fishing.com | 0,5-0,8 M/mes | ~16-27 K/día | Display + app | Enfoque en pesca (solunar), multilingüe | Interfaz cargada |
| usharbors.com | [N/D] (ficha en Semrush, ene-2026) | [N/D] | Display | Especializado en EE. UU. | Diseño anticuado |
| tidesnear.me | [N/D] (ficha en Ahrefs) | [N/D] | Display | Enfoque en "cerca de mí" | Por analizar en S1 |
| tidesandcurrents.noaa.gov | n/a | n/a | Público | Fuente oficial | Interfaz técnica, no para el público general |

**Las 8 preguntas (US6):** (1) *Tráfico:* los tres líderes suman ~5-8 M de visitas/mes [T]. (2) *Cómo:* una página por estación o localidad, recurrencia diaria y marcador en el navegador. (3) *Tiempo:* [N/D] (por verificar con el archivo web). (4) *Qué hacen mejor:* cobertura y antigüedad. (5) *Qué haremos mejor:* velocidad (<50 KB de HTML), mareas + pesca + sol y luna en una vista, "ahora mismo" en vivo, avisos e imprimibles; empezando por EE. UU. con todas las estaciones de NOAA y nombres de playas y pueblos asociados. (6) *¿Realista?* El 2-3 % del tráfico conjunto de los líderes (150-250 K visitas/mes) en 18-24 meses es un escenario realista-optimista [P]. (7) *Recursos:* motor + datos NOAA + librería astronómica; casi sin contenido editorial. (8) *Ingresos con 200 K visitas/mes:* 200 K × 1,8 páginas/visita × 7 $ ≈ **2.520 $/mes** [P].

### 5.3 Resto de nichos nuevos

| Nicho | Competidores | Dato clave |
|---|---|---|
| ES7 | buscaoposiciones.com, opobusca.com, mad.es, opositatest.com, masterd.es | 112-390 K visitas/mes los buscadores; academias con presupuesto [T] |
| ES8 | tablademareas.com, Puertos del Estado, apps de pesca, tides4fishing.com, AEMET | Dato sin API abierta clara |
| ES9 | Colegios de farmacéuticos (~50), apps, Google Maps | Dato fragmentado y sin licencia clara |
| ES10 | Marca, AS, 20minutos, El Economista, webs de los bancos | Dominado por la prensa en Discover |
| US7 | npidb.org, npiprofile.com, npino.com, NPPES, Healthgrades | 0,8-1,8 M visitas/mes [T]; riesgo de contenido duplicado |
| US8 | Propel, Newsweek, GOBankingRates, MoneyLion, agregadores | Fechas contradictorias entre fuentes [V] |
| US9 | ProPublica, Candid, Charity Navigator, GuideStar, IRS | Autoridad muy alta |
| US10 | grants.gov, GrantWatch, Instrumentl, Candid, Grantforward | Clúster con estafas; audiencia B2B |

---

## 6. Matriz comparativa de puntuaciones (v2)

Pesos: los originales. "Automatización" = **automatizable sin API de IA**. Se incluyen los ganadores de la v1 con la nueva puntuación de automatización.

| Nicho | Facil. 20 % | Ingr. 20 % | Autom. 15 % | Veloc. 15 % | Dem. 10 % | IA 10 % | Coste 5 % | Riesgo 5 % | **Total** |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **ES6** Ayudas y subvenciones (BDNS) | 55 | 70 | 85 | 60 | 75 | 80 | 95 | 60 | **70,0** |
| **US6** Mareas + pesca (NOAA) | 45 | 55 | 95 | 50 | 75 | 95 | 95 | 85 | **67,8** |
| US7 NPI (NPPES) | 40 | 75 | 95 | 45 | 70 | 85 | 85 | 45 | 66,0 |
| US1 (v1) Jardín por ZIP, re-puntuado | 55 | 70 | 65 | 55 | 70 | 65 | 90 | 85 | 65,2 |
| US10 Subvenciones federales (Grants.gov) | 40 | 80 | 80 | 40 | 60 | 75 | 95 | 50 | 62,8 |
| ES7 Oposiciones (BOE) | 45 | 50 | 70 | 50 | 75 | 80 | 95 | 75 | 61,0 |
| ES1 (v1) Calendario laboral, re-puntuado | 60 | 55 | 50 | 60 | 70 | 50 | 90 | 75 | 59,8 |
| US9 Sin ánimo de lucro (IRS) | 25 | 60 | 85 | 35 | 55 | 80 | 85 | 75 | 56,5 |
| ES8 Mareas España | 40 | 40 | 55 | 45 | 55 | 90 | 90 | 60 | 53,0 |
| ES9 Farmacias de guardia | 50 | 40 | 35 | 50 | 65 | 90 | 85 | 50 | 53,0 |
| US8 SNAP por estado | 35 | 55 | 40 | 50 | 85 | 55 | 95 | 40 | 52,2 |
| ES10 Pagos de prestaciones | 30 | 55 | 30 | 45 | 85 | 50 | 95 | 50 | 49,0 |

Reproducible en `scripts/modelo.py` (la v1 está en `scripts/modelo_v1.py`). **Sensibilidad:** US6 supera a US7 por solo 1,8 puntos. Si NOAA no confirmara la reutilización libre de sus predicciones, US7 quedaría descartado igualmente por su riesgo, y el sustituto sería US1 (v1).

## 7. Selección y justificación

- **ES6 gana** porque reúne lo que el presupuesto mínimo necesita: **datos oficiales estructurados que se actualizan solos**, demanda que **la IA no puede satisfacer** (convocatorias abiertas hoy) y anuncios mejor pagados que la media española (empresa y finanzas). Supera a ES1 (v1) porque ES1 necesitaba IA para leer decenas de boletines en PDF.
- **US6 gana** por automatización total, resistencia máxima a la IA y recurrencia diaria. Paga menos por página que jardín (US1), pero compensa con **más visitas por usuario** y **cero coste de contenido**. El mercado está demostrado por un proyecto privado pequeño (tideschart) con decenas de millones de visitas al año.
- **Motor compartido:** `fuente API → caché versionada en git → validadores → generador estático → despliegue`. Lo que se construye para uno sirve para el otro y para los pivotes (ES7, US10).

---

## 8. Estimación de tráfico

Supuestos [P]: lanzamiento técnico en la semana 3 (ES) y la semana 5 (US). ES se beneficia de la avalancha de convocatorias de enero a marzo de 2027. US llega a su primera temporada alta (mayo-septiembre de 2027) con 4-8 meses de antigüedad.

| Visitas/día | Día 30 | Día 60 | Día 90 | Día 180 | Día 365 | Día 730 |
|---|---:|---:|---:|---:|---:|---:|
| ES conservador | 5 | 15 | 40 | 150 | 500 | 1.500 |
| **ES realista** | 10 | 50 | 150 | 600 | 2.200 | 6.000 |
| ES optimista | 30 | 150 | 450 | 1.800 | 7.000 | 20.000 |
| US conservador | 3 | 10 | 30 | 150 | 500 | 1.500 |
| **US realista** | 10 | 40 | 120 | 600 | 2.200 | 6.500 |
| US optimista | 30 | 120 | 400 | 1.800 | 7.000 | 22.000 |

**Condiciones:** el escenario *realista* requiere >60 % de indexación a 6 meses, CTR ≥ 3 % en el long-tail y un 25 % de usuarios que repiten. El *optimista* requiere además enlaces desde asociaciones de autónomos, cámaras de comercio, clubes de pesca o tiendas de cebo, y presencia en "Top stories" o Discover (ES). El *conservador* corresponde a una indexación lenta y a AI Overviews en las consultas genéricas.

## 9. Previsión económica

**Fórmula:** `Ingresos = Páginas vistas / 1.000 × RPM de página`, con `Páginas vistas = Visitas × páginas por sesión`. Hipótesis [P]: ES 2,0 páginas por sesión y RPM 2 / **3,5** / 6 €; US 1,8 páginas por sesión y RPM 4 / **7** / 12 $; 1 $ = 0,86 €. Coste por sitio: ~1 €/mes (dominio). +30 €/mes de herramientas SEO desde 10.000 visitas/día y +100 € desde 50.000, **solo si lo apruebas**.

### 9.1 España (€)

| Visitas/día | Visitas/mes | Páginas vistas/mes | €/día real | €/mes cons. | **€/mes real** | €/mes opt. | €/año real | Coste/mes | Beneficio/mes real |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 100 | 3.040 | 6.080 | 0,70 | 12 | **21** | 36 | 255 | 1 | 20 |
| 500 | 15.200 | 30.400 | 3,50 | 61 | **106** | 182 | 1.277 | 1 | 105 |
| 1.000 | 30.400 | 60.800 | 7,00 | 122 | **213** | 365 | 2.554 | 1 | 212 |
| 2.500 | 76.000 | 152.000 | 17,50 | 304 | **532** | 912 | 6.384 | 1 | 531 |
| 5.000 | 152.000 | 304.000 | 35,00 | 608 | **1.064** | 1.824 | 12.768 | 1 | 1.063 |
| 10.000 | 304.000 | 608.000 | 70,00 | 1.216 | **2.128** | 3.648 | 25.536 | 31 | 2.097 |
| 25.000 | 760.000 | 1.520.000 | 175,00 | 3.040 | **5.320** | 9.120 | 63.840 | 31 | 5.289 |
| 50.000 | 1.520.000 | 3.040.000 | 350,00 | 6.080 | **10.640** | 18.240 | 127.680 | 101 | 10.539 |
| 100.000 | 3.040.000 | 6.080.000 | 700,00 | 12.160 | **21.280** | 36.480 | 255.360 | 101 | 21.179 |

### 9.2 Estados Unidos ($; coste y beneficio en €)

| Visitas/día | Visitas/mes | Páginas vistas/mes | $/día real | $/mes cons. | **$/mes real** | $/mes opt. | $/año real | Coste/mes € | Beneficio/mes € real |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 100 | 3.040 | 5.472 | 1,26 | 22 | **38** | 66 | 460 | 1 | 32 |
| 500 | 15.200 | 27.360 | 6,30 | 109 | **192** | 328 | 2.298 | 1 | 164 |
| 1.000 | 30.400 | 54.720 | 12,60 | 219 | **383** | 657 | 4.596 | 1 | 328 |
| 2.500 | 76.000 | 136.800 | 31,50 | 547 | **958** | 1.642 | 11.491 | 1 | 823 |
| 5.000 | 152.000 | 273.600 | 63,00 | 1.094 | **1.915** | 3.283 | 22.982 | 1 | 1.646 |
| 10.000 | 304.000 | 547.200 | 126,00 | 2.189 | **3.830** | 6.566 | 45.965 | 31 | 3.263 |
| 25.000 | 760.000 | 1.368.000 | 315,00 | 5.472 | **9.576** | 16.416 | 114.912 | 31 | 8.204 |
| 50.000 | 1.520.000 | 2.736.000 | 630,00 | 10.944 | **19.152** | 32.832 | 229.824 | 101 | 16.370 |
| 100.000 | 3.040.000 | 5.472.000 | 1.260,00 | 21.888 | **38.304** | 65.664 | 459.648 | 101 | 32.840 |

### 9.3 Tráfico necesario por objetivo (realista; entre paréntesis, conservador)

| Objetivo/mes | ES visitas/día | US visitas/día |
|---:|---:|---:|
| 100 € | 470 (822) | 304 (531) |
| 500 € | 2.350 (4.112) | 1.518 (2.656) |
| 1.000 € | 4.699 (8.224) | 3.036 (5.312) |
| 3.000 € | 14.098 (24.671) | 9.107 (15.937) |
| 5.000 € | 23.496 (41.118) | 15.178 (26.562) |
| 10.000 € | 46.992 (82.237) | 30.357 (53.125) |

### 9.4 Previsión conjunta (realista)

| Hito | ES €/mes | US €/mes | **Total** | Coste | Beneficio |
|---|---:|---:|---:|---:|---:|
| Día 90 | 0 (AdSense en revisión) | 0 | 0 | 2 | −2 |
| Día 180 | ~128 | ~198 | **~326** | 2 | ~324 |
| Día 365 | ~468 | ~725 | **~1.193** | 2 | ~1.191 |
| Día 730 | ~1.277 | ~2.141 | **~3.418** | 2-62 | ~3.360 |

**Inversión:** ~25 € (dominios). **Punto de equilibrio:** ~10 visitas/día por sitio. **Fracaso posible:** ingresos <100 €/mes a 12 meses (escenario conservador de ES: ~61 €/mes). En ese caso la pérdida es solo de tiempo y ~25 €. Pivote según §17.

---

## 10. Estrategia SEO

**URLs:**
- **ES:** `/ayudas/` → `/ayudas/{comunidad}/` → `/ayudas/{comunidad}/{perfil}/` (autonomos, pymes, particulares, jovenes, entidades, agricultores) → `/ayudas/{comunidad}/{perfil}/{tema}/` (solo las combinaciones con convocatorias abiertas suficientes); fichas en `/convocatoria/{codigo-bdns}-{slug}/`; calendario en `/plazos/`; guías en `/guias/`.
- **US:** `/tides/{state}/{station-slug}/` (vista hoy + 7 días), `/tides/{state}/{station-slug}/{year}-{month}/` (tabla mensual, solo de las estaciones con demanda), `/fishing-times/{state}/{station-slug}/`, `/tides/{state}/`, `/sunrise-sunset/{state}/{place}/` (fase 2).

**Reglas anti contenido a escala:**
1. **ES:** se indexan las fichas con datos suficientes (descripción, beneficiarios, plazo e importe) y de ámbito estatal, autonómico o provincial. Las convocatorias municipales pequeñas se agregan en listados y sus fichas quedan en `noindex`. Las fichas cerradas siguen visibles con el estado "Cerrada" y enlaces a convocatorias similares; pasan a `noindex` a los 12 meses del cierre, salvo que tengan clics.
2. **US:** una página por estación; las tablas mensuales solo para el top ~500 estaciones por impresiones. Contenido único por página: perfil de la estación, rango de mareas, mejores horas del mes y localidades cercanas.
3. Datos estructurados: `GovernmentService` / `MonetaryGrant` (ES, revisando su compatibilidad con Google) y `Dataset`, `Place` y `BreadcrumbList`. Sin marcado engañoso.
4. **E-E-A-T:** página de metodología, fuente oficial y fecha de sincronización en cada página, aviso de responsabilidad ("verifica en la sede oficial" / "not for navigation"), formulario de errores y responsable identificado.
5. **Técnico:** HTML estático (<60 KB antes de anuncios), LCP < 2 s en 4G, CLS ≈ 0 con espacios de anuncio reservados, sitemaps por sección con `lastmod` real, IndexNow y Search Console + Bing.
6. **Contenido editorial (en mis sesiones, ~2 piezas/semana entre los dos sitios):** ES: "cómo solicitar una subvención paso a paso", "certificado digital", "qué es la BDNS", guías por tema (kit digital, autoempleo, vivienda). US: "how to read a tide chart", "best tide for fishing", "spring vs neap tides", guías por especie.

## 11. Estrategia de captación

| Canal | ES6 | US6 | Coste | Automatización | Mantener si… |
|---|---|---|---|---|---|
| Google Search | **Principal** | **Principal** | 0 | Total | — |
| Bing + IndexNow | Sí | Sí | 0 | Total | — |
| Google Discover | Sí ("abre la convocatoria de…") | No | 0 | Media | >500 clics/mes al 6.º mes |
| **Alertas por email** | **Sí** (por comunidad y perfil) | **Sí** (resumen semanal de mareas y pesca por estación) | 0 (plan gratuito de Buttondown/Brevo, por verificar) | Total | Apertura >30 % |
| Telegram | **Sí: canal "Ayudas nuevas [comunidad]"** con publicación automática por la API de bots (gratuita y permitida) | No | 0 | Total | >300 suscriptores al 6.º mes |
| X | Opcional (publicar con la API puede tener coste en 2026, por verificar) | No | — | — | Solo si es gratis |
| Reddit | No | Puntual y manual (r/Fishing, r/surfing; aportaciones genuinas) | 0 | Ninguna | Enlaces naturales |
| Pinterest | No | No (poca afinidad) | — | — | — |
| Enlaces | Widget "ayudas de tu comunidad" para gestorías, asociaciones de autónomos y ayuntamientos | Widget "tide chart" para clubes de pesca, marinas, tiendas de cebo, alquileres de playa | 0 | Media | ≥5 enlaces por trimestre |

Prohibido: comprar tráfico, intercambio de clics, bots, spam.

## 12. Arquitectura técnica

Sin cambios de fondo respecto a la v1 (§13): **nuevo repositorio privado `adsense-sites`**, Astro estático, **Cloudflare Pages** (gratis), datos en **JSON versionado en git** (sin base de datos), sitio de panel protegido con **Cloudflare Access**. No se tocan Vercel, Railway ni Supabase ni los proyectos actuales. Este repositorio solo guarda la documentación en `docs/adsense/` (excluida de Vercel).

```
adsense-sites/
├── apps/es-ayudas/  apps/us-tides/  apps/panel/
├── packages/core/            plantillas, SEO, schema, sitemaps, anuncios con espacio reservado
├── packages/sources/         conectores: bdns.ts, noaa-coops.ts, astro-calc.ts (sol, luna, solunar)
├── packages/quality/         validadores: esquema, diff máximo, duplicados, enlaces, Lighthouse
├── data/es/bdns/             caché diaria de convocatorias (solo campos públicos, sin personas físicas)
├── data/us/noaa/             predicciones anuales por estación + metadatos
└── .github/workflows/        sync-diario, build, informes, alertas
```

- **Tamaño:** ES ~5-15 K páginas indexables vivas; US ~3 K estaciones + ~500 × 12 tablas mensuales ≈ 9 K. Si un despliegue supera el límite de archivos del plan gratuito de Cloudflare Pages (20.000, por verificar), se pasa a Workers con assets estáticos (también gratis) o a renderizado bajo demanda con caché.
- **Lo que cambia en el navegador:** "¿marea alta o baja ahora?" y la cuenta atrás de plazos se calculan en el cliente, sin servidor.
- **Cumplimiento:** CMP certificada de Google, Consent Mode v2, mensajes de normativa de estados de EE. UU., `ads.txt`, aviso legal (LSSI-CE), privacidad y cookies, y para el email: doble confirmación y baja en un clic.

## 13. Sistema de automatización (presupuesto mínimo)

| Frecuencia | Tarea (sin IA, en GitHub Actions) |
|---|---|
| **Diaria** | ES: descarga incremental de la BDNS → normalización → validación (esquema, fechas coherentes, diff ≤ 15 %) → regenerar las páginas afectadas → despliegue → IndexNow → enviar alertas y Telegram. US: regenerar las vistas "hoy/7 días" (el dato anual ya está en caché) → despliegue. Ambos: métricas de GSC, Analytics y AdSense al panel; comprobación de disponibilidad y de errores 404/5xx; vigilancia de sitemaps de competidores (solo URLs nuevas, respetando robots.txt) |
| **Semanal** | Informe ejecutivo con plantilla (KPIs, top de páginas que suben o bajan, *query gaps* de GSC = consultas con impresiones y sin página dedicada, URLs nuevas de competidores) → issue en GitHub + email. **Es la "agenda" de la sesión semanal conmigo** |
| **Mensual** | Costes y rentabilidad; páginas sin impresiones a 90 días (proponer `noindex` o consolidación); copia de seguridad de métricas en un release; US: comprobar la publicación de nuevas predicciones (1 de octubre) |

**Controles:** interruptor general (`AUTOMATION_ENABLED`), diff máximo por sincronización (si la BDNS devuelve un cambio anómalo, se bloquea y se avisa), reversión con un clic en Cloudflare, reintentos con espera exponencial (3 veces), alertas a Telegram y email, credenciales solo en GitHub Secrets con cuentas de servicio de solo lectura. **Consumo:** GitHub Actions estimado en 300-700 min/mes (límite gratuito: 2.000 en repositorio privado). Si se acercara al límite, el repositorio de los sitios puede ser público (minutos ilimitados), dejando los datos sensibles fuera.

**Qué hace cada parte (con honestidad):**

| Sin Claude (automático) | En la sesión semanal conmigo | Tú |
|---|---|---|
| Datos, validación, páginas, despliegue, indexación, alertas, Telegram, métricas, informe | Guías nuevas, plantillas y herramientas nuevas, análisis de oportunidades, decisiones, ajustes de anuncios | Abrir la sesión (~5 min), cuentas, dominios, AdSense, aprobar gastos y decisiones legales |

**Si más adelante quieres más autonomía:** activar una API de IA con tope (10-30 €/mes) permitiría redactar resúmenes y guías sin sesión. Solo lo propondré cuando los ingresos superen 3 veces ese coste.

## 14. Panel de control

Igual que en la v1 (§15): sitio estático regenerado cada día y protegido con Cloudflare Access. Coste 0. Muestra en una pantalla: estado, visitas de hoy/7/30 días frente al objetivo, impresiones/clics/CTR/posición, páginas publicadas frente a indexadas, ingresos/RPM/beneficio, suscriptores (email y Telegram), oportunidades, ejecuciones (OK/fallidas) y **"Te necesito para…"**.

## 15. Plan de trabajo de 26 semanas

### S1-S12 (detalle)

| Sem. | Objetivo | Yo | Entregable | Objetivo medible | Tú (tiempo) | Coste | Si no se cumple |
|---|---|---|---|---|---|---|---|
| **S1** | Validar y preparar | Validar volúmenes (Keyword Planner con tu cuenta); probar en vivo la API de la BDNS y la API de NOAA; confirmar la licencia de NOAA; completar la ficha de competidores | `VALIDACION.md`, `COMPETIDORES.md`, prototipo de datos | ES ≥ 1 M búsquedas/año en el clúster; US ≥ 3 M; API estable | Aprobar; crear la cuenta de Google Ads (sin campaña); comprar 2 dominios; decidir el titular (**~90 min**) | ~25 € | Cambiar a ES7/US1 **antes** de comprar dominios |
| **S2** | Motor y ES | Monorepo, `core`, conector BDNS, plantillas de ficha y listado, CI | Sitio ES en preproducción | Lighthouse ≥ 95 | Acceso a Cloudflare y al repositorio (**15 min**) | 0 | — |
| **S3** | **Lanzamiento ES** | Legal, sitemaps, Search Console, IndexNow, ~2.000 fichas indexables + ~300 listados | ES en producción | 20 % indexado en 14 días | Verificar Search Console y Bing (**15 min**) | 0 | <10 %: reforzar enlaces y calidad de fichas |
| **S4** | US datos | Conector NOAA, caché anual de ~3.000 estaciones, cálculo de sol, luna y solunar; contraste con 20 estaciones oficiales | `data/us/` validado | Desviación = 0 (mismo dato que NOAA) | — | 0 | — |
| **S5** | **Lanzamiento US** | Plantillas de estación y estado, "ahora mismo", .ics, legal, Search Console | US en producción | 20 % indexado en 14 días | Verificar (**15 min**) | 0 | Igual que en S3 |
| **S6** | Panel y métricas | Analytics (Cloudflare o GA4), panel v1, alertas, informe semanal | Panel en línea | Actualizado cada día | Cuenta de servicio de solo lectura (**20 min**) | 0 | — |
| **S7** | Alertas y Telegram | Formulario de email (doble confirmación), canal y bot de Telegram (ES) | Canales en marcha | Primeros 20 suscriptores | Crear el canal de Telegram y la cuenta de email (**15 min**) | 0 | — |
| **S8** | Guías ES | 6 guías troncales (cómo solicitar, certificado digital, autónomos, pymes, vivienda, energía) | 6 guías | ES 2-5 K impresiones/semana | — | 0 | Pocas impresiones: revisar títulos y enlazado |
| **S9** | Guías US + tablas mensuales | 6 guías (tide charts, mejor marea para pescar…), tablas mensuales top 200 | 6 guías + 2.400 páginas | US 1-4 K impresiones/semana | — | 0 | — |
| **S10** | Enlaces | Widgets embebibles; lista de 100 destinatarios (asociaciones de autónomos, cámaras de comercio, clubes de pesca, marinas) | Widgets + borradores | — | Enviar o aprobar los emails (**20 min**) | 0 | <5 enlaces en 4 semanas: cambiar el ángulo |
| **S11** | Preparación AdSense | Checklist de políticas, CMP, `ads.txt`, espacios reservados, auditoría de las 50 páginas principales | Checklist completo | 0 errores críticos | — | 0 | — |
| **S12** | **Solicitud AdSense** + revisión del día 90 | Revisión de criterios, recalibración de previsiones | Informe del día 90 | ES 5-15 K impresiones/semana; US 3-10 K | Solicitar AdSense y configurar los mensajes de privacidad (**~45 min**) | 0 | Ver §17 |

### S13-S26

| Sem. | Objetivo |
|---|---|
| S13 | AdSense: activar con densidad moderada (o corregir y volver a solicitar si lo rechazan) |
| S14 | ES: páginas de agrupación por tema con demanda detectada en GSC |
| S15 | US: preparación de la temporada alta (mayo-sep): más tablas mensuales y guías por especie |
| S16 | Experimento de CTR en títulos (plazo/año/importe; "today"/nombre de la playa) |
| S17 | ES: calendario de plazos y vista "cierran esta semana" |
| S18 | Auditoría de páginas débiles (`noindex` o consolidación) |
| S19 | US: "sunrise/sunset" y "moon phase" por localidad costera (fase 2) |
| S20 | ES: fondos europeos (piloto con la API de la UE) |
| S21 | Optimización de anuncios (densidad frente a Web Vitals y RPM) |
| S22 | Enlaces, ronda 2 |
| S23 | US: temporada alta, vigilancia diaria y ajustes |
| S24 | Revisión de canales (Telegram, email, Discover) |
| S25 | **Revisión del día 180**: continuar, aumentar o pivotar |
| S26 | Plan del semestre 2; ¿tercer sitio (US10 subvenciones federales con el motor de ES6)? |

### Hitos

| Día | ES6 | US6 |
|---|---|---|
| 30 | En producción, ≥ 2.000 fichas, Search Console activo | Datos validados, a punto de salir |
| 60 | ≥ 50 % indexado, ≥ 2 K impresiones/semana | En producción, ≥ 30 % indexado |
| 90 | 5-15 K impresiones/semana, AdSense solicitado | 3-10 K impresiones/semana |
| 180 | ≥ 600 visitas/día (realista), AdSense activo | ≥ 600 visitas/día (entrando en la temporada) |

## 16. Presupuesto (elegido: mínimo)

| Concepto | **Mínimo (aprobado por ti)** | Recomendado (opcional, más adelante) | Escalado |
|---|---:|---:|---:|
| Dominios (.es + .com, Cloudflare Registrar) | ~25 €/año ≈ 2 €/mes | 2 € | 2 € |
| Hosting, base de datos, GitHub Actions | 0 | 0 | 0-10 € |
| API de IA | **0** | 10-30 € | 60-100 € |
| Herramientas SEO | 0 (GSC, Bing, fichas gratuitas) | 0 | 30-130 € |
| Email / Telegram | 0 (planes gratuitos) | 0 | 10-20 € |
| **Total** | **~2 €/mes** | ~15-35 €/mes | ~100-250 €/mes |

**Regla:** solo propondré subir de nivel cuando los ingresos ≥ 3 veces el coste del nivel siguiente durante 2 meses, y siempre con tu aprobación.

## 17. Riesgos y escenarios de fracaso

| Riesgo | Prob. [P] | Impacto | Prevención | Plan B |
|---|---|---|---|---|
| Google no posiciona | Media | Alto | Indexación escalonada, calidad por página, enlaces, Bing | Pivote con el mismo motor (ES7 / US1) |
| AdSense rechaza | Media | Medio | Checklist, contenido sustancial, legal | Corregir y volver a solicitar; Ezoic (requisitos por verificar) |
| RPM inferior | Media | Medio | Hipótesis prudentes | Más páginas por sesión (enlaces a similares); redes premium al alcanzar su umbral |
| Competidores con más autoridad (US) | Alta | Medio | Long-tail de estaciones pequeñas, velocidad, funciones únicas | Ampliar a "sunrise" y lugares de interior (lagos, sin marea) |
| La IA reduce las búsquedas | Media | Medio | Datos vivos, alertas y Telegram (canal propio) | Más peso a email y Telegram |
| Error en datos de ayudas (plazo mal mostrado) | Baja-media | **Alto** | Enlace a la sede oficial, fecha de sincronización, validadores de fechas, aviso | Corrección <24 h y registro de cambios |
| La API de la BDNS o de NOAA cambia o cae | Media | Medio | Caché en git; el sitio sigue sirviendo el último dato válido con su fecha | Adaptar el conector; NOAA tiene un espejo ERDDAP [V] |
| Licencia NOAA no libre | Baja | Alto | Verificación en S1 | Sustituir por US1 (v1) |
| Datos personales (beneficiarios) | Baja | Alto | No se publican concesiones a personas físicas | — |
| GitHub Actions supera el límite gratuito | Baja | Bajo | Ejecuciones incrementales | Repositorio público o Cloudflare Workers Cron (gratis) |

**Límites:** máximo **12 meses** por sitio sin llegar a 100 €/mes antes de pivotar; gasto máximo sin tu aprobación: los ~25 € de los dominios.

## 18. Tu dedicación

| Periodo | Horas/semana | Qué |
|---|---:|---|
| S1 | ~1,5-2 h | Aprobación, Google Ads (Keyword Planner), dominios, titular legal |
| S2-S12 | ~20-40 min | Verificaciones, accesos, Telegram/email, envío de enlaces, solicitud de AdSense |
| S13+ | **~20-30 min** | Abrir la sesión semanal (~5 min) + leer el informe y el panel + aprobaciones |

**Decisiones legales y fiscales (tuyas; no soy asesor):** titular en el aviso legal (LSSI-CE) y en AdSense, tributación de los ingresos (IRPF; posible alta en el RETA) y formulario fiscal de EE. UU. en AdSense (W-8BEN). Recomiendo una consulta breve con un gestor antes de solicitar AdSense. **Específico de ES6:** el sitio es informativo y **no tramita ayudas**; lo indicaremos claramente para no parecer una sede oficial (requisito también de las políticas de Google contra la suplantación).

## 19. Criterios de éxito y abandono

| Situación | Señal | Acción |
|---|---|---|
| Continuar | Impresiones +20 % mes a mes, indexación ≥ 60 % | Seguir el plan |
| Aumentar producción | Indexación ≥ 75 %, CTR ≥ 3 %, RPM ≥ realista | Más plantillas y guías; proponer subir el presupuesto |
| Cambiar el enfoque | Impresiones planas 8 semanas | Reorientar a las agrupaciones o estaciones con señal |
| Reducir costes | — (ya en el mínimo) | — |
| Abandonar un canal | KPI del canal por debajo de §11 en la fecha | Cerrar y documentar en `DECISIONES.md` |
| Pivotar | Día 180: <10 K impresiones/semana · Día 365: <100 €/mes | ES → ES7 oposiciones; US → US1 jardín (v1) |

## 20. Conclusiones y próximos pasos

1. **Propuesta v2:** **ES6, buscador de ayudas y subvenciones** + **US6, mareas y horas de pesca**, con el **presupuesto mínimo (~2 €/mes)**.
2. Es una combinación **mejor adaptada a tu presupuesto** que la v1: ambos sitios se actualizan solos con datos oficiales, sin pagar IA, y yo me concentro en las sesiones semanales en lo que aporta valor diferencial.
3. **Primera acción tras tu aprobación (S1):** pruebas en vivo de ambas APIs y validación de volúmenes **antes** de comprar dominios.

*Documentos:* `PROJECT_STATUS.md`, `DECISIONES.md`, `FUENTES.md`, `scripts/modelo.py`, `modelo_salida.md`, `INFORME_ESTUDIO_v1.md`.
