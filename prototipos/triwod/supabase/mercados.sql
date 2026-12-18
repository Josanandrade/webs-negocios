-- Generado por mercados/mercados.py a partir de mercados/paises/*.json. No editar a mano.
begin;
insert into public.paises (codigo, estado, idiomas, zona_horaria, hora_reinicio, cp_regex, cp_modo, cp_ejemplo, unidad, grupo, fuentes) values ('ES', 'activo', '{es}', 'Europe/Madrid', '00:00', '(?!\d{2}000$)(?:\d{5})', 'prefijo', '28039', '{"es": ["provincia", "provincias"], "en": ["province", "provinces"]}', '{"es": ["comunidad autónoma", "comunidades autónomas", "Mi comunidad"], "en": ["region", "regions", "My region"]}', '[{"dato": "Formato del código postal, divisiones (ISO 3166-2) y prefijos postales", "fuente": "Google libaddressinput (Apache 2.0)", "url": "https://raw.githubusercontent.com/google/libaddressinput/master/testdata/countryinfo.txt", "sha256": "51a5da9ac621f3457b96b99de798a47a02004f57e4289c1dd587a95730dad720", "fecha": "2026-12-17"}, {"dato": "Divisiones cuando la fuente anterior no las tiene", "fuente": "ISO 3166-2 vía pycountry (Debian iso-codes, LGPL-2.1)", "url": "https://salsa.debian.org/iso-codes-team/iso-codes"}, {"dato": "Zona horaria", "fuente": "IANA tz database (zone.tab)", "url": "https://www.iana.org/time-zones"}, {"dato": "Comunidades autónomas (códigos ISO 3166-2:ES)", "fuente": "ISO 3166-2:ES; INE, relación de provincias y comunidades autónomas", "url": "https://www.ine.es/daco/daco42/codmun/cod_ccaa_provincia.htm"}]')
  on conflict (codigo) do update set idiomas = excluded.idiomas, zona_horaria = excluded.zona_horaria, cp_regex = excluded.cp_regex, cp_modo = excluded.cp_modo, cp_ejemplo = excluded.cp_ejemplo, unidad = excluded.unidad, grupo = excluded.grupo, fuentes = excluded.fuentes;
insert into public.territorio_grupos (pais, codigo, nombre) values
('ES', 'AN', '{"*": "Andalucía"}'),
('ES', 'AR', '{"*": "Aragón"}'),
('ES', 'AS', '{"*": "Asturias"}'),
('ES', 'CN', '{"*": "Canarias"}'),
('ES', 'CB', '{"*": "Cantabria"}'),
('ES', 'CL', '{"*": "Castilla y León"}'),
('ES', 'CM', '{"*": "Castilla-La Mancha"}'),
('ES', 'CT', '{"*": "Cataluña"}'),
('ES', 'CE', '{"*": "Ceuta"}'),
('ES', 'EX', '{"*": "Extremadura"}'),
('ES', 'GA', '{"*": "Galicia"}'),
('ES', 'IB', '{"*": "Illes Balears"}'),
('ES', 'RI', '{"*": "La Rioja"}'),
('ES', 'MD', '{"*": "Comunidad de Madrid"}'),
('ES', 'ML', '{"*": "Melilla"}'),
('ES', 'MC', '{"*": "Región de Murcia"}'),
('ES', 'NC', '{"*": "Navarra"}'),
('ES', 'PV', '{"*": "País Vasco"}'),
('ES', 'VC', '{"*": "Comunitat Valenciana"}')
  on conflict (pais, codigo) do update set nombre = excluded.nombre;
insert into public.territorios (pais, codigo, nombre, grupo, cp_patron) values
('ES', 'C', 'A Coruña', 'GA', '15'),
('ES', 'AB', 'Albacete', 'CM', '02'),
('ES', 'A', 'Alicante', 'VC', '03'),
('ES', 'AL', 'Almería', 'AN', '04'),
('ES', 'O', 'Asturias', 'AS', '33'),
('ES', 'BA', 'Badajoz', 'EX', '06'),
('ES', 'B', 'Barcelona', 'CT', '08'),
('ES', 'BI', 'Bizkaia', 'PV', '48'),
('ES', 'BU', 'Burgos', 'CL', '09'),
('ES', 'S', 'Cantabria', 'CB', '39'),
('ES', 'CS', 'Castellón', 'VC', '12'),
('ES', 'CE', 'Ceuta', 'CE', '51'),
('ES', 'CR', 'Ciudad Real', 'CM', '13'),
('ES', 'CU', 'Cuenca', 'CM', '16'),
('ES', 'CC', 'Cáceres', 'EX', '10'),
('ES', 'CA', 'Cádiz', 'AN', '11'),
('ES', 'CO', 'Córdoba', 'AN', '14'),
('ES', 'SS', 'Gipuzkoa', 'PV', '20'),
('ES', 'GI', 'Girona', 'CT', '17'),
('ES', 'GR', 'Granada', 'AN', '18'),
('ES', 'GU', 'Guadalajara', 'CM', '19'),
('ES', 'H', 'Huelva', 'AN', '21'),
('ES', 'HU', 'Huesca', 'AR', '22'),
('ES', 'PM', 'Illes Balears', 'IB', '07'),
('ES', 'J', 'Jaén', 'AN', '23'),
('ES', 'LO', 'La Rioja', 'RI', '26'),
('ES', 'GC', 'Las Palmas', 'CN', '35'),
('ES', 'LE', 'León', 'CL', '24'),
('ES', 'L', 'Lleida', 'CT', '25'),
('ES', 'LU', 'Lugo', 'GA', '27'),
('ES', 'M', 'Madrid', 'MD', '28'),
('ES', 'ML', 'Melilla', 'ML', '52'),
('ES', 'MU', 'Murcia', 'MC', '30'),
('ES', 'MA', 'Málaga', 'AN', '29'),
('ES', 'NA', 'Navarra', 'NC', '31'),
('ES', 'OR', 'Ourense', 'GA', '32'),
('ES', 'P', 'Palencia', 'CL', '34'),
('ES', 'PO', 'Pontevedra', 'GA', '36'),
('ES', 'SA', 'Salamanca', 'CL', '37'),
('ES', 'TF', 'Santa Cruz de Tenerife', 'CN', '38'),
('ES', 'SG', 'Segovia', 'CL', '40'),
('ES', 'SE', 'Sevilla', 'AN', '41'),
('ES', 'SO', 'Soria', 'CL', '42'),
('ES', 'T', 'Tarragona', 'CT', '43'),
('ES', 'TE', 'Teruel', 'AR', '44'),
('ES', 'TO', 'Toledo', 'CM', '45'),
('ES', 'V', 'Valencia', 'VC', '46'),
('ES', 'VA', 'Valladolid', 'CL', '47'),
('ES', 'ZA', 'Zamora', 'CL', '49'),
('ES', 'Z', 'Zaragoza', 'AR', '50'),
('ES', 'VI', 'Álava', 'PV', '01'),
('ES', 'AV', 'Ávila', 'CL', '05')
  on conflict (pais, codigo) do update set nombre = excluded.nombre, grupo = excluded.grupo, cp_patron = excluded.cp_patron;
delete from public.territorios where pais = 'ES' and codigo not in ('C', 'AB', 'A', 'AL', 'O', 'BA', 'B', 'BI', 'BU', 'S', 'CS', 'CE', 'CR', 'CU', 'CC', 'CA', 'CO', 'SS', 'GI', 'GR', 'GU', 'H', 'HU', 'PM', 'J', 'LO', 'GC', 'LE', 'L', 'LU', 'M', 'ML', 'MU', 'MA', 'NA', 'OR', 'P', 'PO', 'SA', 'TF', 'SG', 'SE', 'SO', 'T', 'TE', 'TO', 'V', 'VA', 'ZA', 'Z', 'VI', 'AV');
delete from public.territorio_grupos where pais = 'ES' and codigo not in ('AN', 'AR', 'AS', 'CN', 'CB', 'CL', 'CM', 'CT', 'CE', 'EX', 'GA', 'IB', 'RI', 'MD', 'ML', 'MC', 'NC', 'PV', 'VC');
insert into public.paises (codigo, estado, idiomas, zona_horaria, hora_reinicio, cp_regex, cp_modo, cp_ejemplo, unidad, grupo, fuentes) values ('US', 'activo', '{en}', 'America/New_York', '00:00', '\d{5}([ \-]\d{4})?', 'prefijo', '95014', '{"es": ["estado", "estados"], "en": ["state", "states"]}', '{"es": ["región", "regiones", "Mi región"], "en": ["region", "regions", "My region"]}', '[{"dato": "Formato del código postal, divisiones (ISO 3166-2) y prefijos postales", "fuente": "Google libaddressinput (Apache 2.0)", "url": "https://raw.githubusercontent.com/google/libaddressinput/master/testdata/countryinfo.txt", "sha256": "51a5da9ac621f3457b96b99de798a47a02004f57e4289c1dd587a95730dad720", "fecha": "2026-12-17"}, {"dato": "Divisiones cuando la fuente anterior no las tiene", "fuente": "ISO 3166-2 vía pycountry (Debian iso-codes, LGPL-2.1)", "url": "https://salsa.debian.org/iso-codes-team/iso-codes"}, {"dato": "Zona horaria", "fuente": "IANA tz database (zone.tab)", "url": "https://www.iana.org/time-zones"}, {"dato": "Regiones censales", "fuente": "U.S. Census Bureau, Census Regions and Divisions of the United States", "url": "https://www2.census.gov/geo/pdfs/maps-data/maps/reference/us_regdiv.pdf"}]')
  on conflict (codigo) do update set idiomas = excluded.idiomas, zona_horaria = excluded.zona_horaria, cp_regex = excluded.cp_regex, cp_modo = excluded.cp_modo, cp_ejemplo = excluded.cp_ejemplo, unidad = excluded.unidad, grupo = excluded.grupo, fuentes = excluded.fuentes;
insert into public.territorio_grupos (pais, codigo, nombre) values
('US', 'NE', '{"en": "Northeast", "es": "Noreste"}'),
('US', 'MW', '{"en": "Midwest", "es": "Medio Oeste"}'),
('US', 'S', '{"en": "South", "es": "Sur"}'),
('US', 'W', '{"en": "West", "es": "Oeste"}')
  on conflict (pais, codigo) do update set nombre = excluded.nombre;
insert into public.territorios (pais, codigo, nombre, grupo, cp_patron) values
('US', 'AL', 'Alabama', 'S', '3[56]'),
('US', 'AK', 'Alaska', 'W', '99[5-9]'),
('US', 'AZ', 'Arizona', 'W', '8[56]'),
('US', 'AR', 'Arkansas', 'S', '71[6-9]|72'),
('US', 'CA', 'California', 'W', '9[0-5]|96[01]'),
('US', 'CO', 'Colorado', 'W', '8[01]'),
('US', 'CT', 'Connecticut', 'NE', '06'),
('US', 'DE', 'Delaware', 'S', '19[7-9]'),
('US', 'DC', 'District of Columbia', 'S', '20[02-5]|569'),
('US', 'FL', 'Florida', 'S', '3[23]|34[1-9]'),
('US', 'GA', 'Georgia', 'S', '3[01]|398|39901'),
('US', 'HI', 'Hawaii', 'W', '967[0-8]|9679[0-8]|968'),
('US', 'ID', 'Idaho', 'W', '83[2-9]'),
('US', 'IL', 'Illinois', 'MW', '6[0-2]'),
('US', 'IN', 'Indiana', 'MW', '4[67]'),
('US', 'IA', 'Iowa', 'MW', '5[0-2]'),
('US', 'KS', 'Kansas', 'MW', '6[67]'),
('US', 'KY', 'Kentucky', 'S', '4[01]|42[0-7]'),
('US', 'LA', 'Louisiana', 'S', '70|71[0-5]'),
('US', 'ME', 'Maine', 'NE', '039|04'),
('US', 'MD', 'Maryland', 'S', '20[6-9]|21'),
('US', 'MA', 'Massachusetts', 'NE', '01|02[0-7]|05501|05544'),
('US', 'MI', 'Michigan', 'MW', '4[89]'),
('US', 'MN', 'Minnesota', 'MW', '55|56[0-7]'),
('US', 'MS', 'Mississippi', 'S', '38[6-9]|39[0-7]'),
('US', 'MO', 'Missouri', 'MW', '6[3-5]'),
('US', 'MT', 'Montana', 'W', '59'),
('US', 'NE', 'Nebraska', 'MW', '6[89]'),
('US', 'NV', 'Nevada', 'W', '889|89'),
('US', 'NH', 'New Hampshire', 'NE', '03[0-8]'),
('US', 'NJ', 'New Jersey', 'NE', '0[78]'),
('US', 'NM', 'New Mexico', 'W', '87|88[0-4]'),
('US', 'NY', 'New York', 'NE', '1[0-4]|06390|00501|00544'),
('US', 'NC', 'North Carolina', 'S', '2[78]'),
('US', 'ND', 'North Dakota', 'MW', '58'),
('US', 'OH', 'Ohio', 'MW', '4[3-5]'),
('US', 'OK', 'Oklahoma', 'S', '7[34]'),
('US', 'OR', 'Oregon', 'W', '97'),
('US', 'PA', 'Pennsylvania', 'NE', '1[5-8]|19[0-6]'),
('US', 'RI', 'Rhode Island', 'NE', '02[89]'),
('US', 'SC', 'South Carolina', 'S', '29'),
('US', 'SD', 'South Dakota', 'MW', '57'),
('US', 'TN', 'Tennessee', 'S', '37|38[0-5]'),
('US', 'TX', 'Texas', 'S', '7[5-9]|885|73301|73344'),
('US', 'UT', 'Utah', 'W', '84'),
('US', 'VT', 'Vermont', 'NE', '05'),
('US', 'VA', 'Virginia', 'S', '201|2[23]|24[0-6]'),
('US', 'WA', 'Washington', 'W', '98|99[0-4]'),
('US', 'WV', 'West Virginia', 'S', '24[7-9]|2[56]'),
('US', 'WI', 'Wisconsin', 'MW', '5[34]'),
('US', 'WY', 'Wyoming', 'W', '82|83[01]|83414')
  on conflict (pais, codigo) do update set nombre = excluded.nombre, grupo = excluded.grupo, cp_patron = excluded.cp_patron;
delete from public.territorios where pais = 'US' and codigo not in ('AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY');
delete from public.territorio_grupos where pais = 'US' and codigo not in ('NE', 'MW', 'S', 'W');
insert into public.paises (codigo, estado, idiomas, zona_horaria, hora_reinicio, cp_regex, cp_modo, cp_ejemplo, unidad, grupo, fuentes) values ('FR', 'activo', '{fr}', 'Europe/Paris', '00:00', '\d{2}[ ]?\d{3}', 'prefijo', '33380', '{"fr": ["région", "régions"], "es": ["región", "regiones"], "en": ["region", "regions"]}', null, '[{"dato": "Formato del código postal, divisiones (ISO 3166-2) y prefijos postales", "fuente": "Google libaddressinput (Apache 2.0)", "url": "https://raw.githubusercontent.com/google/libaddressinput/master/testdata/countryinfo.txt", "sha256": "51a5da9ac621f3457b96b99de798a47a02004f57e4289c1dd587a95730dad720", "fecha": "2026-12-17"}, {"dato": "Divisiones cuando la fuente anterior no las tiene", "fuente": "ISO 3166-2 vía pycountry (Debian iso-codes, LGPL-2.1)", "url": "https://salsa.debian.org/iso-codes-team/iso-codes"}, {"dato": "Zona horaria", "fuente": "IANA tz database (zone.tab)", "url": "https://www.iana.org/time-zones"}, {"dato": "Regiones y sus departamentos", "fuente": "INSEE, Code officiel géographique 2024", "url": "https://www.insee.fr/fr/information/2560452"}]')
  on conflict (codigo) do update set idiomas = excluded.idiomas, zona_horaria = excluded.zona_horaria, cp_regex = excluded.cp_regex, cp_modo = excluded.cp_modo, cp_ejemplo = excluded.cp_ejemplo, unidad = excluded.unidad, grupo = excluded.grupo, fuentes = excluded.fuentes;
insert into public.territorios (pais, codigo, nombre, grupo, cp_patron) values
('FR', 'ARA', 'Auvergne-Rhône-Alpes', null, '01|03|07|15|26|38|42|43|63|69|73|74'),
('FR', 'BFC', 'Bourgogne-Franche-Comté', null, '21|25|39|58|70|71|89|90'),
('FR', 'BRE', 'Bretagne', null, '22|29|35|56'),
('FR', 'CVL', 'Centre-Val de Loire', null, '18|28|36|37|41|45'),
('FR', 'COR', 'Corse', null, '20'),
('FR', 'GES', 'Grand Est', null, '08|10|51|52|54|55|57|67|68|88'),
('FR', '971', 'Guadeloupe', null, '971|977|978'),
('FR', '973', 'Guyane', null, '973'),
('FR', 'HDF', 'Hauts-de-France', null, '02|59|60|62|80'),
('FR', '974', 'La Réunion', null, '974'),
('FR', '972', 'Martinique', null, '972'),
('FR', '976', 'Mayotte', null, '976'),
('FR', 'NOR', 'Normandie', null, '14|27|50|61|76'),
('FR', 'NAQ', 'Nouvelle-Aquitaine', null, '16|17|19|23|24|33|40|47|64|79|86|87'),
('FR', 'OCC', 'Occitanie', null, '09|11|12|30|31|32|34|46|48|65|66|81|82'),
('FR', 'PDL', 'Pays de la Loire', null, '44|49|53|72|85'),
('FR', 'PAC', 'Provence-Alpes-Côte d’Azur', null, '04|05|06|13|83|84'),
('FR', 'IDF', 'Île-de-France', null, '75|77|78|91|92|93|94|95')
  on conflict (pais, codigo) do update set nombre = excluded.nombre, grupo = excluded.grupo, cp_patron = excluded.cp_patron;
delete from public.territorios where pais = 'FR' and codigo not in ('ARA', 'BFC', 'BRE', 'CVL', 'COR', 'GES', '971', '973', 'HDF', '974', '972', '976', 'NOR', 'NAQ', 'OCC', 'PDL', 'PAC', 'IDF');
delete from public.territorio_grupos where pais = 'FR';
insert into public.paises (codigo, estado, idiomas, zona_horaria, hora_reinicio, cp_regex, cp_modo, cp_ejemplo, unidad, grupo, fuentes) values ('IT', 'activo', '{it}', 'Europe/Rome', '00:00', '\d{5}', 'prefijo', '00144', '{"it": ["regione", "regioni"], "es": ["región", "regiones"], "en": ["region", "regions"]}', '{"it": ["macroregione", "macroregioni", "La mia macroregione"], "es": ["macrorregión", "macrorregiones", "Mi macrorregión"], "en": ["macro-region", "macro-regions", "My macro-region"]}', '[{"dato": "Formato del código postal, divisiones (ISO 3166-2) y prefijos postales", "fuente": "Google libaddressinput (Apache 2.0)", "url": "https://raw.githubusercontent.com/google/libaddressinput/master/testdata/countryinfo.txt", "sha256": "51a5da9ac621f3457b96b99de798a47a02004f57e4289c1dd587a95730dad720", "fecha": "2026-12-17"}, {"dato": "Divisiones cuando la fuente anterior no las tiene", "fuente": "ISO 3166-2 vía pycountry (Debian iso-codes, LGPL-2.1)", "url": "https://salsa.debian.org/iso-codes-team/iso-codes"}, {"dato": "Zona horaria", "fuente": "IANA tz database (zone.tab)", "url": "https://www.iana.org/time-zones"}, {"dato": "Macrorregiones (NUTS 1)", "fuente": "ISTAT, ripartizioni geografiche", "url": "https://www.istat.it/classificazione/codici-dei-comuni-delle-province-e-delle-regioni/"}]')
  on conflict (codigo) do update set idiomas = excluded.idiomas, zona_horaria = excluded.zona_horaria, cp_regex = excluded.cp_regex, cp_modo = excluded.cp_modo, cp_ejemplo = excluded.cp_ejemplo, unidad = excluded.unidad, grupo = excluded.grupo, fuentes = excluded.fuentes;
insert into public.territorio_grupos (pais, codigo, nombre) values
('IT', 'NO', '{"it": "Nord-Ovest", "es": "Noroeste", "en": "North-West"}'),
('IT', 'NE', '{"it": "Nord-Est", "es": "Noreste", "en": "North-East"}'),
('IT', 'C', '{"it": "Centro", "es": "Centro", "en": "Centre"}'),
('IT', 'S', '{"it": "Sud", "es": "Sur", "en": "South"}'),
('IT', 'I', '{"it": "Isole", "es": "Islas", "en": "Islands"}')
  on conflict (pais, codigo) do update set nombre = excluded.nombre;
insert into public.territorios (pais, codigo, nombre, grupo, cp_patron) values
('IT', '65', 'Abruzzo', 'S', '64|65|66|67'),
('IT', '77', 'Basilicata', 'S', '75|85'),
('IT', '78', 'Calabria', 'S', '87|88[01]|88[89]|89[01]|89[89]'),
('IT', '72', 'Campania', 'S', '80|81|82|83|84'),
('IT', '45', 'Emilia-Romagna', 'NE', '29|40|41|42|43|44|47[015]|47[89]|48'),
('IT', '36', 'Friuli-Venezia Giulia', 'NE', '330[1-5]|33100|330[7-9]|33170|3401|341[0-689]|34062|34[01]7'),
('IT', '62', 'Lazio', 'C', '00|01|02|03|04'),
('IT', '42', 'Liguria', 'NO', '16|17|12071|18|19'),
('IT', '25', 'Lombardia', 'NO', '20|208|20900|21|22|23[01]|23[89]|24|25|26[01]|26[89]|27|46'),
('IT', '57', 'Marche', 'C', '60|61|62|63|638|63900'),
('IT', '67', 'Molise', 'S', '860[1-4]|86100|860[7-9]|86170'),
('IT', '21', 'Piemonte', 'NO', '10|12|18025|13[01]|13[89]|14|15|28[01]|28[89]'),
('IT', '75', 'Puglia', 'S', '70|71|72|73|74|76[01]'),
('IT', '88', 'Sardegna', 'I', '070[14]|0703[0-79]|07100|070[235]|0802|08020|0702|0703[08]|08037|0804[024-9]|080[1-3]|08100|0901|0901[013-7]|0902[012579]|0903[015-9]|09040|090[1-5][0-9]|0906[0-6]|080[1-4]|090[7-9]|09170|0801[039]|0803[04]|0912[1-9]|0913[0-4]|0901[0289]|0902[03468]|0903[0234]|0904|0803[035]|08043'),
('IT', '82', 'Sicilia', 'I', '90|91|92|93|94|95|96|97|98'),
('IT', '52', 'Toscana', 'C', '50|51|52|53|54|55|56|57|58|59'),
('IT', '32', 'Trentino-Alto Adige', 'NE', '38|39'),
('IT', '55', 'Umbria', 'C', '05|06'),
('IT', '23', 'Valle d''Aosta', 'NO', '11'),
('IT', '34', 'Veneto', 'NE', '30|31|32|35|36|37|45')
  on conflict (pais, codigo) do update set nombre = excluded.nombre, grupo = excluded.grupo, cp_patron = excluded.cp_patron;
delete from public.territorios where pais = 'IT' and codigo not in ('65', '77', '78', '72', '45', '36', '62', '42', '25', '57', '67', '21', '75', '88', '82', '52', '32', '55', '23', '34');
delete from public.territorio_grupos where pais = 'IT' and codigo not in ('NO', 'NE', 'C', 'S', 'I');
insert into public.paises (codigo, estado, idiomas, zona_horaria, hora_reinicio, cp_regex, cp_modo, cp_ejemplo, unidad, grupo, fuentes) values ('PT', 'activo', '{pt}', 'Europe/Lisbon', '00:00', '\d{4}-\d{3}', 'eleccion', '2725-079', '{"pt": ["distrito", "distritos"], "es": ["distrito", "distritos"], "en": ["district", "districts"]}', null, '[{"dato": "Formato del código postal, divisiones (ISO 3166-2) y prefijos postales", "fuente": "Google libaddressinput (Apache 2.0)", "url": "https://raw.githubusercontent.com/google/libaddressinput/master/testdata/countryinfo.txt", "sha256": "51a5da9ac621f3457b96b99de798a47a02004f57e4289c1dd587a95730dad720", "fecha": "2026-12-17"}, {"dato": "Divisiones cuando la fuente anterior no las tiene", "fuente": "ISO 3166-2 vía pycountry (Debian iso-codes, LGPL-2.1)", "url": "https://salsa.debian.org/iso-codes-team/iso-codes"}, {"dato": "Zona horaria", "fuente": "IANA tz database (zone.tab)", "url": "https://www.iana.org/time-zones"}]')
  on conflict (codigo) do update set idiomas = excluded.idiomas, zona_horaria = excluded.zona_horaria, cp_regex = excluded.cp_regex, cp_modo = excluded.cp_modo, cp_ejemplo = excluded.cp_ejemplo, unidad = excluded.unidad, grupo = excluded.grupo, fuentes = excluded.fuentes;
insert into public.territorios (pais, codigo, nombre, grupo, cp_patron) values
('PT', '01', 'Aveiro', null, null),
('PT', '02', 'Beja', null, null),
('PT', '03', 'Braga', null, null),
('PT', '04', 'Bragança', null, null),
('PT', '05', 'Castelo Branco', null, null),
('PT', '06', 'Coimbra', null, null),
('PT', '08', 'Faro', null, null),
('PT', '09', 'Guarda', null, null),
('PT', '10', 'Leiria', null, null),
('PT', '11', 'Lisboa', null, null),
('PT', '12', 'Portalegre', null, null),
('PT', '13', 'Porto', null, null),
('PT', '30', 'Região Autónoma da Madeira', null, null),
('PT', '20', 'Região Autónoma dos Açores', null, null),
('PT', '14', 'Santarém', null, null),
('PT', '15', 'Setúbal', null, null),
('PT', '16', 'Viana do Castelo', null, null),
('PT', '17', 'Vila Real', null, null),
('PT', '18', 'Viseu', null, null),
('PT', '07', 'Évora', null, null)
  on conflict (pais, codigo) do update set nombre = excluded.nombre, grupo = excluded.grupo, cp_patron = excluded.cp_patron;
delete from public.territorios where pais = 'PT' and codigo not in ('01', '02', '03', '04', '05', '06', '08', '09', '10', '11', '12', '13', '30', '20', '14', '15', '16', '17', '18', '07');
delete from public.territorio_grupos where pais = 'PT';
insert into public.paises (codigo, estado, idiomas, zona_horaria, hora_reinicio, cp_regex, cp_modo, cp_ejemplo, unidad, grupo, fuentes) values ('GB', 'activo', '{en}', 'Europe/London', '00:00', 'GIR[ ]?0AA|((AB|AL|B|BA|BB|BD|BH|BL|BN|BR|BS|BT|BX|CA|CB|CF|CH|CM|CO|CR|CT|CV|CW|DA|DD|DE|DG|DH|DL|DN|DT|DY|E|EC|EH|EN|EX|FK|FY|G|GL|GY|GU|HA|HD|HG|HP|HR|HS|HU|HX|IG|IM|IP|IV|JE|KA|KT|KW|KY|L|LA|LD|LE|LL|LN|LS|LU|M|ME|MK|ML|N|NE|NG|NN|NP|NR|NW|OL|OX|PA|PE|PH|PL|PO|PR|RG|RH|RM|S|SA|SE|SG|SK|SL|SM|SN|SO|SP|SR|SS|ST|SW|SY|TA|TD|TF|TN|TQ|TR|TS|TW|UB|W|WA|WC|WD|WF|WN|WR|WS|WV|YO|ZE)(\d[\dA-Z]?[ ]?\d[ABD-HJLN-UW-Z]{2}))|BFPO[ ]?\d{1,4}', 'eleccion', 'EC1Y 8SY', '{"en": ["region", "regions"], "es": ["región", "regiones"]}', '{"en": ["nation", "nations", "My nation"], "es": ["nación", "naciones", "Mi nación"]}', '[{"dato": "Formato del código postal, divisiones (ISO 3166-2) y prefijos postales", "fuente": "Google libaddressinput (Apache 2.0)", "url": "https://raw.githubusercontent.com/google/libaddressinput/master/testdata/countryinfo.txt", "sha256": "51a5da9ac621f3457b96b99de798a47a02004f57e4289c1dd587a95730dad720", "fecha": "2026-12-17"}, {"dato": "Divisiones cuando la fuente anterior no las tiene", "fuente": "ISO 3166-2 vía pycountry (Debian iso-codes, LGPL-2.1)", "url": "https://salsa.debian.org/iso-codes-team/iso-codes"}, {"dato": "Zona horaria", "fuente": "IANA tz database (zone.tab)", "url": "https://www.iana.org/time-zones"}, {"dato": "Regiones ITL 1", "fuente": "Office for National Statistics, International Territorial Levels (ITL)", "url": "https://www.ons.gov.uk/methodology/geography/ukgeographies/eurostat"}]')
  on conflict (codigo) do update set idiomas = excluded.idiomas, zona_horaria = excluded.zona_horaria, cp_regex = excluded.cp_regex, cp_modo = excluded.cp_modo, cp_ejemplo = excluded.cp_ejemplo, unidad = excluded.unidad, grupo = excluded.grupo, fuentes = excluded.fuentes;
insert into public.territorio_grupos (pais, codigo, nombre) values
('GB', 'ENG', '{"en": "England", "es": "Inglaterra"}'),
('GB', 'SCT', '{"en": "Scotland", "es": "Escocia"}'),
('GB', 'WLS', '{"en": "Wales", "es": "Gales"}'),
('GB', 'NIR', '{"en": "Northern Ireland", "es": "Irlanda del Norte"}')
  on conflict (pais, codigo) do update set nombre = excluded.nombre;
insert into public.territorios (pais, codigo, nombre, grupo, cp_patron) values
('GB', 'EM', 'East Midlands', 'ENG', null),
('GB', 'EE', 'East of England', 'ENG', null),
('GB', 'LDN', 'London', 'ENG', null),
('GB', 'NE', 'North East', 'ENG', null),
('GB', 'NW', 'North West', 'ENG', null),
('GB', 'NIR', 'Northern Ireland', 'NIR', null),
('GB', 'SCT', 'Scotland', 'SCT', null),
('GB', 'SE', 'South East', 'ENG', null),
('GB', 'SW', 'South West', 'ENG', null),
('GB', 'WLS', 'Wales', 'WLS', null),
('GB', 'WM', 'West Midlands', 'ENG', null),
('GB', 'YH', 'Yorkshire and the Humber', 'ENG', null)
  on conflict (pais, codigo) do update set nombre = excluded.nombre, grupo = excluded.grupo, cp_patron = excluded.cp_patron;
delete from public.territorios where pais = 'GB' and codigo not in ('EM', 'EE', 'LDN', 'NE', 'NW', 'NIR', 'SCT', 'SE', 'SW', 'WLS', 'WM', 'YH');
delete from public.territorio_grupos where pais = 'GB' and codigo not in ('ENG', 'SCT', 'WLS', 'NIR');
commit;
