# Estudio de mercado y plan de negocio: dos webs monetizadas con Google AdSense

**Fecha del estudio:** 17-12-2026 · **Versión:** 1.0 · **Estado:** pendiente de aprobación (nichos y presupuesto)

> **Cómo leer las cifras.** Cada dato lleva una etiqueta:
> **[V]** dato verificado en fuente primaria u oficial · **[T]** estimación de terceros (Semrush, Ahrefs, Similarweb: modelos, no analítica real) · **[P]** cálculo o hipótesis propia · **[N/D]** no se ha podido obtener.
> Confianza: **alta / media / baja**. Todas las fuentes se consultaron el 17-12-2026 (ver `FUENTES.md`).

---

## 1. Resumen ejecutivo

**Decisión.** Tras analizar diez nichos (cinco por mercado) con una matriz ponderada, propongo:

| | Proyecto A · España (ES) | Proyecto B · Estados Unidos (EN) |
|---|---|---|
| **Nicho** | **Calendario laboral por municipio** + calculadoras de fechas y plazos laborales (días hábiles, vacaciones, finiquito, plazos administrativos, puentes) | **Planificación de huerto y jardín por código postal (ZIP)**: fechas de helada, calendario de siembra por cultivo, zona de rusticidad USDA + calculadoras de jardín (mulch, tierra, grava, bancales, riego) |
| **Puntuación** | 63,5 / 100 (1.º de 5 en ES) | 67,5 / 100 (1.º de 10 en total) |
| **Por qué** | Demanda nacional y recurrente (cada municipio tiene 2 festivos locales distintos → ~8.100 páginas con datos únicos), competencia formada sobre todo por webs pequeñas y prensa genérica, datos públicos oficiales (BOE y boletines autonómicos/provinciales), coste casi nulo | Datos públicos de calidad (NOAA, USDA), ~30.000+ localidades con respuesta única, líder (almanac.com) lento y saturado de anuncios, nicho hogar/jardín con RPM alto en EE. UU., Pinterest como segundo canal natural |
| **Riesgo principal** | Google y la IA responden directamente "festivos Madrid 2027" → la web debe aportar lo que la respuesta directa no da (exportar a calendario, planificador de puentes, avisos, cálculo de días hábiles) | Fuerte estacionalidad (pico febrero-mayo) y dominio nuevo: la primera primavera (2027) servirá para indexar; el retorno fuerte llegará en la segunda (2028) |

**Infraestructura compartida.** Ambos proyectos son el mismo producto técnico: *"datos públicos por localidad + herramientas interactivas + contenido explicativo"*. Un único monorepo (Astro, sitio estático, Cloudflare Pages, GitHub Actions) sirve los dos. Ahorro estimado **[P]**: 40-50 % del esfuerzo de desarrollo del segundo sitio.

**Economía (hipótesis realistas [P], no garantizadas).**
- RPM de página AdSense: ES ≈ **3 €** (rango 1,5-5 €); EE. UU. ≈ **10 $** (rango 5-18 $).
- Cada 1.000 visitas/día rinden ≈ **146 €/mes** en ES y ≈ **578 $/mes** en EE. UU. Por euro de tráfico, **el visitante estadounidense vale ~3,4 veces más**.
- Previsión realista a **12 meses**: ~1.800 visitas/día por sitio → **~260 €/mes (ES) + ~890 €/mes (EE. UU.)**. A **24 meses**: ~730 € + ~2.700 €/mes.
- Coste operativo recomendado: **≈ 30-45 €/mes para ambos** (dominios + API de IA). Inversión inicial: **≈ 25-30 €** (dos dominios). Sin hosting de pago.
- Punto de equilibrio: ~210 visitas/día (ES) o ~55 visitas/día (EE. UU.) cubren el coste mensual de su sitio.

**Dedicación humana.** ~4-6 h las dos primeras semanas (cuentas, dominios, verificaciones), ~1-2 h/semana hasta AdSense, y **30-45 min/semana** una vez estable.

**Criterio de abandono.** Si a los **180 días** un sitio no supera **10.000 impresiones/semana en Search Console** y **40 % de páginas útiles indexadas**, se replantea el enfoque; si a los **12 meses** no cubre su coste, se pivota al siguiente nicho de la matriz (ES3/ES4 en España; US2/US5 en EE. UU.).

**Lo que necesito de ti para empezar (≈ 2 h en un solo bloque):** aprobar nichos y presupuesto, comprar 2 dominios, crear/verificar Search Console, GA4, Cloudflare y (más adelante) AdSense, y decidir la identidad legal del titular. Detalle en §19.

---

## 2. Metodología y limitaciones

**Fuentes usadas:** búsquedas en Google/Bing, páginas públicas de resumen de Semrush, Ahrefs y Similarweb (versión gratuita), documentación oficial de Google (AdSense, Search Central), catálogos de datos abiertos (datos.gob.es, NOAA/NCEI, USDA), boletines oficiales, estudios publicados (Ahrefs, Pew, SSRN) y artículos de mercado.

**Limitaciones (importante):**
1. **No tengo acceso a Google Keyword Planner, Google Trends con API, ni cuentas de pago de Semrush/Ahrefs/Similarweb.** Los volúmenes de búsqueda de este informe son **estimaciones propias [P] de confianza baja-media**, derivadas del tráfico estimado de los competidores y de la estructura del nicho. **La primera tarea de la semana 1** es validarlos con Keyword Planner (gratis con cuenta de Google Ads sin gastar) y con Search Console de los propios sitios a partir de la semana 3-4.
2. Las cifras de tráfico de competidores son **[T]**: modelos de terceros que pueden desviarse ±50 % o más. Además, varias instantáneas son de 2025.
3. No hay datos públicos oficiales de RPM por país y temática. Los RPM usados son **hipótesis [P]** triangulando informes de redes publicitarias, anuncios de venta de webs y experiencia de mercado. Se corregirán con datos reales en cuanto AdSense muestre los primeros 30 días.
4. No he podido verificar antigüedad de dominios (WHOIS no disponible desde este entorno) ni páginas indexadas de cada competidor: aparecen como **[N/D]** y quedan como tarea de la semana 1.

**Contexto de mercado verificado que condiciona todo el estudio:**
- **La IA reduce los clics informativos.** Ahrefs (actualizado feb-2026) relaciona la presencia de AI Overviews con un **CTR un 58 % menor** para el primer resultado [T, media]. Un experimento aleatorizado (ISB/CMU, borrador en SSRN 2026, sin revisión por pares) mide una caída **causal del 38 %** en clics a webs externas [T, media]. Pew: 8 % de clics con AI Overview frente a 15 % sin él [T, media]. **Conclusión:** se descartan los nichos de "pregunta-respuesta" y se priorizan **herramientas, datos locales y utilidades** que el usuario necesita *usar*, no solo leer.
- **Política de Google sobre contenido a escala.** La política de *scaled content abuse* sigue vigente y entra en las actualizaciones antispam de 2026 (septiembre de 2026, entre otras) [T, media]. El SEO programático solo es viable si **cada página aporta datos o funcionalidad únicos**. Esto descarta "miles de artículos generados".
- **Consentimiento en el EEE.** Para servir anuncios personalizados a usuarios del EEE/Reino Unido/Suiza, Google exige una **CMP certificada e integrada con IAB TCF** (desde el 16-01-2024) [V, alta]. Usaremos la CMP gratuita de Google ("Privacidad y mensajes" de AdSense).

---

## 3. Análisis del mercado español

**Características [P, media]:**
- RPM bajo comparado con EE. UU. (en publicidad de vídeo, Dynamoi sitúa a España en ~1,5-2,1 $/1.000 vistas, puesto 29 de 87 mercados [T, baja: es YouTube, no web]). El dinero está en **volumen** y en **temáticas con anunciantes** (empleo, finanzas personales, energía, seguros, formación).
- Las búsquedas **útiles y repetitivas** con más tracción en España giran alrededor de la **administración y el calendario**: festivos, plazos, nóminas, ayudas, precios regulados (luz, carburantes) y educación (PAU, oposiciones).
- Competencia: en temas de dinero dominan **bancos, SaaS de RR. HH. y grandes medios** (CaixaBank, BBVA, Santander, Factorial, Payfit, Taxdown) [V: aparecen en el top de "calculadora sueldo neto"]. En temas de **datos locales** la competencia es **más fragmentada y de menor calidad**: webs independientes, prensa local con artículos de una página y boletines oficiales poco usables.
- **Ventaja estructural en España:** gran cantidad de datos públicos reutilizables (datos.gob.es, BOE, REE/ESIOS, Geoportal de hidrocarburos), con licencias de reutilización abiertas.

## 4. Análisis del mercado estadounidense

**Características [P, media]:**
- RPM de 3 a 6 veces el español en temáticas comparables. Hogar y jardín es una categoría con alto gasto publicitario y fuerte estacionalidad en primavera [T, media: Playwire].
- Competencia mucho más profesionalizada (Omni Calculator, calculator.net, Dotdash Meredith), pero el **long-tail local** (ZIP, condado, ciudad) sigue mal resuelto en muchos verticales.
- **Datos federales de dominio público** (NOAA, USDA, Census) sin restricciones de licencia: base ideal para SEO programático con valor real.
- Pinterest es un canal de tráfico real en hogar, jardín, recetas y bricolaje (en otros nichos es irrelevante).

---

## 5. Las diez oportunidades analizadas

Volúmenes = **estimación propia [P], confianza baja** salvo que se indique. "Resistencia IA" = probabilidad de que el usuario aún necesite entrar a una web.

### ES1 · Calendario laboral por municipio + calculadoras de fechas laborales ✅ GANADOR ES
- **Necesidad:** cada municipio tiene hasta 14 festivos: 12 nacionales/autonómicos + **2 locales** aprobados por la comunidad y publicados en su boletín, no en el BOE [V, alta]. No existe un calendario único para España.
- **Palabras clave:** "calendario laboral 2027 [municipio]", "festivos [ciudad] 2027", "puentes 2027", "días hábiles entre fechas", "calcular días hábiles", "días de vacaciones que me corresponden", "festivo local [ciudad]", "es festivo mañana en [ciudad]".
- **Volumen [P, baja]:** 1,5-4 M búsquedas/año en España para todo el grupo, con pico entre octubre y enero (publicación de calendarios) y repuntes antes de cada puente y de cada fiesta local (distribuidos todo el año).
- **Tendencia:** estable y estructural (ligada a la ley, no a modas). **Estacionalidad:** alta (pico dic-ene), con demanda local repartida durante el año.
- **Intención:** consulta y planificación (transaccional-útil). Visitas repetidas: alta (consultas en varias fechas del año).
- **Dificultad:** media. Prensa (20minutos, Vozpópuli, Demócrata) posiciona con artículos genéricos por comunidad. Las páginas por municipio las cubren webs pequeñas (calendarioslaborales.com, cuestioneslaborales.es, diainternacionalde.com) [V: aparecen en SERP].
- **RPM estimado:** 2-4 € (empleo/RR. HH. tiene anunciantes) [P, baja].
- **Automatización:** alta (extracción anual de boletines con IA + verificación cruzada); intervención humana: revisión de muestras y de casos dudosos.
- **Riesgo IA:** medio-alto en la consulta simple, bajo en herramientas (exportar .ics, planificador de puentes, avisos por email, calculadora de días hábiles por municipio, que sí tiene en cuenta los festivos locales).
- **Riesgo legal/AdSense:** bajo. Datos públicos. Aviso de "fuente oficial" y fecha de verificación en cada página.
- **Expansión:** México, Colombia, Argentina, Chile (festivos y días hábiles por país); calendario escolar por comunidad.

### ES2 · Calculadoras de nómina, IRPF, finiquito y paro
- **Volumen [P, baja]:** muy alto (millones/año). **Competencia:** bancos y SaaS con autoridad muy alta (CaixaBank, BBVA, Santander, Factorial, Payfit, Taxdown) [V: SERP]. **RPM:** alto (finanzas). **Riesgo:** YMYL (dinero), exige precisión normativa y actualización por cambios fiscales. **Veredicto:** buen nicho de ingresos, pero muy difícil de posicionar para un dominio nuevo. **Se integrará parcialmente en ES1** (finiquito, vacaciones, días hábiles) en lugar de competir de frente con "sueldo neto".

### ES3 · Precio de la luz PVPC por horas
- **Competencia:** tarifaluzhora.es, con **2,2 M de tráfico orgánico (Ahrefs, abr-2025)** y **2,97 M de visitas/mes (Semrush, ago-2026)** [T, media]; apaga-luz.com, preciodelaluz.org, comparadoras (Selectra) y toda la prensa. **Resistencia IA:** muy alta (dato horario en tiempo real). **Recurrencia:** diaria. **Veredicto:** demostración de que una web pequeña de datos puede lograr millones de visitas, pero el mercado está maduro y saturado. Alternativa nº 1 si ES1 falla.

### ES4 · Precio de carburantes por municipio y gasolinera
- **Competencia:** dieselogasolina.com, con **1,39-1,71 M de visitas/mes (Semrush)** [T, media; año no indicado]; Geoportal del Ministerio, apps, OCU. **Datos:** servicio REST público del Ministerio (XML/JSON con problemas de formato y caídas según el foro de datos.gob.es) [V/T, media]. **Riesgo:** Google Maps y las apps capturan la intención; la fuente de datos es inestable. **Veredicto:** viable pero con un riesgo de plataforma alto.

### ES5 · Notas de corte y calculadora de nota PAU/FP
- **Competencia:** yaq.es, uniscopio.com, notasdecorte.es, simuladores de las universidades y prensa [V: SERP]. **Estacionalidad:** extrema (junio-julio). **RPM:** bajo (público joven). **Datos:** dispersos en unas 80 universidades con formatos distintos. **Veredicto:** descartado.

### US1 · Planificación de jardín por ZIP + calculadoras de jardín ✅ GANADOR EE. UU.
- **Necesidad:** "when to plant tomatoes in [city]", "last frost date [ZIP/city]", "what growing zone am I", "first frost date", "when to plant garlic zone 6", además de "how much mulch do I need" o "raised bed soil calculator".
- **Datos:** normales climáticas NOAA 1991-2020 con probabilidades de helada por estación meteorológica [V, alta: documentación NCEI y PDF del NWS]; mapa de zonas de rusticidad USDA 2023 con buscador por ZIP y datos descargables [V, alta]; Census (ZIP ↔ localidad).
- **Volumen [P, baja]:** decenas de millones de búsquedas al año en el clúster. El líder, almanac.com, registró **3,94 M (feb) → 6,94 M (mar) → 4,75 M (abr) visitas en 2025 (Semrush)** [T, media], lo que confirma volumen y pico primaveral.
- **Estacionalidad:** alta (feb-may; segundo pico en ago-oct por la siembra de otoño y la primera helada). Las calculadoras de jardín y paisajismo suavizan la curva (temporada mar-oct).
- **Dificultad:** media. almanac.com tiene autoridad muy alta, pero sus páginas son lentas, están cargadas de anuncios y se limitan a la probabilidad del 30 % [V: su metodología]. garden.org, gardenia.net, groworganic.com y el propio USDA ofrecen consultas sin planificador por cultivo. **Hueco:** un planificador por cultivo y localidad (siembra interior, trasplante, siembra directa, cosecha) con probabilidades de helada del 10-90 %, exportable a calendario y con avisos.
- **RPM [P, baja-media]:** 6-15 $ en AdSense para tráfico de EE. UU. (las redes premium declaran 18-35 $ en hogar y jardín [T, baja]).
- **Resistencia IA:** media-alta. La IA puede dar una fecha aproximada, pero no un calendario de siembra personalizado, interactivo y exportable.
- **Riesgo:** bajo. Datos de dominio público, sin YMYL.
- **Expansión:** Canadá (datos de Environment Canada), Reino Unido, Australia; versión en español para EE. UU. (hispanohablantes).

### US2 · Calculadoras de bricolaje y reformas (DIY)
- **Caso de éxito:** inchcalculator.com, con **~7,8 M de visitas/mes (Semrush, oct-2025)**, ~51 % de Google orgánico y ~5.200 páginas (Ahrefs, feb-2025) [T, media]. Competencia: Omni Calculator, calculator.net, thecalculatorsite.com, Home Depot. **Veredicto:** el mejor ejemplo de modelo "herramientas + contenido" escalado por un equipo pequeño, pero el mercado ya está cubierto por actores fuertes. **Se incorporan sus calculadoras de exterior (mulch, grava, tierra, hormigón para jardín) a US1** para aprovechar su intención con menos competencia directa.

### US3 · Impuesto sobre ventas por ZIP/ciudad
- **Competencia:** salestaxhandbook.com (independiente), Avalara, TaxJar, Zamp, tax-rates.org [V: listados de Similarweb]. **Riesgo:** la precisión a nivel de ZIP necesita datos de pago o una recopilación compleja; errores con consecuencias económicas (YMYL). **Veredicto:** descartado.

### US4 · Calculadoras para mascotas
- **Competencia:** Omni, PetMD, AKC, calculator.net. **Riesgo:** salud animal (YMYL veterinario) y riesgo de desinformación. **Veredicto:** descartado.

### US5 · Tablas solunares y mejores días de pesca por ubicación
- **Competencia:** solunarforecast.com, tides4fishing.com, fishingreminder.com, farmersalmanac.com, Fishbrain [N/D tráfico]. **Ventajas:** resistencia a la IA muy alta (cálculo diario por ubicación), recurrencia diaria y automatización total (efemérides astronómicas calculables). **Inconvenientes:** RPM moderado y demanda menor. **Veredicto:** 4.º en la matriz; buen candidato como **tercer sitio** o pivote, porque reutilizaría el 80 % del código de US1.

---

## 6. Estudio de la competencia

### 6.1 Proyecto A (ES1): competidores directos

| Competidor | Tráfico estimado | Media diaria (aprox.) | Fuentes de tráfico | Modelo | Fortalezas | Debilidades / hueco |
|---|---|---|---|---|---|---|
| calendarioslaborales.com | 85,6 K (jun) · 172,5 K (jul) · 145,1 K (ago-2025) visitas/mes [T Semrush, media] | ~2.800-5.700/día en verano (temporada baja); pico invernal [N/D] | 50,6 % Google orgánico, 43,2 % directo [T] | Display (AdSense/programática) [N/D detalle] | Antigüedad, marca, mucho tráfico directo (recurrencia) | Diseño anticuado, sin herramientas de cálculo ni exportación |
| cuestioneslaborales.es | [N/D] | [N/D] | Orgánico (posiciona URLs por municipio, p. ej. /calendario-laboral/2027/madrid/madrid/) [V: SERP] | Display + contenido laboral | Combina calendario con calculadora de sueldo neto (exactamente nuestro modelo) | Por verificar en la semana 1 (velocidad, cobertura, calidad) |
| diainternacionalde.com | [N/D] (existe ficha en Ahrefs) | [N/D] | Orgánico | Display | Amplia cobertura temática de fechas | Contenido genérico; avisa de que faltan municipios por publicar [V] |
| icalendario.net / calendario-365.es | [N/D] (fichas en Semrush) | [N/D] | Orgánico | Display | Calendarios imprimibles | Poco detalle local y laboral |
| Prensa (20minutos, Vozpópuli, Demócrata, diarios locales) | Muy alto a nivel de dominio | n/a | Discover + orgánico | Display premium | Autoridad, Discover | Artículo de una página por comunidad, sin herramienta; se queda obsoleto |
| Boletines oficiales (BOE, BOJA, BORM…) | n/a | n/a | n/a | Público | Fuente primaria | PDF difíciles de consultar: es justo la necesidad que cubrimos |

**Respuestas a las 8 preguntas (ES1):**
1. *¿Cuánto tráfico?* calendarioslaborales.com: 85-172 K visitas/mes en temporada baja de 2025 [T]. El pico (dic-ene) probablemente multiplica esa cifra [P, baja].
2. *¿Cómo?* Antigüedad, una página por municipio y año, y recurrencia (43 % de tráfico directo).
3. *¿Cuánto tardaron?* [N/D]: no verificable sin WHOIS ni archivo histórico (tarea de la semana 1 con web.archive.org).
4. *¿Qué hacen mejor?* Cobertura completa y marca reconocida.
5. *¿Qué podemos hacer mejor?* Velocidad (Core Web Vitals), calculadora de días hábiles que tiene en cuenta los festivos locales, planificador de puentes ("con X días de vacaciones consigues Y días libres"), exportación .ics a Google/Apple Calendar, avisos por email antes de cada festivo, fecha de verificación y enlace al boletín oficial en cada municipio, y un calendario escolar por comunidad.
6. *¿Es realista alcanzar sus cifras?* Sí en 18-24 meses en el escenario realista (≈ 150 K visitas/mes ≈ 5.000/día).
7. *¿Recursos?* Monorepo, pipeline de extracción de boletines con IA y verificación, y unas 2-4 h humanas al año para revisar datos dudosos.
8. *¿Ingresos con su volumen?* 150 K visitas/mes × 1,6 páginas por visita × 3 €/1.000 ≈ **720 €/mes** [P]. Con un pico de 500 K visitas/mes ≈ 2.400 € en esos meses.

**Proyectos de referencia que demuestran la viabilidad en España (datos y utilidades de nicho):** tarifaluzhora.es (2-3 M visitas/mes [T]) y dieselogasolina.com (1,4-1,7 M visitas/mes [T]) son webs de datos públicos sin gran estructura corporativa aparente [P: no verificado]. Demuestran que una web de utilidad basada en datos oficiales puede alcanzar millones de visitas en España.

### 6.2 Proyecto B (US1): competidores directos

| Competidor | Tráfico estimado | Media diaria (aprox.) | Fuentes | Modelo | Fortalezas | Debilidades / hueco |
|---|---|---|---|---|---|---|
| almanac.com (Old Farmer's Almanac) | 3,94 M (feb) · 6,94 M (mar) · 4,75 M (abr-2025) [T Semrush] · "44 M usuarios/año" (declarado en su media kit) | ~130-230 K/día en primavera | Orgánico + marca + newsletter | Display premium + venta del almanaque | Marca centenaria, herramientas por ZIP, calendario de siembra (más de 100 cultivos) | Páginas pesadas; probabilidad de helada fija del 30 %; experiencia saturada de anuncios |
| garden.org (National Gardening Association) | [N/D]; ranking global Similarweb #104.672 (abr-2026) [T] | [N/D] | Orgánico, foros | Display + comunidad | Base de datos de plantas, foros, buscador de zona por ZIP | Interfaz antigua, sin planificador moderno |
| planthardiness.ars.usda.gov (USDA) | [N/D] | [N/D] | Orgánico | Público | Fuente oficial de la zona por ZIP | Solo la zona, sin planificación |
| farmersalmanac.com | [N/D] | [N/D] | Orgánico, Discover, social | Display + publicación | Marca, contenido estacional | Poco dato local |
| gardenia.net / groworganic.com / epicgardening.com | [N/D] | [N/D] | Orgánico, Pinterest, YouTube | Display + ecommerce | Contenido editorial de calidad | Herramientas locales básicas |
| plantmaps.com | [N/D] | [N/D] | Orgánico | Display | Mapas por condado/ZIP (proyecto aparentemente independiente [P]) | Diseño anticuado |

**Respuestas a las 8 preguntas (US1):**
1. *Tráfico:* el líder supera 4-7 M visitas/mes en primavera [T].
2. *Cómo:* autoridad de marca y una página por localidad o herramienta por ZIP.
3. *Tiempo:* no aplica (marcas de décadas). Para webs nuevas de datos locales, nuestra referencia es 12-24 meses [P].
4. *Qué hacen mejor:* confianza y cobertura de cultivos.
5. *Qué haremos mejor:* probabilidades de helada del 10 al 90 % (elige tu nivel de riesgo), planificador por cultivo con fechas concretas, exportación .ics, recordatorios por email ("siembra tus tomates en interior esta semana"), páginas de menos de 100 KB y calculadoras de materiales para pasar a la acción.
6. *¿Realista?* Captar el 1-2 % del volumen del líder (40-100 K visitas/mes en temporada) en 18-24 meses es un objetivo realista-optimista [P].
7. *Recursos:* datos NOAA + USDA + Census (gratis), pipeline estático y ~40 guías de cultivo de calidad.
8. *Ingresos:* 100 K visitas/mes × 1,9 páginas por visita × 10 $ = **1.900 $/mes** en temporada [P].

**Referencia de viabilidad para equipos pequeños:** inchcalculator.com (~7,8 M visitas/mes [T]) demuestra que un catálogo de calculadoras útiles, enlazadas entre sí y acompañadas de explicaciones breves, puede escalar sin un gran equipo editorial.

### 6.3 Competidores del resto de nichos (resumen)

| Nicho | 5 competidores relevantes | Dato clave |
|---|---|---|
| ES2 | CaixaBank, BBVA, Santander, Taxdown, Factorial, Payfit, cuestioneslaborales.es, nettocalc.com | Primeras posiciones de bancos y SaaS con autoridad muy alta [V: SERP] |
| ES3 | tarifaluzhora.es, apaga-luz.com, preciodelaluz.org, Selectra, REE/ESIOS | tarifaluzhora.es: 2,2-7 M visitas/mes según fuente [T] |
| ES4 | dieselogasolina.com, Geoportal MITECO, gasolinabarata.info, OCU, apps | dieselogasolina.com: 1,39-1,71 M visitas/mes [T] |
| ES5 | yaq.es, uniscopio.com, notasdecorte.es, simuladores universitarios, prensa | Pico casi exclusivo en junio-julio [V: calendario PAU 2026] |
| US2 | inchcalculator.com, omnicalculator.com, calculator.net, thecalculatorsite.com, homedepot.com | inchcalculator.com: 7,8 M visitas/mes [T] |
| US3 | salestaxhandbook.com, avalara.com, taxjar.com, zamp.com, tax-rates.org | Datos a nivel de ZIP complejos o de pago |
| US4 | omnicalculator.com, petmd.com, akc.org, calculator.net, dogfoodadvisor.com | YMYL veterinario |
| US5 | solunarforecast.com, tides4fishing.com, fishingreminder.com, farmersalmanac.com, Fishbrain | Totalmente automatizable; RPM moderado |

**Pendiente (semana 1, con herramientas gratuitas):** completar en `COMPETIDORES.md`, para los 5 competidores de cada ganador, la antigüedad del dominio (archivo de web.archive.org), las páginas indexadas aproximadas (`site:`), la frecuencia de publicación (sitemap), la presencia en redes sociales y la densidad de anuncios (visita manual automatizada con Playwright).

---

## 7. Matriz comparativa de puntuaciones

Ponderación: la propuesta, **sin cambios**. Se valoró subir "Resistencia a la IA" al 15 %, pero el resultado de los ganadores no cambia (ES1 y US1 siguen primeros en sus mercados), así que se mantiene la ponderación original por simplicidad.

| Nicho | Facilidad 20 % | Ingresos 20 % | Automat. 15 % | Velocidad 15 % | Demanda 10 % | Resist. IA 10 % | Coste 5 % | Riesgo 5 % | **Total** |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **US1** Jardín por ZIP + calculadoras | 55 | 70 | 80 | 55 | 70 | 65 | 90 | 85 | **67,5** |
| **ES1** Calendario laboral por municipio + fechas | 60 | 55 | 75 | 60 | 70 | 50 | 90 | 75 | **63,5** |
| US2 Calculadoras DIY | 35 | 75 | 70 | 40 | 85 | 70 | 90 | 85 | 62,8 |
| US5 Tablas solunares de pesca | 50 | 45 | 85 | 50 | 55 | 85 | 90 | 80 | 61,8 |
| ES3 Precio de la luz PVPC | 20 | 70 | 90 | 30 | 85 | 85 | 85 | 65 | 60,5 |
| ES4 Carburantes por municipio | 40 | 55 | 85 | 45 | 70 | 75 | 80 | 55 | 59,8 |
| ES2 Calculadoras de nómina/IRPF | 30 | 75 | 75 | 35 | 80 | 65 | 90 | 60 | 59,5 |
| US3 Impuesto sobre ventas por ZIP | 35 | 70 | 65 | 40 | 70 | 55 | 75 | 55 | 55,8 |
| US4 Calculadoras de mascotas | 40 | 60 | 60 | 45 | 65 | 55 | 90 | 45 | 54,5 |
| ES5 Notas de corte PAU | 45 | 40 | 50 | 45 | 55 | 60 | 85 | 70 | 50,5 |

Puntuaciones parciales = juicio experto [P] basado en los datos de §5-6 (reproducible en `scripts/modelo.py`). **Sensibilidad:** el margen de ES1 sobre ES3 es corto (3 puntos). Si en la semana 1 Keyword Planner mostrase un volumen de "festivos/calendario laboral" inferior a 1 M/año, se reevaluaría frente a ES3 antes de comprar el dominio.

---

## 8. Selección y justificación

**España: ES1.** No es el nicho con más volumen (lo es ES2 o ES3), sino el que **mejor combina demanda real, competencia batible y datos únicos por página**. La competencia por municipio es pequeña y con un producto mejorable, y ofrece ~8.100 páginas con datos que **no son intercambiables** entre sí (cumple la política de contenido a escala). Además, de ES1 parte una ampliación natural hacia las calculadoras laborales de ES2 a medida que ganemos autoridad.

**EE. UU.: US1.** Las mismas cualidades estructurales que ES1 (dato local oficial + herramienta + recurrencia anual), con **RPM 3-4 veces mayor** y Pinterest como canal secundario natural. Incluye las calculadoras de exterior de US2 para cubrir los meses sin pico.

**Sinergia (decisión clave):** ambos sitios comparten el patrón *"entidad geográfica × dataset oficial × herramienta"*. Un mismo motor (plantillas, generador de páginas, sitemaps, validadores de calidad, pipeline de datos, panel) sirve a los dos. Si un sitio funciona y el otro no, el motor se reutiliza para el pivote (ES3/US5) en semanas, no en meses.

---

## 9. Estimación de tráfico

Supuestos [P]: lanzamiento técnico en la semana 4. Indexación progresiva. ES tiene la ventaja de que la temporada de calendarios 2028 (oct-2027 a ene-2028) coincide con los meses 10-13. US tiene la desventaja de que la primavera de 2027 llega con un dominio de solo 2-4 meses.

| Visitas/día | Día 30 | Día 60 | Día 90 | Día 180 | Día 365 | Día 730 |
|---|---:|---:|---:|---:|---:|---:|
| ES conservador | 5 | 15 | 40 | 120 | 400 | 1.200 |
| **ES realista** | 10 | 40 | 120 | 450 | 1.800 | 5.000 |
| ES optimista | 30 | 120 | 350 | 1.500 | 5.500 | 15.000 |
| US conservador | 3 | 10 | 30 | 120 | 450 | 1.300 |
| **US realista** | 8 | 30 | 100 | 450 | 1.800 | 5.500 |
| US optimista | 25 | 100 | 300 | 1.400 | 5.500 | 18.000 |

Valores medios: en temporada alta pueden ser 2-3 veces mayores y en temporada baja, 0,5 veces.

**Qué tiene que pasar para cada escenario:**
- *Conservador:* indexación lenta (<40 % a 6 meses), pocos enlaces externos y AI Overviews en la mayoría de consultas.
- *Realista:* >60 % de páginas indexadas a 6 meses, 10-20 enlaces externos naturales (ayuntamientos, blogs de RR. HH./jardinería), CTR del 3-5 % en long-tail local y el 20 % de los usuarios repite.
- *Optimista:* aparición en Discover (ES, artículos de "puentes"), una herramienta que se viraliza en Pinterest o Reddit (US) y enlaces desde medios.

---

## 10. Previsión económica

**Fórmula AdSense:** `Ingresos = (Páginas vistas / 1.000) × RPM de página`, con `Páginas vistas = Visitas × páginas por sesión`.

**Hipótesis [P]:** páginas por sesión ES 1,6 y US 1,9. RPM de página ES 1,5 / **3,0** / 5,0 € (conservador/realista/optimista); US 5 / **10** / 18 $. Tipo de cambio 1 $ = 0,86 € (a revisar). Costes por sitio: 25 €/mes (dominio prorrateado + parte de la IA + margen), +30 € desde 5.000 visitas/día y +100 € desde 25.000 (herramientas SEO de pago y monitorización).

### 10.1 España (€)

| Visitas/día | Visitas/mes | Páginas vistas/mes | €/día real | €/mes cons. | **€/mes real** | €/mes opt. | €/año real | Coste/mes | Beneficio/mes real |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 100 | 3.040 | 4.864 | 0,48 | 7 | **15** | 24 | 175 | 25 | −10 |
| 500 | 15.200 | 24.320 | 2,40 | 36 | **73** | 122 | 876 | 25 | 48 |
| 1.000 | 30.400 | 48.640 | 4,80 | 73 | **146** | 243 | 1.751 | 25 | 121 |
| 2.500 | 76.000 | 121.600 | 12,00 | 182 | **365** | 608 | 4.378 | 25 | 340 |
| 5.000 | 152.000 | 243.200 | 24,00 | 365 | **730** | 1.216 | 8.755 | 55 | 675 |
| 10.000 | 304.000 | 486.400 | 48,00 | 730 | **1.459** | 2.432 | 17.510 | 55 | 1.404 |
| 25.000 | 760.000 | 1.216.000 | 120,00 | 1.824 | **3.648** | 6.080 | 43.776 | 125 | 3.523 |
| 50.000 | 1.520.000 | 2.432.000 | 240,00 | 3.648 | **7.296** | 12.160 | 87.552 | 125 | 7.171 |
| 100.000 | 3.040.000 | 4.864.000 | 480,00 | 7.296 | **14.592** | 24.320 | 175.104 | 125 | 14.467 |

### 10.2 Estados Unidos ($; beneficio en €)

| Visitas/día | Visitas/mes | Páginas vistas/mes | $/día real | $/mes cons. | **$/mes real** | $/mes opt. | $/año real | Coste/mes € | Beneficio/mes € real |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 100 | 3.040 | 5.776 | 1,90 | 29 | **58** | 104 | 693 | 25 | 25 |
| 500 | 15.200 | 28.880 | 9,50 | 144 | **289** | 520 | 3.466 | 25 | 223 |
| 1.000 | 30.400 | 57.760 | 19,00 | 289 | **578** | 1.040 | 6.931 | 25 | 472 |
| 2.500 | 76.000 | 144.400 | 47,50 | 722 | **1.444** | 2.599 | 17.328 | 25 | 1.217 |
| 5.000 | 152.000 | 288.800 | 95,00 | 1.444 | **2.888** | 5.198 | 34.656 | 55 | 2.429 |
| 10.000 | 304.000 | 577.600 | 190,00 | 2.888 | **5.776** | 10.397 | 69.312 | 55 | 4.912 |
| 25.000 | 760.000 | 1.444.000 | 475,00 | 7.220 | **14.440** | 25.992 | 173.280 | 125 | 12.293 |
| 50.000 | 1.520.000 | 2.888.000 | 950,00 | 14.440 | **28.880** | 51.984 | 346.560 | 125 | 24.712 |
| 100.000 | 3.040.000 | 5.776.000 | 1.900,00 | 28.880 | **57.760** | 103.968 | 693.120 | 125 | 49.549 |

### 10.3 Tráfico necesario por objetivo de ingresos (escenario realista; entre paréntesis, conservador)

| Objetivo/mes | ES visitas/día | US visitas/día |
|---:|---:|---:|
| 100 € | 685 (1.371) | 201 (403) |
| 500 € | 3.427 (6.853) | 1.007 (2.013) |
| 1.000 € | 6.853 (13.706) | 2.013 (4.026) |
| 3.000 € | 20.559 (41.118) | 6.039 (12.079) |
| 5.000 € | 34.265 (68.531) | 10.066 (20.131) |
| 10.000 € | 68.531 (137.061) | 20.131 (40.263) |

### 10.4 Previsión conjunta (escenario realista)

| Hito | ES €/mes | US €/mes | **Total €/mes** | Coste €/mes | Beneficio €/mes |
|---|---:|---:|---:|---:|---:|
| Día 90 | 0 (sin AdSense aún) | 0 | 0 | 30 | −30 |
| Día 180 | ~66 | ~223 | **~290** | 35 | ~255 |
| Día 365 | ~263 | ~894 | **~1.157** | 45 | ~1.110 |
| Día 730 | ~730 | ~2.732 | **~3.460** | 110 | ~3.350 |

**Inversión necesaria:** ~25-30 € (dos dominios el primer año) + ~30-45 €/mes de operación = **~300-400 € el primer año** en el presupuesto recomendado. **Punto de equilibrio realista:** mes 5-7 para el conjunto (dominado por US).

**Mejora de RPM a medio plazo:** cuando cada sitio supere el umbral de las redes premium (Ezoic, Journey by Mediavine, Raptive; requisitos a verificar en su momento), el RPM puede multiplicarse por 1,5-3 [T, baja]. No se incluye en las previsiones.

**Escenarios de fracaso:** (a) RPM de ES < 1 € y tráfico < 400/día a 12 meses → ES no cubre costes, se pasa a modo mantenimiento (coste ~1 €/mes) y se pivota; (b) US sin indexar en la primavera de 2027 → se espera a la de 2028 solo si las impresiones crecen mes a mes; si no, se pivota a US5/US2 con el mismo motor.

---

## 11. Estrategia SEO

**Arquitectura de URLs**
- ES: `/calendario-laboral/2027/` → `/calendario-laboral/2027/{comunidad}/` → `/calendario-laboral/2027/{comunidad}/{provincia}/{municipio}/`; herramientas en `/calculadora/dias-habiles/`, `/calculadora/vacaciones/`, `/calculadora/finiquito/`, `/puentes/2027/`; guías en `/guias/`.
- US: `/frost-dates/{state}/{city}/`, `/planting-calendar/{state}/{city}/`, `/planting-calendar/{state}/{city}/{crop}/` (solo para los 20-30 cultivos con demanda contrastada), `/zones/{zone}/`, `/calculators/{tool}/`, `/grow/{crop}/`.

**Principios**
1. **Una página = un dato o herramienta único.** No se publica ninguna página de localidad sin datos verificados. Las localidades sin datos propios no se generan, o se marcan `noindex` hasta que los tengan.
2. **Despliegue escalonado por demanda:** primero capitales y municipios de más de 20.000 habitantes (ES, ~400) y las 1.000 localidades de EE. UU. más pobladas. Se amplía solo si la indexación supera el 70 %.
3. **Enlazado interno geográfico:** municipio ↔ provincia ↔ comunidad, municipios cercanos, cultivo ↔ zona ↔ ciudad, y herramienta ↔ página de datos.
4. **Datos estructurados:** `Dataset` y `Place` donde aplique, `BreadcrumbList`, `FAQPage` solo si hay preguntas reales visibles, `WebApplication` para las herramientas. Sin marcado engañoso.
5. **E-E-A-T:** página de metodología con fuentes oficiales, fecha de verificación por página, enlace al boletín o dataset original, página "Quiénes somos" con responsable identificable y canal para reportar errores.
6. **Técnico:** HTML estático, <100 KB por página antes de anuncios, LCP < 2 s en 4G, CLS ≈ 0 (espacios de anuncio reservados), sitemaps por sección, IndexNow (Bing/Yandex) en cada publicación, y Search Console + Bing Webmaster.
7. **Contenido editorial (pocas páginas y buenas):** ES: "puentes 2027", "cómo se calculan los días hábiles", "festivos recuperables", "calendario escolar". US: guías de los 30 cultivos principales con fechas relativas a la helada.
8. **Antícanibalización:** registro de keyword → URL en `data/keyword-map.json`, validado en la CI (dos páginas no pueden apuntar a la misma keyword principal).

## 12. Estrategia de captación de tráfico

| Canal | ES1 | US1 | Coste | Automatización | KPI / criterio de abandono |
|---|---|---|---|---|---|
| Google Search | **Principal** | **Principal** | 0 | Alta | Impresiones y clics en GSC |
| Bing (IndexNow) | Sí | Sí (Bing ≈ 5-10 % del mercado en EE. UU.) | 0 | Total | Clics en Bing Webmaster |
| Google Discover | Sí (artículos de "puentes", "calendario 2028") | Secundario | 0 | Media | Abandonar si 0 clics a 6 meses |
| **Pinterest** | No (irrelevante en el nicho) | **Sí, canal 2** (pines por cultivo y zona) | 0 | Alta vía API v5 (requiere aprobación de la app) | >1.000 clics/mes al 6.º mes o se reduce a mantenimiento |
| Newsletter / avisos por email | **Sí** ("tu festivo local se acerca") | **Sí** ("siembra esta semana en tu zona") | 0 hasta ~1.000 suscriptores (Buttondown/Brevo gratis, a verificar) | Total | Tasa de apertura >35 %; recurrencia |
| X | Opcional: 1 publicación/día automatizada de "festivos de mañana" | No | 0 (API gratuita muy limitada; publicar requiere un plan que puede ser de pago, a verificar) | Media | Abandonar si <100 clics/mes a 3 meses |
| Reddit | No (no hay comunidad adecuada) | Puntual en r/vegetablegardening y r/gardening, solo con aportaciones genuinas y manuales | 0 | Ninguna (prohibido automatizar) | Solo si aporta enlaces naturales |
| Facebook / Instagram / TikTok / Shorts | No en la fase 1 | No en la fase 1 | — | — | Se revisa en el mes 6 |
| Enlaces externos | Ayuntamientos, asesorías, sindicatos (widget embebible de "calendario laboral de tu municipio") | Extensiones agrarias, clubes de jardinería (widget de "frost date") | 0 | Media (detección y propuesta automáticas; el contacto lo envías tú o se aprueba antes) | Enlaces/mes |
| Distribución de herramientas | Widget y .ics gratuitos con atribución | Widget gratuito + calendario imprimible en PDF | 0 | Alta | Embeds activos |

Prohibido en todo momento: compra de tráfico, intercambio de clics, bots de interacción, spam en foros y tráfico incentivado.

## 13. Arquitectura técnica

**Reutilización de lo existente (sin tocar proyectos actuales):** GitHub (nuevo repositorio privado), Cloudflare (Pages + Registrar + Access), y opcionalmente Supabase solo si más adelante hacen falta suscripciones; en la fase 1 la newsletter usa un proveedor externo gratuito. **No se usan Vercel ni Railway** (ya alojan otros proyectos y no aportan nada aquí). Este repositorio (`webs-negocios`) solo guarda la documentación del estudio en `docs/adsense/` (excluida del despliegue de Vercel por `.vercelignore`).

```
repo: adsense-sites (nuevo, privado)
├── apps/
│   ├── es-calendario/      Astro → Cloudflare Pages (dominio .es)
│   ├── us-garden/          Astro → Cloudflare Pages (dominio .com)
│   └── panel/              Astro estático protegido con Cloudflare Access (gratis hasta 50 usuarios)
├── packages/
│   ├── core/               plantillas, SEO, schema, sitemaps, enlazado, componentes de anuncio con espacio reservado
│   ├── data-pipeline/      extracción → normalización → validación → JSON versionado
│   └── quality/            validadores: duplicados, canibalización, datos faltantes, longitud, enlaces rotos, Lighthouse
├── data/                   datasets versionados en git (la "base de datos")
├── automation/             scripts de las tareas diarias, semanales y mensuales
└── .github/workflows/      cron + CI + despliegue
```

- **Sin base de datos en producción:** los datos son JSON/CSV versionados en git, y Astro genera HTML estático en la compilación. Escala a decenas de miles de páginas (Cloudflare Pages: límite de 20.000 archivos por despliegue en el plan gratuito, a verificar; si se supera, se pasa a Workers con assets estáticos, también gratis).
- **Herramientas interactivas:** JavaScript del lado del cliente (cálculo local, sin servidor).
- **Cumplimiento:** CMP certificada de Google (Privacidad y mensajes), Consent Mode v2, mensajes de normativa de estados de EE. UU., `ads.txt`, política de privacidad y cookies, aviso legal (LSSI-CE en ES) y página de contacto.
- **Accesibilidad:** WCAG 2.2 AA (contraste, teclado, etiquetas y tablas accesibles).

## 14. Sistema de automatización

### 14.1 Qué hace cada pieza

| Capa | Herramienta | Coste | Función |
|---|---|---|---|
| Programador | **GitHub Actions** (cron) | 0 (2.000 min/mes en repo privado; uso estimado: 300-600) | Tareas diarias, semanales y mensuales |
| Hosting | Cloudflare Pages | 0 | Despliegue automático al hacer merge en `main` |
| IA | API de Claude (modelo económico para clasificar y extraer; modelo superior solo para redactar y revisar) | 10-30 €/mes con **tope duro** | Extracción de boletines, borradores, revisión de calidad |
| Datos | NOAA, USDA, BOE y boletines, Census | 0 | Fuentes primarias |
| SEO | Search Console API, Bing Webmaster API, IndexNow | 0 | Rendimiento, indexación, avisos |
| Analítica | GA4 Data API (o Cloudflare Web Analytics, más ligero) | 0 | Visitas y usuarios recurrentes |
| Ingresos | AdSense Management API | 0 | Ingresos, RPM |
| Alertas | Issues de GitHub + email / Telegram bot | 0 | Errores y aprobaciones pendientes |
| Copias de seguridad | Git (código y datos) + exportación mensual de métricas a un release | 0 | Recuperación |

### 14.2 Flujo de publicación con controles

`detectar oportunidad → crear tarea (issue) → generar datos/contenido en una rama → validadores automáticos → PR → auto-merge si es de "riesgo bajo" (actualización de datos que pasa la verificación cruzada) / revisión humana si es "riesgo alto" (contenido nuevo de tipo guía, normativa, primeras 20 páginas de cada plantilla) → despliegue → ping a IndexNow → seguimiento de indexación a los 7, 14 y 28 días → informe`

**Controles anti-error:** (1) verificación cruzada de cada festivo con al menos dos fuentes o con el boletín original y su URL guardada; (2) esquema JSON estricto; (3) límite de páginas nuevas por día (de 20 a 50, según la indexación); (4) diff máximo por PR (si cambia más del 10 % de los datos de golpe, se bloquea y se avisa); (5) interruptor general (`AUTOMATION_ENABLED=false` en variables del repositorio) que detiene todas las tareas; (6) reversión con un clic desde Cloudflare Pages.

**Presupuestos:** límite mensual en la consola de la API de IA y contador propio de tokens por ejecución (si se supera el presupuesto diario, la tarea se detiene y abre una incidencia).

**Credenciales:** solo en GitHub Secrets y en las variables de Cloudflare, con cuentas de servicio de Google de alcance mínimo (solo lectura de Search Console, GA4 y AdSense). Nunca en el código.

### 14.3 Calendario de tareas

| Frecuencia | Tareas |
|---|---|
| Diaria | Comprobación de disponibilidad y Core Web Vitals; descarga de métricas (GSC, GA4, AdSense) al panel; revisión de errores 404/5xx; vigilancia de los sitemaps de competidores (solo URLs nuevas, respetando robots.txt); revisión de boletines nuevos (ES, temporada sep-ene); pings a IndexNow |
| Semanal | Informe ejecutivo (Markdown en el repo + email); detección de consultas con impresiones sin página dedicada (*query gaps*); propuestas de contenido o herramienta puntuadas por impacto/coste; actualización del backlog; comprobación de canibalización |
| Mensual | Rentabilidad y costes; actualización de previsiones; auditoría de páginas sin impresiones a 90 días (mejorar, consolidar o `noindex`); copia de seguridad de métricas; revisión de criterios de continuar o pivotar |

### 14.4 Inteligencia competitiva (dentro de lo permitido)

- **Fuentes legítimas:** sitemaps XML y feeds RSS públicos (respetando robots.txt, con 1 solicitud cada pocos segundos como máximo y un user-agent identificable), consultas propias en Search Console, Google Trends (manual o con la API de Trends si se obtiene acceso; está en fase alfa [T]) y fichas públicas gratuitas de Semrush/Similarweb consultadas manualmente cada mes.
- **Detecta:** URLs nuevas de competidores, nuevas herramientas (patrón `/calculator/`, `/calculadora/`), cambios de título y consultas emergentes en nuestro GSC.
- **Clasifica** cada oportunidad por impacto (1-5), dificultad (1-5), tiempo, coste y probabilidad de éxito. Si el impacto es ≥ 4 y la dificultad ≤ 2, entra automáticamente en el backlog de la semana.
- **Nunca** copia textos, diseños ni código: solo patrones (qué herramienta existe y qué intención cubre).

### 14.5 Qué puede hacer cada parte (sin promesas de más)

| Lo hago yo en conversación (Claude) | Lo hace la infraestructura sola (sin abrir Claude) | Lo tienes que hacer tú |
|---|---|---|
| Diseño, desarrollo, contenido de alta calidad, revisión de informes, decisiones estratégicas, nuevas herramientas | Cron de GitHub Actions: recogida de datos, validaciones, despliegues, informes, alertas, borradores con IA (vía API con tu clave y presupuesto) | Cuentas con tu identidad, pagos, dominios, AdSense, aprobaciones de gastos, decisiones legales y fiscales, revisar PR marcadas como de "riesgo alto" (o delegarlo) |

**Límite honesto:** la parte "inteligente" autónoma (redactar o decidir sin ti ni sin mí) solo existe si autorizas una **clave de API de IA con presupuesto**. Sin ella, las tareas automáticas cubren datos, validación, despliegue y métricas (~70 % de la operación), y el contenido nuevo se produce cuando abres una sesión conmigo.

## 15. Panel de control

**Solución:** un sitio estático `apps/panel` regenerado cada día por GitHub Actions con los datos de GSC, GA4/Cloudflare Analytics y AdSense, protegido con **Cloudflare Access** (inicio de sesión con tu email, gratis). Coste 0 €.

**Contenido (una pantalla, lectura en <2 min):** semáforo por sitio (en línea, errores, indexación); visitas de hoy/7 días/30 días frente al objetivo; impresiones, clics, CTR y posición; páginas publicadas frente a indexadas; ingresos, RPM, coste y beneficio del mes; top 5 de páginas que suben o bajan; oportunidades nuevas puntuadas; ejecuciones de automatización (OK/fallidas); **"Te necesito para…"** (lista agrupada de intervenciones humanas con el tiempo estimado de cada una).

## 16. Plan de trabajo de 26 semanas

**Convenciones:** S = semana. "Tú" = intervención humana con su tiempo estimado. Los objetivos de impresiones y tráfico se recalibran cada 4 semanas con datos reales.

### Fase 0-1 (S1-S12), con detalle

| Sem. | Objetivo | Tareas (yo) | Entregables | Páginas/herramientas | Objetivos medibles | Tú (tiempo) | Coste | Éxito / corrección |
|---|---|---|---|---|---|---|---|---|
| **S1** | Validar la demanda y montar las cuentas | Validar volúmenes con Keyword Planner y Trends (con tu cuenta); completar la ficha de competidores (archivo histórico, `site:`, sitemaps, densidad de anuncios); prototipo de los datos de ES (festivos 2027 de 3 comunidades) y US (heladas de 1 estado) | `VALIDACION_KEYWORDS.md`, `COMPETIDORES.md` completo, muestra de datos | 0 | Volumen ES ≥ 1 M/año y US ≥ 5 M/año en el clúster | Aprobar nichos y presupuesto; crear la cuenta de Google Ads sin campaña para Keyword Planner; comprar 2 dominios en Cloudflare Registrar; decidir el titular legal (**~90 min**) | ~25 € | Si la validación no alcanza el umbral: cambio a ES3/US2 **antes** de comprar el dominio |
| **S2** | Motor común | Monorepo Astro, `core` (plantillas, SEO, schema, sitemaps), CI con validadores y Lighthouse, despliegue en Cloudflare Pages | Repositorio `adsense-sites`, CI en verde | Esqueleto de los 2 sitios | Lighthouse ≥ 95 en móvil | Dar acceso al repositorio y a Cloudflare (token de alcance limitado) (**15 min**) | 0 | — |
| **S3** | Pipeline de datos de ES | Extracción de festivos nacionales/autonómicos 2027 + locales de las comunidades ya publicadas; verificación cruzada; esquema | `data/es/festivos-2027.json` | — | ≥ 1.500 municipios verificados | — | IA ~5 € | Precisión del 100 % en una muestra de 50 revisada a mano (por mí); si <98 %, se refuerza la validación |
| **S4** | Lanzamiento técnico de ES | Plantillas de municipio, provincia y comunidad; calculadora de días hábiles; .ics; páginas legales; Search Console + sitemap; IndexNow | Sitio ES en producción | ~400 municipios (>20 K hab.) + 3 herramientas + 6 guías | Indexación: 20 % a los 14 días | Verificar el dominio en Search Console y Bing (**15 min**) | 0 | Si a los 14 días <10 % indexado: revisar la calidad de la plantilla y los enlaces internos |
| **S5** | Pipeline de datos de US | Normales NOAA 1991-2020 (probabilidades de helada por estación), zonas USDA por ZIP, cruce ZIP→ciudad→estación más cercana con control de distancia y altitud | `data/us/*.json` | — | 1.000 ciudades con datos completos | — | 0 | Contraste con los PDF del NWS en 20 ciudades (desviación ≤ 3 días) |
| **S6** | Lanzamiento técnico de US | Plantillas de frost dates, planting calendar (20 cultivos) y zonas; 4 calculadoras (mulch, soil, gravel, raised bed); legal + Search Console | Sitio US en producción | ~1.000 ciudades × 2 + 4 herramientas + 10 guías de cultivo | 20 % indexado a los 14 días | Verificar en Search Console y Bing (**15 min**) | 0 | Igual que en S4 |
| **S7** | Medición y panel | GA4/Cloudflare Analytics; panel v1 con datos de GSC; alertas; informe semanal automático | Panel privado en línea | — | Panel actualizado cada día | Crear la propiedad GA4 y la cuenta de servicio, y dar acceso de solo lectura (**20 min**) | 0 | — |
| **S8** | Ampliación de ES | Municipios de 5-20 K hab. (si la indexación de S4 ≥ 50 %); calculadora de vacaciones y finiquito; página "puentes 2027" | +1.500 páginas | +2 herramientas | 1.000-3.000 impresiones/semana (ES) | — | IA ~5 € | Si la indexación <50 %: no se amplía; se mejora el enlazado y el contenido único por página |
| **S9** | Captación de enlaces | Widget embebible de "calendario de tu municipio" y "frost date"; lista de 100 destinatarios (asesorías, ayuntamientos, extensiones agrarias) | Widgets + borradores de email | 2 widgets | — | Aprobar el texto de contacto y enviarlo desde tu email (o autorizar un remitente) (**20 min**) | 0 | ≥ 5 enlaces en 4 semanas; si no, se cambia el ángulo (datos abiertos o notas de prensa) |
| **S10** | Pinterest (US) | Cuenta de empresa, plantillas de pin por cultivo y zona, solicitud de acceso a la API v5 | 50 pines preparados | — | — | Crear la cuenta de Pinterest Business y autorizar la app (**20 min**) | 0 | — |
| **S11** | Preparación para AdSense | Revisión de políticas, páginas Sobre/Contacto/Metodología, CMP de Google, `ads.txt`, espacios reservados; auditoría de calidad de las 50 páginas principales | Checklist de AdSense completo | — | 100 % de páginas legales; 0 errores críticos | — | 0 | — |
| **S12** | Solicitud de AdSense + revisión del día 90 | Revisión de los criterios del día 90; recalibrar previsiones; plan S13-S26 | Informe del día 90 | Ampliación según los datos | ES 3-10 K impresiones/semana, US 2-8 K | **Solicitar AdSense** (identidad y datos fiscales; **~45 min**) y configurar CMP/mensajes en la cuenta | 0 | Ver los hitos del día 90 y §20 |

**Objetivos de indexación S1-S12:** ≥ 60 % de las páginas publicadas al final de S12. Impresiones: ES 3-10 K/semana y US 2-8 K/semana en S12 [P]. Ingresos: 0 (AdSense en revisión).

### Fase 2 (S13-S26), plan semanal resumido

| Sem. | Objetivo principal | Detalle |
|---|---|---|
| S13 | Aprobación de AdSense | Si se aprueba: activar Auto ads con densidad baja-media y espacios fijos sin CLS. Si se rechaza: corregir el motivo y volver a solicitar a las 2-4 semanas |
| S14 | Calendario 2028 (preparación ES) | Pipeline de vigilancia de boletines para 2028 (publicaciones desde jul-sep 2027); plantilla de "año siguiente" |
| S15 | Contenido de US para el verano y otoño | Guías de siembra de otoño y "first frost date"; calculadoras de riego y fertilizante |
| S16 | Experimento A/B de CTR | Títulos con año, municipio y "oficial", medido en GSC durante 4 semanas |
| S17 | Avisos por email (ES + US) | Formulario de doble confirmación; envío automático por municipio o zona |
| S18 | Auditoría de las páginas débiles | Sin impresiones a 60 días → mejorar, consolidar o `noindex` |
| S19 | Ampliación de US | 1.000 → 3.000 ciudades si la indexación ≥ 60 % |
| S20 | Calculadoras laborales (ES) | Horas extra, permisos retribuidos, plazos administrativos (Ley 39/2015) |
| S21 | Optimización de anuncios | Ajuste de la densidad según RPM y Web Vitals; anuncios fijos en lugar de Auto ads si mejora el RPM |
| S22 | Enlaces, ronda 2 | Basada en lo que funcionó en S9 |
| S23 | Discover / noticias de ES | Pieza "Puentes 2028" en cuanto haya datos oficiales |
| S24 | Pinterest: revisión | Mantener o abandonar según el KPI (§12) |
| S25 | Revisión del día 180 | Criterios de continuar, aumentar o pivotar |
| S26 | Plan del semestre 2 | Presupuesto, posible tercer sitio (US5) reutilizando el motor |

### Hitos

| Día | ES | US | Decisión |
|---|---|---|---|
| 30 | Sitio en producción, ≥ 400 páginas, Search Console activo | Datos validados, sitio a punto de salir | — |
| 60 | ≥ 50 % indexado, ≥ 1.000 impresiones/semana | ≥ 40 % indexado, primeras impresiones | Si hay 0 impresiones: revisión técnica urgente |
| 90 | 3-10 K impresiones/semana, ≥ 60 % indexado, AdSense solicitado | 2-8 K impresiones/semana | Continuar / ajustar |
| 180 | ≥ 400 visitas/día (realista), AdSense activo | ≥ 400 visitas/día (si llega la temporada) | **Continuar / aumentar / cambiar de enfoque** (ver §20) |

## 17. Presupuesto

| Concepto | Mínimo | **Recomendado** | Escalado |
|---|---:|---:|---:|
| Dominios (.es + .com, Cloudflare Registrar a precio de coste) | ~2 €/mes (≈ 25 €/año) | ~2 €/mes | ~2 €/mes |
| Hosting (Cloudflare Pages) | 0 | 0 | 0-5 € (Workers Paid si hiciera falta) |
| Base de datos | 0 | 0 | 0 |
| API de IA (con tope duro) | 0 (contenido solo en sesiones conmigo) | **20-30 €** | 60-100 € |
| Herramientas SEO | 0 (GSC, Bing, fichas gratuitas) | 0 | 30-130 € (Semrush/Ahrefs Lite cuando el tráfico lo justifique) |
| Email / newsletter | 0 (plan gratuito) | 0 | 10-20 € |
| GitHub Actions | 0 | 0 | 0-5 € |
| Redes sociales | 0 | 0 | 0 |
| **Total/mes** | **~2 €** | **~25-35 €** | **~100-250 €** |
| **Límite de gasto** | — | Tope de IA de 30 €/mes; alerta al 80 % | Solo se activa si los ingresos superan 3 veces el coste |

Ningún gasto se activa sin tu aprobación explícita. El paso a "escalado" requiere ingresos ≥ 3 × coste durante 2 meses seguidos.

## 18. Riesgos y escenarios de fracaso

| Riesgo | Probabilidad [P] | Impacto | Prevención | Plan B |
|---|---|---|---|---|
| Google no posiciona las webs | Media | Alto | Despliegue escalonado, calidad por página, enlaces, Bing | A los 180 días sin señales: pivotar con el mismo motor (ES3/US2/US5) |
| AdSense rechaza la solicitud | Media | Medio | Checklist de políticas, contenido sustancial, páginas legales, sin datos copiados | Corregir y volver a solicitar; mientras tanto, Ezoic (sin mínimo de tráfico, a verificar) o afiliación (semillas y herramientas en US) |
| RPM real inferior al previsto | Alta en ES | Medio | Estimaciones conservadoras; contenido con intención comercial (calculadoras laborales) | Priorizar US en esfuerzo; redes premium al alcanzar el umbral |
| Competidores con más autoridad | Media | Medio | Long-tail local y herramientas diferenciadas | Nichos de localidades pequeñas y sin cubrir |
| La IA reduce las búsquedas | Alta | Alto | Herramientas, .ics y avisos (valor que la IA no sustituye); captura de email | Canal propio (newsletter) + Pinterest |
| Contenido sin indexar | Media | Alto | Limitar el volumen, enlazado interno, sitemaps, eliminar páginas débiles | Consolidar en menos páginas más ricas |
| Automatizaciones demasiado caras | Baja | Bajo | Tope duro de presupuesto, modelos económicos, caché | Modo mínimo (2 €/mes) |
| Cambio del algoritmo de Google | Media | Alto | Diversificación (Bing, email, Pinterest), calidad | Auditoría y consolidación |
| Una API restringe el acceso (Pinterest, X, Ministerio) | Media | Bajo-medio | Datos en caché versionados en git; ningún canal crítico depende de una API social | Publicación manual o abandono del canal |
| Error en los datos (festivo incorrecto) | Baja-media | **Alto** (confianza) | Verificación cruzada, enlace a la fuente, botón "reportar error" y aviso de responsabilidad | Corrección en <24 h y registro público de cambios |

**Límites:** máximo **12 meses y 500 € de gasto acumulado** por sitio sin alcanzar el punto de equilibrio antes de pivotar. Revisión formal en los días 90, 180 y 365.

## 19. Tu dedicación estimada

| Periodo | Horas/semana | Qué |
|---|---:|---|
| S1 | ~1,5-2 h | Aprobación, dominios, Google Ads (Keyword Planner), decisión legal |
| S2-S7 | ~30 min | Verificaciones de Search Console y Bing, GA4, accesos |
| S8-S12 | ~30-45 min | Enlaces (envío o aprobación), Pinterest, solicitud de AdSense |
| S13-S26 | ~30 min | Revisión del panel y del informe semanal; aprobar las PR de "riesgo alto" (opcional) |
| Estable (mes 7+) | **20-40 min** | Lectura del informe, aprobaciones agrupadas y pagos |

**Decisiones legales y fiscales que te corresponden (no soy asesor):** quién figura como titular (persona física o sociedad) en el aviso legal (LSSI-CE exige identificarlo) y en AdSense; cómo declarar los ingresos de AdSense (IRPF; posible alta en el RETA si hay habitualidad); y el formulario fiscal de EE. UU. en AdSense (W-8BEN para residentes en España, por el convenio de doble imposición). **Recomiendo una consulta breve con un gestor** antes de solicitar AdSense.

## 20. Criterios de éxito y abandono

| Situación | Señal (evaluada a 90/180/365 días) | Acción |
|---|---|---|
| **Continuar** | Impresiones con crecimiento >20 % mes a mes e indexación ≥ 60 % | Mantener el plan |
| **Aumentar producción** | Indexación ≥ 75 %, CTR ≥ 3 % y RPM ≥ escenario realista | Ampliar páginas o herramientas y subir el presupuesto de IA (con tu aprobación) |
| **Cambiar el enfoque** | Impresiones planas 8 semanas seguidas pese a la indexación | Más herramientas y menos páginas; otros clústeres del nicho |
| **Reducir costes** | Ingresos < coste 3 meses después de AdSense | Modo mínimo (2 €/mes) |
| **Abandonar un canal** | KPI del canal por debajo del umbral de §12 en la fecha indicada | Cerrar el canal y documentarlo en `DECISIONES.md` |
| **Pivotar de nicho** | A los 180 días <10 K impresiones/semana, o a los 365 días sin cubrir costes | Siguiente nicho de la matriz reutilizando el motor |

## 21. Conclusiones y próximos pasos

1. **Recomendación:** aprobar **ES1 (calendario laboral por municipio + calculadoras de fechas)** y **US1 (planificación de jardín por ZIP + calculadoras de jardín)** con el **presupuesto recomendado (~25-35 €/mes, tope de IA de 30 €)**.
2. **US1 es el motor económico** (RPM ~3,4 veces superior); **ES1 es el de menor riesgo y el más rápido** gracias a la competencia débil por municipio y a la temporada 2028, que coincide con los meses 10-13.
3. **Lo primero tras tu aprobación (S1):** validación de volúmenes con Keyword Planner antes de comprar los dominios. Si la validación contradice el estudio, te lo diré y cambiaremos de nicho **antes** de gastar.
4. **Para aprobar, responde con:** "Apruebo ES1 + US1, presupuesto recomendado". A partir de ahí ejecuto S1-S2 y te envío un único bloque de tareas.

*Documentos vinculados:* `PROJECT_STATUS.md`, `DECISIONES.md`, `FUENTES.md`, `scripts/modelo.py`, `modelo_salida.md`.
