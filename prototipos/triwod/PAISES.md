# Mercados: cómo se organiza cada país y qué división compite

Investigación para decidir, en cada país, qué división territorial genera más identidad y por tanto más rivalidad en la clasificación. Datos en `mercados/catalogo.json` (los recuentos y valoraciones son de la investigación; la tabla se regenera con `python3 mercados/mercados.py catalogo`).

## Criterios

- **Compite**: la división que forma la clasificación diaria. Debe (1) usarse en la vida diaria ("soy de Sevilla", "I'm from Ohio"), (2) tener rivalidades reconocibles (deporte, cultura, política), (3) tener entre ~8 y ~100 unidades de tamaño comparable, para que todas puedan llegar al mínimo de jugadores, y (4) poder deducirse del código postal cuando sea posible.
- **Grupo**: un nivel superior opcional para filtrar la clasificación ("Mi comunidad", "My region").
- **Identidad** (alta/media/baja): *valoración propia*, no un dato medido. Apoyos verificables usados: Eurobarómetro estándar 89 (2018), apego a la ciudad/pueblo frente al país en España (93 % frente a 86 %); encuesta ALLBUS de Alemania sobre el apego a los Länder (Hildebrandt y Trüdinger, 2021). En los demás países la valoración se basa en el uso del nombre, las competiciones deportivas por división y su peso institucional.
- **CP → división**: *automático* si la fuente da el prefijo postal de cada división (el usuario escribe su CP y la división se deduce); *elección* si no (el usuario elige su división de una lista y el CP solo se valida).

## Fuentes (verificables)

- Formato de código postal, divisiones de primer nivel y prefijos postales: Google libaddressinput (`countryinfo.txt`, Apache 2.0), los datos de direcciones de Android y Chrome.
- Divisiones cuando la fuente anterior no las tiene: ISO 3166-2 vía Debian iso-codes (paquete `pycountry`, LGPL-2.1).
- Zonas horarias: base de datos de IANA (`zone.tab`).
- España: INE (provincias y comunidades autónomas). Estados Unidos: Census Bureau (regiones censales).
- Cada ficha (`mercados/paises/XX.json`) guarda la fuente usada, la fecha y su huella sha256.

## Tabla

| País | Fase | Compite | Grupo | Identidad | Divisiones en la fuente | CP | CP → división |
|---|---|---|---|---|---|---|---|
| ES | 1 | provincia (50 + 2 ciudades autónomas) | comunidad autónoma (17 + 2) | alta | 52 | sí | automático |
| US | 1 | estado (50 + DC) | región censal (4: Northeast, Midwest, South, West) | alta | 62 | sí | automático |
| MX | 2 | estado (31 + Ciudad de México) | – | alta | 32 | sí | automático |
| AR | 2 | provincia (23 + CABA) | región estadística (NOA, NEA, Cuyo, Pampeana, Patagonia) | alta | 24 | sí | automático |
| CO | 2 | departamento (32 + Bogotá D. C.) | región natural (Andina, Caribe, Pacífica, Orinoquía, Amazonía, Insular) | alta | – | sí | elección |
| CL | 2 | región (16) | – | media | 15 | sí | elección |
| PE | 2 | departamento (24 + Callao) | – | alta | – | sí | elección |
| VE | 2 | estado (23 + Distrito Capital) | – | media | 25 | sí | elección |
| EC | 2 | provincia (24) | región natural (Costa, Sierra, Amazonía, Galápagos) | alta | – | sí | elección |
| GT | 2 | departamento (22) | – | media | – | sí | elección |
| UY | 2 | departamento (19) | – | media | 19 | sí | automático |
| PY | 2 | departamento (17 + Asunción) | – | media | – | sí | elección |
| BO | 2 | departamento (9) | – | alta | – | no | elección (sin CP) |
| DO | 2 | provincia (31 + Distrito Nacional) | – | media | – | sí | elección |
| CR | 2 | provincia (7) | – | media | – | sí | elección |
| PA | 2 | provincia (10 + comarcas indígenas) | – | media | – | no | elección (sin CP) |
| SV | 2 | departamento (14) | – | media | 14 | sí | automático |
| HN | 2 | departamento (18) | – | media | – | sí | elección |
| NI | 2 | departamento (15 + 2 regiones autónomas) | – | media | 17 | sí | automático |
| PR | 2 | municipio (78) | – | alta | – | sí | elección |
| GB | 2 | condado (≈ 90 (condados ceremoniales de Inglaterra, áreas de Escocia, Gales e Irlanda del Norte)) | nación (Inglaterra, Escocia, Gales, Irlanda del Norte) | alta | – | sí | elección |
| CA | 2 | provincia/territorio (10 + 3) | – | alta | 13 | sí | automático |
| AU | 2 | estado/territorio (6 + 2) | – | alta | 8 | sí | automático |
| IE | 2 | condado (26) | provincia histórica (Leinster, Munster, Connacht, Ulster) | alta | 26 | no | elección (sin CP) |
| NZ | 2 | región (16) | – | media | – | sí | elección |
| IN | 2 | estado/territorio de la Unión (28 + 8) | – | alta | 35 | sí | automático |
| ZA | 2 | provincia (9) | – | media | – | sí | elección |
| NG | 2 | estado (36 + FCT) | zona geopolítica (6) | alta | 37 | sí | elección |
| PH | 2 | provincia (≈ 82) | región (17-18) | media | 81 | sí | automático |
| FR | 3 | departamento (96 + 5 de ultramar) | región (13 + 5) | alta | – | sí | elección |
| DE | 3 | estado federado (Land) (16) | – | alta | – | sí | elección |
| AT | 3 | estado federado (Land) (9) | – | alta | – | sí | elección |
| CH | 3 | cantón (26) | – | alta | 26 | sí | elección |
| IT | 3 | provincia (≈ 107) | región (20) | alta | 113 | sí | automático |
| PT | 3 | distrito / región autónoma (18 + 2) | – | media | – | sí | elección |
| BR | 3 | estado (26 + Distrito Federal) | región (5) | alta | 27 | sí | automático |
| NL | 3 | provincia (12) | – | media | – | sí | elección |
| BE | 3 | provincia (10 + Bruselas) | región (Flandes, Valonia, Bruselas) | media | – | sí | elección |
| PL | 3 | voivodato (16) | – | media | – | sí | elección |
| SE | 3 | provincia (län) (21) | – | media | – | sí | elección |
| NO | 3 | condado (fylke) (15 (desde 2024)) | – | media | – | sí | elección |
| DK | 3 | región (5) | – | baja | – | sí | elección |
| FI | 3 | región (maakunta) (19) | – | media | – | sí | elección |
| JP | 3 | prefectura (47) | región (8) | alta | 47 | sí | automático |
| KR | 3 | provincia/ciudad metropolitana (17) | – | alta | 17 | sí | automático |
| TR | 3 | provincia (il) (81) | región geográfica (7) | alta | – | sí | elección |
| ID | 3 | provincia (38) | – | media | 33 | sí | elección |
| EG | 3 | gobernación (27) | – | media | 27 | sí | automático |
| SA | 3 | región (13) | – | media | – | sí | elección |
| MA | 3 | región (12) | – | media | – | sí | elección |
| CN | 0 | provincia (34) | – | alta | 34 | sí | elección |
| RU | 0 | sujeto federal (83 reconocidos internacionalmente) | – | media | – | sí | elección |

## Motivo por país

### Fase 1: Lanzamiento

- **ES** — provincia: La CCAA tiene más identidad política (Cataluña, País Vasco, Galicia, Andalucía), pero la provincia da 52 rivales de tamaño parecido, coincide con las 2 primeras cifras del CP y se filtra por CCAA. El Eurobarómetro 89 (2018) mostró que en España el apego a la ciudad/pueblo (93 %) supera al apego al país (86 %): la identidad local pesa.
- **US** — estado: El estado es la identidad territorial dominante (deportes universitarios, matrículas, política). Las 4 regiones del Census Bureau sirven de filtro. Territorios (PR, GU, VI, AS, MP) y códigos militares quedan fuera del mercado US; PR puede ser mercado propio en español.

### Fase 2: Siguiente ola (idioma ya disponible; cada país necesita su edición propia con su diccionario regional)

- **MX** — estado: Identidad estatal muy marcada (gentilicios, fútbol). 32 rivales sin necesidad de agrupar.
- **AR** — provincia: Provincias con fuerte identidad (porteños frente a provincias). La letra del código postal (CPA) identifica la provincia.
- **CO** — departamento: Paisas, costeños, rolos, vallunos: la identidad departamental y regional es muy fuerte. CP de 6 cifras; las 2 primeras parecen corresponder al departamento (por verificar con 4-72).
- **CL** — región: Regiones numeradas y conocidas por todos. libaddressinput lista 15 (no incluye Ñuble, creada en 2018): hay que corregir a mano.
- **PE** — departamento: Identidad departamental fuerte (Arequipa, Cusco).
- **VE** — estado: Estados reconocibles. Monetización publicitaria baja y situación del país: no prioritario.
- **EC** — provincia: Rivalidad Costa–Sierra (Guayaquil–Quito).
- **GT** — departamento: 
- **UY** — departamento: Montevideo concentra la mitad de la población: exigir un mínimo de jugadores bajo.
- **PY** — departamento: 
- **BO** — departamento: Identidad departamental muy fuerte (cambas y collas). Sin código postal: modo elección.
- **DO** — provincia: 
- **CR** — provincia: 
- **PA** — provincia: 
- **SV** — departamento: 
- **HN** — departamento: 
- **NI** — departamento: 
- **PR** — municipio: Sin divisiones intermedias; el municipio (pueblo) es la identidad. Código ISO propio (PR) aunque comparte ZIP con EE. UU.
- **GB** — condado: La nación es la identidad más fuerte, pero Inglaterra tiene el 84 % de la población: compiten condados (Yorkshire, Lancashire, Kent...) y se filtra por nación. Los códigos postales no siguen los límites de los condados: modo elección.
- **CA** — provincia/territorio: Identidad provincial fuerte; la primera letra del código postal da la provincia.
- **AU** — estado/territorio: Rivalidad de estados (State of Origin). Pocas unidades: competición muy legible.
- **IE** — condado: El condado es la identidad irlandesa por excelencia (GAA). El Eircode no permite deducir el condado: modo elección.
- **NZ** — región: Regiones asociadas a las provincias del rugby.
- **IN** — estado/territorio de la Unión: Identidad lingüística por estado. Mercado enorme con RPM bajo; el inglés solo llega a una parte de la población.
- **ZA** — provincia: 
- **NG** — estado: 
- **PH** — provincia: libaddressinput da el prefijo postal de 81 provincias; la agrupación en regiones hay que añadirla.

### Fase 3: Requiere un idioma nuevo

- **FR** — departamento: Los franceses se identifican por el número del departamento (las 2 primeras cifras del CP; Córcega 20 → 2A/2B por regla).
- **DE** — estado federado (Land): Identidad regional fuerte, sobre todo en el este (encuesta ALLBUS; Hildebrandt y Trüdinger, 2021). Las zonas postales no coinciden con los Länder: modo elección.
- **AT** — estado federado (Land): 
- **CH** — cantón: El cantón es la identidad suiza básica. Varios idiomas en un país: un ranking por idioma.
- **IT** — provincia: Campanilismo: el apego a la ciudad supera al de la región; la provincia lleva el nombre de su capital. Los datos de libaddressinput incluyen provincias ya suprimidas (Carbonia-Iglesias...): hay que revisarlos.
- **PT** — distrito / región autónoma: 
- **BR** — estado: Identidad estatal fuerte (paulistas, cariocas, gaúchos). El CEP da el estado (libaddressinput).
- **NL** — provincia: Más identidad en Frisia y Limburgo que en el resto.
- **BE** — provincia: La comunidad lingüística pesa más que la provincia: ranking por idioma.
- **PL** — voivodato: 
- **SE** — provincia (län): Las provincias históricas (landskap, 25) tienen más identidad cultural, pero no son administrativas.
- **NO** — condado (fylke): Varias reformas recientes: confirmar la lista vigente.
- **DK** — región: Las regiones apenas generan identidad; quizá competir por municipio (98).
- **FI** — región (maakunta): 
- **JP** — prefectura: Identidad prefectural muy fuerte (Kōshien). Una escalera de letras no encaja en la escritura japonesa: haría falta otra mecánica.
- **KR** — provincia/ciudad metropolitana: El hangul se compone por sílabas: la mecánica habría que adaptarla.
- **TR** — provincia (il): Las provincias se conocen por su número (matrícula), que es también el prefijo del código postal.
- **ID** — provincia: 
- **EG** — gobernación: Alfabeto árabe: la mecánica funciona, pero hace falta diccionario y escritura de derecha a izquierda.
- **SA** — región: 
- **MA** — región: Territorio en disputa (Sáhara Occidental): fijar con asesoría legal qué lista se muestra.

### Fase 0: No prioritarios

- **CN** — provincia: No prioritario: los servicios de Google (anuncios) no funcionan en China y la escritura no es alfabética.
- **RU** — sujeto federal: No prioritario: Google dejó de servir anuncios en Rusia en 2022, hay sanciones y territorios en disputa.

## Avisos al abrir países

- **CL**: la fuente tiene 15 regiones; desde 2018 son 16 (Ñuble). Añadirla en `ajustes/CL.json` antes de abrir.
- **IT**: la fuente incluye provincias ya suprimidas o reorganizadas; filtrar con `solo` y confirmar con ISTAT.
- **BR**: un código de ejemplo de la propia fuente (76999-999) cae en RO, no en GO: la validación lo marca; revisar el prefijo.
- **GB**: compite el condado, pero agrupar por nación (Inglaterra, Escocia, Gales, Irlanda del Norte) es imprescindible.
- **MA, RU**: territorios en disputa; se usa solo lo reconocido internacionalmente (ISO 3166-2).
- **JP, KR, CN**: su escritura no encaja con la mecánica de cambiar una letra; habría que adaptar el juego (p. ej. por sílabas), por eso no son prioritarios aunque la identidad sea alta.
