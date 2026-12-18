-- La escalera del día · plataforma internacional (multipaís, multiidioma).
--
-- Conceptos:
--   idioma  = alfabeto, teclado y textos (es, en).
--   edición = diccionario + calendario de retos de un idioma EN UN PAÍS (es-ES, es-MX, en-US...). Cada país juega
--             solo en su primer idioma oficial y tiene sus propias palabras aunque comparta idioma con otro (el español
--             de México acepta "chido" y no "haced") y su propia semilla, así que los retos de cada país son distintos.
--   país    = mercado: se activa o desactiva desde el panel (oculto / beta / activo), tiene su zona horaria y su hora de
--             reinicio, su sistema de código postal, sus divisiones territoriales y su configuración (que pisa a la global).
--   territorio = la división que compite (provincia, estado, condado...), opcionalmente agrupada (CCAA, región censal...).
-- Clasificaciones: individual, territorial y nacional, siempre dentro de una edición (país + idioma). Como cada país
-- juega retos distintos, no se comparan tiempos entre países: las futuras competiciones internacionales jugarán una
-- edición común (es-INT...) con palabras válidas en todas las ediciones participantes (tabla competiciones).
--
-- Esta migración convierte el esquema inicial (solo España) sin perder lo cargado (palabras, retos y banco de
-- entrenamiento del español). Las tablas de jugadores se rehacen: solo se puede aplicar antes del lanzamiento.

do $$ begin
  if exists (select 1 from public.perfiles) or exists (select 1 from public.partidas) or exists (select 1 from public.eventos) then
    raise exception 'Hay datos de jugadores: esta migración es para antes del lanzamiento';
  end if;
end $$;

drop function if exists public.victorias(date, date, int, text), public.clasificacion_jugadores(date, char, int),
  public.clasificacion_en_vivo(text), public.clasificacion_provincias(date, int, text), public.tiempos_dia(date),
  public.retencion(date, date, text), public.metricas(date, date, text), public.registrar_evento(text, jsonb),
  public.guardar_perfil(text, text), public.terminar_entreno(bigint, text[], smallint), public.empezar_entreno(),
  public.estado_entreno(), public.entreno_actualizar(uuid, jsonb), public.terminar(smallint, text[]),
  public.pedir_pista(smallint), public.empezar(smallint), public.dia_de_hoy(), public.validar_escalera(text, text, text[]),
  public.hoy_madrid(), public.config_para();
drop table if exists public.clasificacion_cache, public.entrenos, public.entreno_estado, public.partidas,
  public.perfiles, public.dias, public.provincias, public.eventos, public.ingresos;

-- =====================================================================
-- Idiomas, diccionarios y retos
-- =====================================================================

create table public.idiomas (
  codigo     text primary key check (codigo ~ '^[a-z]{2,3}$'),
  nombre     text not null,               -- en el propio idioma: Español, English
  alfabeto   text not null,               -- letras que se pueden escribir
  activo     boolean not null default true,
  licencias  jsonb not null default '[]'  -- fuentes del diccionario y sus licencias
);
insert into public.idiomas (codigo, nombre, alfabeto) values ('es', 'Español', 'abcdefghijklmnñopqrstuvwxyz');
alter table public.idiomas enable row level security;
create policy idiomas_publicos on public.idiomas for select to anon, authenticated using (true);
create policy idiomas_admin    on public.idiomas for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- Ediciones: diccionario y retos de un idioma en un país. pais null = edición común de una competición internacional.
create table public.ediciones (
  codigo       text primary key check (codigo ~ '^[a-z]{2,3}-([A-Z]{2}|INT)$'),
  idioma       text not null references public.idiomas,
  pais         char(2),
  diccionario  text,                          -- variante del diccionario usada (es_ES, es_MX, en_US...)
  activo       boolean not null default true,
  licencias    jsonb not null default '[]',
  check (codigo = idioma || '-' || coalesce(pais, 'INT'))
);
insert into public.ediciones (codigo, idioma, pais, diccionario) values ('es-ES', 'es', 'ES', 'es_ES');
alter table public.ediciones enable row level security;
create policy ediciones_publicas on public.ediciones for select to anon, authenticated using (true);
create policy ediciones_admin    on public.ediciones for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- Lo ya cargado (solo España) pasa a la edición es-ES.
alter table public.palabras add column edicion text not null default 'es-ES' references public.ediciones;
alter table public.palabras drop constraint palabras_pkey, add primary key (edicion, palabra);
alter table public.palabras alter column edicion drop default;

alter table public.retos add column edicion text not null default 'es-ES' references public.ediciones;
alter table public.retos drop constraint retos_pkey, add primary key (edicion, fecha, tipo);
alter table public.retos alter column edicion drop default;
alter table public.retos drop constraint retos_tipo_check, add constraint retos_tipo_check check (tipo ~ '^[0-9]{1,2}-[0-9]{1,2}$');

alter table public.entreno_retos add column edicion text not null default 'es-ES' references public.ediciones;
alter table public.entreno_retos alter column edicion drop default;
create index entreno_retos_edicion on public.entreno_retos (edicion, tipo);

-- =====================================================================
-- Países (mercados) y territorios
-- =====================================================================

create table public.paises (
  codigo         char(2) primary key check (codigo ~ '^[A-Z]{2}$'),       -- ISO 3166-1
  estado         text not null default 'oculto' check (estado in ('oculto', 'beta', 'activo')),
  idiomas        text[] not null check (cardinality(idiomas) = 1),        -- regla de producto: solo su primer idioma oficial
  zona_horaria   text not null,                                           -- IANA, p. ej. Europe/Madrid
  hora_reinicio  time not null default '00:00',                           -- hora local a la que cambia el reto
  cp_regex       text,                                                    -- formato del código postal (null: sin CP)
  cp_modo        text not null default 'eleccion' check (cp_modo in ('prefijo', 'eleccion')),
  cp_ejemplo     text,
  unidad         jsonb not null,   -- nombre de la división que compite: {"es": ["provincia", "provincias"], "en": [...]}
  grupo          jsonb,            -- nombre de la agrupación (filtro): {"es": ["comunidad autónoma", ...]}
  config         jsonb not null default '{}',  -- pisa a la configuración global en este país
  fuentes        jsonb not null default '[]',
  actualizado    timestamptz not null default now()
);

create table public.territorio_grupos (
  pais    char(2) not null references public.paises on delete cascade,
  codigo  text not null,
  nombre  jsonb not null,       -- {"*": "Andalucía"} o {"es": "Noreste", "en": "Northeast"}
  primary key (pais, codigo)
);

create table public.territorios (
  pais       char(2) not null references public.paises on delete cascade,
  codigo     text not null,     -- ISO 3166-2 sin el prefijo del país (M, CA...)
  nombre     text not null,
  grupo      text,
  cp_patron  text,              -- regex del inicio de los códigos postales del territorio
  primary key (pais, codigo),
  foreign key (pais, grupo) references public.territorio_grupos (pais, codigo)
);

-- Competiciones entre países que comparten idioma (preparado para el futuro; no hay ninguna activa). Se juegan con
-- una edición común (pais null), para que todos los países tengan las mismas palabras y retos.
create table public.competiciones (
  id       text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  nombre   jsonb not null,
  edicion  text not null references public.ediciones,
  paises   char(2)[] not null,
  desde    date not null,
  hasta    date not null check (hasta >= desde),
  activa   boolean not null default false
);

-- Comprueba que la zona horaria existe y, si el país es visible, que tiene una edición activa por cada idioma.
create or replace function public.paises_validar() returns trigger
language plpgsql set search_path = '' as $$
begin
  perform now() at time zone new.zona_horaria;
  if exists (select 1 from unnest(new.idiomas) i where i not in (select codigo from public.idiomas)) then
    raise exception 'Idioma no dado de alta: %', new.idiomas;
  end if;
  if new.estado <> 'oculto' and exists (select 1 from unnest(new.idiomas) i
       where not exists (select 1 from public.ediciones e where e.codigo = i || '-' || new.codigo and e.activo)) then
    raise exception 'Falta la edición (diccionario y retos) de algún idioma de %: %', new.codigo, new.idiomas;
  end if;
  if new.cp_modo = 'prefijo' and new.cp_regex is null then raise exception 'El modo prefijo necesita cp_regex'; end if;
  new.actualizado := now();
  return new;
end $$;
create trigger paises_validar before insert or update on public.paises for each row execute function public.paises_validar();

alter table public.paises            enable row level security;
alter table public.territorio_grupos enable row level security;
alter table public.territorios       enable row level security;
alter table public.competiciones     enable row level security;
create policy paises_visibles  on public.paises for select to anon, authenticated using (estado <> 'oculto' or public.es_admin());
create policy paises_admin     on public.paises for all to authenticated using (public.es_admin()) with check (public.es_admin());
create policy grupos_publicos  on public.territorio_grupos for select to anon, authenticated using (true);
create policy grupos_admin     on public.territorio_grupos for all to authenticated using (public.es_admin()) with check (public.es_admin());
create policy terr_publicos    on public.territorios for select to anon, authenticated using (true);
create policy terr_admin       on public.territorios for all to authenticated using (public.es_admin()) with check (public.es_admin());
create policy comp_publicas    on public.competiciones for select to anon, authenticated using (true);
create policy comp_admin       on public.competiciones for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- Los experimentos pueden limitarse a unos países (null = todos).
alter table public.experimentos add column paises char(2)[];

-- La configuración global gana los valores de antitrampas.
update public.config set datos = public.jsonb_fundir(datos, '{"antitrampas": {"ms_min_paso": 1200, "dias_cambio_territorio": 30}}')
 where id = (select max(id) from public.config);

-- =====================================================================
-- Utilidades por mercado
-- =====================================================================

create or replace function public.pais_jugable(p_pais char(2)) returns public.paises
language plpgsql stable security definer set search_path = '' as $$
declare p public.paises;
begin
  select * into p from public.paises where codigo = p_pais and estado in ('beta', 'activo');
  if not found then raise exception 'País no disponible: %', p_pais; end if;
  return p;
end $$;

-- Fecha del reto en un país: la local, contando desde la hora de reinicio.
create or replace function public.dia_mercado(p_pais char(2)) returns date
language sql stable security definer set search_path = '' as $$
  select ((now() at time zone p.zona_horaria) - (p.hora_reinicio - time '00:00'))::date
  from public.paises p where p.codigo = p_pais
$$;

create or replace function public.proximo_reinicio(p_pais char(2)) returns timestamptz
language sql stable security definer set search_path = '' as $$
  select ((public.dia_mercado(p_pais) + 1) + p.hora_reinicio) at time zone p.zona_horaria
  from public.paises p where p.codigo = p_pais
$$;

-- Configuración de un país: la global con lo que el país sobrescribe.
create or replace function public.config_pais(p_pais char(2)) returns jsonb
language sql stable security definer set search_path = '' as $$
  select public.jsonb_fundir(public.config_base(), coalesce((select config from public.paises where codigo = p_pais), '{}'))
$$;

-- Configuración que ve un jugador: la de su país + sus variantes en experimentos en curso (de ese país o de todos).
-- Los experimentos no pueden tocar lo que afecta a la clasificación (escaleras, penalizaciones, ranking, antitrampas).
create or replace function public.config_para(p_pais char(2)) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  c jsonb := public.config_pais(p_pais);
  asign jsonb := '{}';
  e record; nombre text; cambios jsonb;
begin
  if auth.uid() is not null then
    for e in select * from public.experimentos
             where activo and (empieza is null or empieza <= now()) and (termina is null or termina > now())
               and (paises is null or p_pais = any (paises)) loop
      nombre := public.variante_de(auth.uid(), e.id);
      select x -> 'cambios' into cambios from jsonb_array_elements(e.variantes) x where x ->> 'nombre' = nombre;
      c := public.jsonb_fundir(c, coalesce(cambios, '{}') - 'escaleras' - 'penal_paso' - 'penal_pista' - 'ranking' - 'antitrampas');
      asign := asign || jsonb_build_object(e.id, nombre);
    end loop;
  end if;
  return c || jsonb_build_object('variantes', asign, 'dia', public.dia_mercado(p_pais), 'proximo_reinicio', public.proximo_reinicio(p_pais));
end $$;

-- Territorio de un código postal: el patrón que encaja con el prefijo más largo.
create or replace function public.territorio_de_cp(p_pais char(2), p_cp text) returns text
language sql stable security definer set search_path = '' as $$
  select t.codigo from public.territorios t
  where t.pais = p_pais and t.cp_patron is not null and p_cp ~ ('^(' || t.cp_patron || ')')
  order by length(substring(p_cp from '^(' || t.cp_patron || ')')) desc
  limit 1
$$;

-- Comprueba una escalera completa con el diccionario de una edición; devuelve el número de pasos o lanza un error.
create or replace function public.validar_escalera(p_edicion text, p_inicio text, p_fin text, p_pasos text[]) returns int
language plpgsql stable set search_path = '' as $$
declare ant text := p_inicio; w text; n int := coalesce(array_length(p_pasos, 1), 0);
begin
  if n = 0 or n > 40 then raise exception 'Escalera no válida'; end if;
  if p_pasos[n] <> p_fin then raise exception 'La escalera no llega a la palabra final'; end if;
  if (select count(distinct x) from unnest(p_pasos) x) <> n or p_inicio = any (p_pasos) then
    raise exception 'Hay palabras repetidas';
  end if;
  foreach w in array p_pasos loop
    if not public.difiere_una(ant, w) then raise exception 'Paso no válido: % → %', ant, w; end if;
    if not exists (select 1 from public.palabras x where x.edicion = p_edicion and x.palabra = w) then
      raise exception 'Palabra no válida: %', w;
    end if;
    ant := w;
  end loop;
  return n;
end $$;

-- =====================================================================
-- Jugadores y partidas
-- =====================================================================

-- Registro único: una cuenta = un país y un territorio (se pueden cambiar cada N días, configurable).
create table public.perfiles (
  id                   uuid primary key references auth.users (id) on delete cascade,
  usuario              text not null check (usuario ~ '^[A-Za-z0-9_]{3,20}$'),
  pais                 char(2) not null references public.paises,
  territorio           text not null,
  cp                   text,
  idioma               text not null references public.idiomas,
  territorio_cambiado  date not null default current_date,
  creado               timestamptz not null default now(),
  foreign key (pais, territorio) references public.territorios (pais, codigo)
);
create unique index perfiles_usuario_unico on public.perfiles (lower(usuario));

-- Escaleras del día de cada país, congeladas en cuanto alguien empieza.
create table public.dias (
  pais        char(2) not null references public.paises,
  fecha       date not null,
  escaleras   text[] not null,
  penal_paso  int not null,
  penal_pista int not null,
  primary key (pais, fecha)
);

-- Una participación oficial por cuenta y día: todas las escaleras del día en el mismo país e idioma.
create table public.partidas (
  usuario_id  uuid     not null references auth.users (id) on delete cascade,
  pais        char(2)  not null,
  fecha       date     not null,
  idx         smallint not null,
  idioma      text     not null references public.idiomas,
  edicion     text     not null references public.ediciones,
  tipo        text     not null,
  empezada    timestamptz not null default now(),
  terminada   timestamptz,
  pasos       text[],
  pistas      smallint not null default 0,
  ms          integer,
  penal_ms    integer,
  sospecha    text,           -- antitrampas: si no es null, la partida no cuenta para las clasificaciones
  primary key (usuario_id, pais, fecha, idx),
  foreign key (pais, fecha) references public.dias (pais, fecha)
);
create index partidas_dia on public.partidas (pais, fecha, idioma) where terminada is not null;

create table public.entreno_estado (
  usuario_id  uuid primary key references auth.users (id) on delete cascade,
  cargas      int not null,
  desde       timestamptz not null default now(),
  hechos      int not null default 0
);

create table public.entrenos (
  id          bigint generated always as identity primary key,
  usuario_id  uuid not null references auth.users (id) on delete cascade,
  pais        char(2) not null references public.paises,
  reto_id     int not null references public.entreno_retos (id),
  empezado    timestamptz not null default now(),
  terminado   timestamptz,
  pasos       text[],
  pistas      smallint not null default 0,
  ms          integer
);
create index entrenos_usuario on public.entrenos (usuario_id, empezado);

-- Eventos para las métricas, con país, idioma y dispositivo (para detectar cuentas múltiples).
create table public.eventos (
  id           bigint generated always as identity primary key,
  usuario_id   uuid not null,
  t            timestamptz not null default now(),
  pais         char(2),
  idioma       text,
  dispositivo  text,
  tipo         text not null,
  datos        jsonb not null default '{}'
);
create index eventos_t on public.eventos (t);
create index eventos_usuario on public.eventos (usuario_id, t);

-- Ingresos publicitarios por día, país y canal (informe de AdSense / H5 Games Ads con la dimensión país).
create table public.ingresos (
  fecha        date not null,
  pais         char(2) not null,
  canal        text not null,
  impresiones  int not null default 0,
  importe_eur  numeric(10, 2) not null default 0,
  primary key (fecha, pais, canal)
);

create table public.clasificacion_cache (
  pais       char(2) not null,
  idioma     text not null,
  fecha      date not null,
  calculada  timestamptz not null,
  datos      jsonb not null,
  primary key (pais, idioma, fecha)
);

alter table public.perfiles            enable row level security;
alter table public.dias                enable row level security;
alter table public.partidas            enable row level security;
alter table public.entreno_estado      enable row level security;
alter table public.entrenos            enable row level security;
alter table public.eventos             enable row level security;
alter table public.ingresos            enable row level security;
alter table public.clasificacion_cache enable row level security;
create policy perfil_propio  on public.perfiles for select to authenticated using (id = auth.uid());
create policy partida_propia on public.partidas for select to authenticated using (usuario_id = auth.uid() and terminada is not null);
create policy ingresos_admin on public.ingresos for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- Escaleras del día de un país (se congelan con su configuración vigente la primera vez que se piden).
create or replace function public.dia_de_hoy(p_pais char(2)) returns public.dias
language plpgsql security definer set search_path = '' as $$
declare d public.dias; c jsonb := public.config_pais(p_pais); f date := public.dia_mercado(p_pais);
begin
  perform public.pais_jugable(p_pais);
  insert into public.dias (pais, fecha, escaleras, penal_paso, penal_pista)
  values (p_pais, f, array(select jsonb_array_elements_text(c -> 'escaleras')), (c ->> 'penal_paso')::int, (c ->> 'penal_pista')::int)
  on conflict do nothing;
  select * into d from public.dias where pais = p_pais and fecha = f;
  return d;
end $$;

-- =====================================================================
-- Partida diaria
-- =====================================================================

-- Empieza (o retoma) la escalera idx de hoy en un país e idioma y devuelve sus palabras.
-- Reglas: con cuenta, solo en su país; una sola participación por día (no se puede jugar el día en otro país
-- ni cambiar de idioma a mitad); la siguiente escalera solo con la anterior terminada; recargar no reinicia el reloj.
create or replace function public.empezar(p_pais char(2), p_idioma text, p_idx smallint)
returns table (inicio text, fin text, minimo smallint, empezada timestamptz, total smallint, idioma text)
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  d   public.dias := public.dia_de_hoy(p_pais);
  n   int := array_length(d.escaleras, 1);
  pf  public.perfiles;
  idi text := p_idioma;
begin
  if uid is null then raise exception 'Hace falta sesión (anónima o con cuenta)'; end if;
  if p_idx < 0 or p_idx >= n then raise exception 'Escalera no válida'; end if;
  select * into pf from public.perfiles where id = uid;
  if found and pf.pais <> p_pais then raise exception 'Tu cuenta juega por %', pf.pais; end if;
  if exists (select 1 from public.partidas p where p.usuario_id = uid and p.pais <> p_pais
             and p.empezada > now() - interval '20 hours') then
    raise exception 'Ya has jugado el reto de hoy en otro país';
  end if;
  if p_idx = 0 then
    if not exists (select 1 from public.ediciones e where e.codigo = p_idioma || '-' || p_pais and e.activo) then
      raise exception 'Ese idioma no se juega en este país';
    end if;
  else
    select p.idioma into idi from public.partidas p where p.usuario_id = uid and p.pais = p_pais and p.fecha = d.fecha
      and p.idx = p_idx - 1 and p.terminada is not null;
    if not found then raise exception 'Termina antes la escalera anterior'; end if;
  end if;
  insert into public.partidas (usuario_id, pais, fecha, idx, idioma, edicion, tipo)
    values (uid, p_pais, d.fecha, p_idx, idi, idi || '-' || p_pais, d.escaleras[p_idx + 1])
    on conflict do nothing;
  return query
    select r.inicio, r.fin, r.minimo, p.empezada, n::smallint, p.idioma
    from public.partidas p join public.retos r on r.edicion = p.edicion and r.fecha = p.fecha and r.tipo = p.tipo
    where p.usuario_id = uid and p.pais = p_pais and p.fecha = d.fecha and p.idx = p_idx;
  if not found then raise exception 'No hay reto para hoy en esta edición'; end if;
end $$;

create or replace function public.pedir_pista(p_pais char(2), p_idx smallint) returns smallint
language plpgsql security definer set search_path = '' as $$
declare n smallint;
begin
  update public.partidas set pistas = pistas + 1
   where usuario_id = auth.uid() and pais = p_pais and fecha = public.dia_mercado(p_pais) and idx = p_idx and terminada is null
   returning pistas into n;
  if n is null then raise exception 'No hay escalera en curso'; end if;
  return n;
end $$;

-- Termina una escalera: valida los pasos, calcula el tiempo con el reloj del servidor y aplica el antitrampas
-- (menos de antitrampas.ms_min_paso por paso = partida sospechosa, fuera de las clasificaciones).
create or replace function public.terminar(p_pais char(2), p_idx smallint, p_pasos text[])
returns table (ms integer, penal_ms integer, sospecha text)
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  d   public.dias := public.dia_de_hoy(p_pais);
  r   public.retos;
  p   public.partidas;
  n   int;
  min_paso int := coalesce((public.config_pais(p_pais) -> 'antitrampas' ->> 'ms_min_paso')::int, 0);
begin
  select * into p from public.partidas x
   where x.usuario_id = uid and x.pais = p_pais and x.fecha = d.fecha and x.idx = p_idx for update;
  if not found then raise exception 'Esa escalera no está empezada'; end if;
  if p.terminada is not null then raise exception 'Esa escalera ya está terminada'; end if;
  select * into r from public.retos x where x.edicion = p.edicion and x.fecha = d.fecha and x.tipo = p.tipo;
  n := public.validar_escalera(p.edicion, r.inicio, r.fin, p_pasos);
  update public.partidas x set
    terminada = now(), pasos = p_pasos,
    ms        = (extract(epoch from (now() - x.empezada)) * 1000)::int,
    penal_ms  = (greatest(0, n - r.minimo) * d.penal_paso + x.pistas * d.penal_pista) * 1000,
    sospecha  = case when (extract(epoch from (now() - x.empezada)) * 1000) < n * min_paso then 'demasiado rápido' end
  where x.usuario_id = uid and x.pais = p_pais and x.fecha = d.fecha and x.idx = p_idx
  returning x.ms, x.penal_ms, x.sospecha into ms, penal_ms, sospecha;
  return next;
end $$;

-- =====================================================================
-- Entrenamiento (no cuenta para la clasificación)
-- =====================================================================

create or replace function public.entreno_actualizar(uid uuid, c jsonb, zona text) returns public.entreno_estado
language plpgsql security definer set search_path = '' as $$
declare
  e public.entreno_estado; ec jsonb := c -> 'entreno';
  maximo int := (ec ->> 'maximo')::int; por int := (ec ->> 'por_recarga')::int;
  cada interval := make_interval(secs => (ec ->> 'cada_horas')::numeric * 3600);
  veces int := 0;
begin
  insert into public.entreno_estado (usuario_id, cargas) values (uid, least((ec ->> 'inicial')::int, maximo))
    on conflict do nothing;
  select * into e from public.entreno_estado where usuario_id = uid for update;
  if ec ->> 'modo' = 'horarios' then
    select count(*) into veces
      from generate_series((e.desde at time zone zona)::date, (now() at time zone zona)::date, interval '1 day') d,
           jsonb_array_elements_text(ec -> 'horarios') h
     where ((d::date + h::time) at time zone zona) > e.desde
       and ((d::date + h::time) at time zone zona) <= now();
    e.desde := now();
  elsif e.cargas >= maximo then
    e.desde := now();
  else
    veces := floor(extract(epoch from now() - e.desde) / extract(epoch from cada));
    e.desde := e.desde + veces * cada;
  end if;
  e.cargas := least(maximo, e.cargas + veces * por);
  if e.cargas >= maximo and ec ->> 'modo' <> 'horarios' then e.desde := now(); end if;
  update public.entreno_estado set cargas = e.cargas, desde = e.desde where usuario_id = uid;
  return e;
end $$;

create or replace function public.estado_entreno(p_pais char(2))
returns table (cargas int, maximo int, proxima timestamptz, hechos int)
language plpgsql security definer set search_path = '' as $$
declare c jsonb := public.config_para(p_pais); e public.entreno_estado; ec jsonb := c -> 'entreno';
        zona text := (public.pais_jugable(p_pais)).zona_horaria; hoy date := (now() at time zone zona)::date;
begin
  if auth.uid() is null then raise exception 'Hace falta sesión'; end if;
  e := public.entreno_actualizar(auth.uid(), c, zona);
  cargas := e.cargas; maximo := (ec ->> 'maximo')::int; hechos := e.hechos;
  if e.cargas >= maximo then proxima := null;
  elsif ec ->> 'modo' = 'horarios' then
    select min((d::date + h::time) at time zone zona) into proxima
      from generate_series(hoy, hoy + 1, interval '1 day') d, jsonb_array_elements_text(ec -> 'horarios') h
     where ((d::date + h::time) at time zone zona) > now();
  else proxima := e.desde + make_interval(secs => (ec ->> 'cada_horas')::numeric * 3600);
  end if;
  return next;
end $$;

create or replace function public.empezar_entreno(p_pais char(2), p_idioma text)
returns table (id bigint, inicio text, fin text, minimo smallint, con_anuncio boolean)
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid(); c jsonb := public.config_para(p_pais); ec jsonb := c -> 'entreno';
  zona text := (public.pais_jugable(p_pais)).zona_horaria;
  e public.entreno_estado; r public.entreno_retos; nuevo bigint; cada int := (c -> 'anuncios' ->> 'antes_entreno_cada')::int;
  f date := public.dia_mercado(p_pais);
begin
  if uid is null then raise exception 'Hace falta sesión'; end if;
  if not (ec ->> 'activo')::boolean then raise exception 'El entrenamiento está desactivado'; end if;
  if not exists (select 1 from public.ediciones x where x.codigo = p_idioma || '-' || p_pais and x.activo) then
    raise exception 'Ese idioma no se juega en este país';
  end if;
  if (ec ->> 'requiere_diario')::boolean and (select count(*) from public.partidas p
        where p.usuario_id = uid and p.pais = p_pais and p.fecha = f and p.terminada is not null)
        < (select coalesce(array_length(escaleras, 1), 1) from public.dias where pais = p_pais and fecha = f) then
    raise exception 'Juega antes la escalera del día';
  end if;
  if (ec ->> 'requiere_diario')::boolean and not exists (select 1 from public.dias where pais = p_pais and fecha = f) then
    raise exception 'Juega antes la escalera del día';
  end if;
  e := public.entreno_actualizar(uid, c, zona);
  if e.cargas <= 0 then raise exception 'No te quedan escaleras de entrenamiento'; end if;
  select * into r from public.entreno_retos x
   where x.edicion = p_idioma || '-' || p_pais and x.tipo in (select jsonb_array_elements_text(ec -> 'tipos'))
     and not exists (select 1 from public.entrenos t where t.usuario_id = uid and t.reto_id = x.id)
   order by random() limit 1;
  if not found then raise exception 'No quedan escaleras de entrenamiento nuevas'; end if;
  update public.entreno_estado set cargas = cargas - 1, hechos = hechos + 1,
         desde = case when cargas >= (ec ->> 'maximo')::int and ec ->> 'modo' <> 'horarios' then now() else desde end
   where usuario_id = uid;
  insert into public.entrenos (usuario_id, pais, reto_id) values (uid, p_pais, r.id) returning entrenos.id into nuevo;
  return query select nuevo, r.inicio, r.fin, r.minimo, (cada > 0 and e.hechos % cada = 0);
end $$;

create or replace function public.terminar_entreno(p_id bigint, p_pasos text[], p_pistas smallint)
returns integer
language plpgsql security definer set search_path = '' as $$
declare t public.entrenos; r public.entreno_retos; res int;
begin
  select * into t from public.entrenos where id = p_id and usuario_id = auth.uid() and terminado is null for update;
  if not found then raise exception 'Entrenamiento no encontrado'; end if;
  select * into r from public.entreno_retos where id = t.reto_id;
  perform public.validar_escalera(r.edicion, r.inicio, r.fin, p_pasos);
  update public.entrenos set terminado = now(), pasos = p_pasos, pistas = p_pistas,
         ms = (extract(epoch from now() - empezado) * 1000)::int
   where id = p_id returning ms into res;
  return res;
end $$;

-- =====================================================================
-- Cuentas
-- =====================================================================

-- Guarda la cuenta. En países con CP por prefijo, el territorio sale del código postal (no se elige);
-- en el resto se elige de la lista y el CP, si se da, solo se comprueba que tiene el formato del país.
create or replace function public.guardar_perfil(p_usuario text, p_pais char(2), p_cp text, p_territorio text, p_idioma text)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid(); act public.perfiles; p public.paises := public.pais_jugable(p_pais);
  v_terr text := p_territorio; v_cp text := nullif(upper(trim(p_cp)), '');
  v_dias int := coalesce((public.config_pais(p_pais) -> 'antitrampas' ->> 'dias_cambio_territorio')::int, 30);
begin
  if uid is null then raise exception 'Hace falta sesión'; end if;
  if not exists (select 1 from public.ediciones e where e.codigo = p_idioma || '-' || p_pais and e.activo) then
    raise exception 'Ese idioma no se juega en este país';
  end if;
  if v_cp is not null and p.cp_regex is not null and v_cp !~ ('^(?:' || p.cp_regex || ')$') then
    raise exception 'Código postal no válido';
  end if;
  if p.cp_modo = 'prefijo' then
    if v_cp is null then raise exception 'Falta el código postal'; end if;
    v_terr := public.territorio_de_cp(p_pais, v_cp);
    if v_terr is null then raise exception 'Código postal no válido'; end if;
  elsif not exists (select 1 from public.territorios t where t.pais = p_pais and t.codigo = v_terr) then
    raise exception 'Elige tu %', p.unidad -> 'es' ->> 0;
  end if;
  select * into act from public.perfiles where id = uid;
  if not found then
    insert into public.perfiles (id, usuario, pais, territorio, cp, idioma) values (uid, p_usuario, p_pais, v_terr, v_cp, p_idioma);
  else
    if (act.pais, act.territorio) <> (p_pais, v_terr) and act.territorio_cambiado > current_date - v_dias then
      raise exception 'Solo puedes cambiar de país o territorio una vez cada % días', v_dias;
    end if;
    update public.perfiles x set usuario = p_usuario, idioma = p_idioma, cp = v_cp,
      territorio_cambiado = case when (x.pais, x.territorio) <> (p_pais, v_terr) then current_date else x.territorio_cambiado end,
      pais = p_pais, territorio = v_terr
    where x.id = uid;
  end if;
  return v_terr;
exception when unique_violation then
  raise exception 'Ese nombre de usuario ya existe';
end $$;

-- =====================================================================
-- Eventos y métricas (por país)
-- =====================================================================

create or replace function public.registrar_evento(p_tipo text, p_datos jsonb, p_pais char(2), p_idioma text, p_dispositivo text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return; end if;
  if p_tipo not in ('sesion', 'dia_inicio', 'escalera_fin', 'dia_fin', 'entreno_inicio', 'anuncio', 'registro', 'compartir') then
    raise exception 'Evento desconocido';
  end if;
  if length(p_datos::text) > 2000 or length(coalesce(p_dispositivo, '')) > 64 then raise exception 'Evento demasiado grande'; end if;
  insert into public.eventos (usuario_id, pais, idioma, dispositivo, tipo, datos)
  values (auth.uid(), p_pais, p_idioma, p_dispositivo, p_tipo, coalesce(p_datos, '{}'));
end $$;

-- Métricas por país, día y variante (p_pais null = todos; p_exp null = sin desglose por experimento).
-- Incluye los ingresos importados del informe de anuncios (por país y día) y el RPM resultante.
create or replace function public.metricas(p_desde date, p_hasta date, p_pais char(2) default null, p_exp text default null)
returns table (pais char(2), fecha date, variante text, usuarios bigint, sesiones bigint, sesiones_por_usuario numeric,
               dias_completados bigint, entrenos bigint, seg_escalera_diaria numeric, seg_entreno numeric,
               anuncios bigint, anuncios_por_usuario numeric, registros bigint, ingresos_eur numeric, rpm_eur numeric)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.es_admin() then raise exception 'Solo administradores'; end if;
  return query
  with ev as (
    select e.pais pa, (e.t at time zone coalesce(p.zona_horaria, 'UTC'))::date f, e.usuario_id, e.tipo, e.datos,
           case when p_exp is null then 'todos' else coalesce(public.variante_de(e.usuario_id, p_exp), '-') end v
    from public.eventos e left join public.paises p on p.codigo = e.pais
    where (p_pais is null or e.pais = p_pais) and e.t >= p_desde - 1 and e.t < p_hasta + 2),
  m as (
    select pa, f, v, count(distinct usuario_id) u, count(*) filter (where tipo = 'sesion') s,
           count(*) filter (where tipo = 'dia_fin') df, count(*) filter (where tipo = 'entreno_inicio') en,
           round(avg((datos ->> 'ms')::numeric) filter (where tipo = 'escalera_fin' and datos ->> 'modo' = 'diario') / 1000, 1) sd,
           round(avg((datos ->> 'ms')::numeric) filter (where tipo = 'escalera_fin' and datos ->> 'modo' = 'entreno') / 1000, 1) se,
           count(*) filter (where tipo = 'anuncio') an, count(*) filter (where tipo = 'registro') rg
    from ev where f between p_desde and p_hasta group by pa, f, v),
  ing as (select i.pais, i.fecha, sum(i.importe_eur) eur, sum(i.impresiones) imp from public.ingresos i group by 1, 2)
  select m.pa, m.f, m.v, m.u, m.s, round(m.s::numeric / nullif(m.u, 0), 2), m.df, m.en, m.sd, m.se, m.an,
         round(m.an::numeric / nullif(m.u, 0), 2), m.rg,
         case when p_exp is null then ing.eur end,
         case when p_exp is null then round(1000 * ing.eur / nullif(ing.imp, 0), 2) end
  from m left join ing on ing.pais = m.pa and ing.fecha = m.f
  order by m.pa, m.f, m.v;
end $$;

-- Retención por país: de los jugadores que aparecieron por primera vez cada día, qué % vuelve al día 1 y al 7.
create or replace function public.retencion(p_desde date, p_hasta date, p_pais char(2) default null, p_exp text default null)
returns table (pais char(2), cohorte date, variante text, nuevos bigint, d1_pct numeric, d7_pct numeric)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.es_admin() then raise exception 'Solo administradores'; end if;
  return query
  with dias_u as (select distinct e.usuario_id, (e.t at time zone coalesce(p.zona_horaria, 'UTC'))::date f
                  from public.eventos e left join public.paises p on p.codigo = e.pais),
  primero as (select d.usuario_id, min(d.f) f0,
                     (select e.pais from public.eventos e where e.usuario_id = d.usuario_id order by e.t limit 1) pa
              from dias_u d group by d.usuario_id)
  select p.pa, p.f0, case when p_exp is null then 'todos' else coalesce(public.variante_de(p.usuario_id, p_exp), '-') end,
         count(*),
         round(100.0 * count(*) filter (where exists (select 1 from dias_u d where d.usuario_id = p.usuario_id and d.f = p.f0 + 1)) / count(*), 1),
         round(100.0 * count(*) filter (where exists (select 1 from dias_u d where d.usuario_id = p.usuario_id and d.f = p.f0 + 7)) / count(*), 1)
  from primero p where p.f0 between p_desde and p_hasta and (p_pais is null or p.pa = p_pais)
  group by 1, 2, 3 order by 1, 2, 3;
end $$;

-- Antitrampas: partidas marcadas y dispositivos con varias cuentas que puntúan. Solo administradores.
create or replace function public.revisar_trampas(p_desde date, p_hasta date)
returns table (tipo text, pais char(2), fecha date, usuario text, detalle text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.es_admin() then raise exception 'Solo administradores'; end if;
  return query
  select 'partida'::text, p.pais, p.fecha, pf.usuario, p.sospecha || ' (' || p.ms || ' ms, ' || array_length(p.pasos, 1) || ' pasos)'
  from public.partidas p left join public.perfiles pf on pf.id = p.usuario_id
  where p.sospecha is not null and p.fecha between p_desde and p_hasta
  union all
  select 'dispositivo'::text, null::char(2), null::date, string_agg(distinct pf.usuario, ', '), e.dispositivo || ': ' || count(distinct e.usuario_id) || ' cuentas'
  from public.eventos e join public.perfiles pf on pf.id = e.usuario_id
  where e.dispositivo is not null and e.t >= p_desde and e.t < p_hasta + 1
  group by e.dispositivo having count(distinct e.usuario_id) > 1;
end $$;

-- =====================================================================
-- Clasificaciones
-- =====================================================================

-- Tiempos del día de un país e idioma: cuentas confirmadas de ese país que terminan todas las escaleras sin sospecha.
create or replace function public.tiempos_dia(p_pais char(2), p_idioma text, p_fecha date)
returns table (usuario_id uuid, usuario text, territorio text, grupo text, total_ms integer)
language sql stable security definer set search_path = '' as $$
  select p.usuario_id, pf.usuario, pf.territorio, t.grupo, sum(p.ms + p.penal_ms)::int
  from public.partidas p
  join public.perfiles pf on pf.id = p.usuario_id and pf.pais = p.pais
  join public.territorios t on t.pais = pf.pais and t.codigo = pf.territorio
  join public.dias d on d.pais = p.pais and d.fecha = p.fecha
  where p.pais = p_pais and p.idioma = p_idioma and p.fecha = p_fecha and p.terminada is not null
    and public.cuenta_confirmada(p.usuario_id)
  group by p.usuario_id, pf.usuario, pf.territorio, t.grupo, d.escaleras
  having count(*) = array_length(d.escaleras, 1) and bool_and(p.sospecha is null)
$$;

create or replace function public.idioma_principal(p_pais char(2)) returns text
language sql stable security definer set search_path = '' as $$
  select idiomas[1] from public.paises where codigo = p_pais
$$;

-- Clasificación de territorios de un día (mediana del tiempo total). Los que no llegan al mínimo de jugadores
-- salen sin puesto. p_grupo filtra por agrupación (CCAA, región...) y el puesto se calcula dentro de ella.
create or replace function public.clasificacion_territorios(p_pais char(2), p_idioma text, p_fecha date,
                                                           p_minimo int default null, p_grupo text default null)
returns table (puesto bigint, territorio text, nombre text, grupo text, mediana_ms integer, jugadores bigint, cuenta boolean)
language sql stable security definer set search_path = '' as $$
  with m as (select coalesce(p_minimo, (public.config_pais(p_pais) -> 'ranking' ->> 'minimo_jugadores')::int, 15) v),
  x as (select t.territorio, percentile_cont(0.5) within group (order by t.total_ms) med, count(*) n
        from public.tiempos_dia(p_pais, p_idioma, p_fecha) t
        where p_grupo is null or t.grupo = p_grupo group by t.territorio)
  select case when x.n >= m.v then rank() over (partition by x.n >= m.v order by x.med) end,
         x.territorio, t.nombre, t.grupo, x.med::int, x.n, x.n >= m.v
  from x join public.territorios t on t.pais = p_pais and t.codigo = x.territorio, m
  order by (x.n >= m.v) desc, x.med
$$;

-- La que ve la web, en vivo: copia guardada que se recalcula como mucho cada ranking.refresco_min minutos.
create or replace function public.clasificacion_en_vivo(p_pais char(2), p_idioma text default null, p_grupo text default null)
returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  idi text := coalesce(p_idioma, public.idioma_principal(p_pais));
  f date := public.dia_mercado(p_pais);
  refresco int := coalesce((public.config_pais(p_pais) -> 'ranking' ->> 'refresco_min')::int, 5);
  c public.clasificacion_cache;
  filas jsonb;
begin
  perform public.pais_jugable(p_pais);
  select * into c from public.clasificacion_cache where pais = p_pais and idioma = idi and fecha = f;
  if not found or c.calculada < now() - make_interval(mins => refresco) then
    perform pg_advisory_xact_lock(hashtext('clasificacion_en_vivo:' || p_pais || ':' || idi));
    select * into c from public.clasificacion_cache where pais = p_pais and idioma = idi and fecha = f;
    if not found or c.calculada < now() - make_interval(mins => refresco) then
      select coalesce(jsonb_agg(to_jsonb(r)), '[]') into filas from public.clasificacion_territorios(p_pais, idi, f) r;
      insert into public.clasificacion_cache values (p_pais, idi, f, now(), filas)
        on conflict (pais, idioma, fecha) do update set calculada = excluded.calculada, datos = excluded.datos
        returning * into c;
    end if;
  end if;
  if p_grupo is not null then
    select coalesce(jsonb_agg(e || jsonb_build_object('puesto', case when ok then pos end) order by ok desc, med), '[]')
      into filas
      from (select e, (e ->> 'cuenta')::boolean ok, (e ->> 'mediana_ms')::int med,
                   rank() over (partition by (e ->> 'cuenta')::boolean order by (e ->> 'mediana_ms')::int) pos
            from jsonb_array_elements(c.datos) e where e ->> 'grupo' = p_grupo) x;
  else filas := c.datos;
  end if;
  return jsonb_build_object('pais', p_pais, 'idioma', idi, 'fecha', f, 'calculada', c.calculada,
    'proxima', c.calculada + make_interval(mins => refresco), 'refresco_min', refresco, 'territorios', filas);
end $$;

-- Clasificación individual (nacional o de un territorio).
create or replace function public.clasificacion_jugadores(p_pais char(2), p_idioma text, p_fecha date,
                                                         p_territorio text default null, p_limite int default 100)
returns table (puesto bigint, usuario text, territorio text, total_ms integer)
language sql stable security definer set search_path = '' as $$
  select rank() over (order by t.total_ms), t.usuario, t.territorio, t.total_ms
  from public.tiempos_dia(p_pais, coalesce(p_idioma, public.idioma_principal(p_pais)), p_fecha) t
  where p_territorio is null or t.territorio = p_territorio
  order by t.total_ms limit least(p_limite, 500)
$$;

-- Días ganados por cada territorio en un periodo (máx. 2 meses por consulta).
create or replace function public.victorias(p_pais char(2), p_idioma text, p_desde date, p_hasta date,
                                           p_minimo int default null, p_grupo text default null)
returns table (territorio text, victorias bigint)
language sql stable security definer set search_path = '' as $$
  select c.territorio, count(*)
  from generate_series(greatest(p_desde, p_hasta - 62), least(p_hasta, public.dia_mercado(p_pais) - 1), interval '1 day') d,
       lateral public.clasificacion_territorios(p_pais, coalesce(p_idioma, public.idioma_principal(p_pais)), d::date, p_minimo, p_grupo) c
  where c.puesto = 1
  group by c.territorio
  order by 2 desc
$$;

-- =====================================================================
-- Permisos de las funciones
-- =====================================================================

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.es_admin(), public.config_para(char), public.empezar(char, text, smallint),
  public.pedir_pista(char, smallint), public.terminar(char, smallint, text[]), public.estado_entreno(char),
  public.empezar_entreno(char, text), public.terminar_entreno(bigint, text[], smallint),
  public.guardar_perfil(text, char, text, text, text), public.registrar_evento(text, jsonb, char, text, text),
  public.metricas(date, date, char, text), public.retencion(date, date, char, text), public.revisar_trampas(date, date)
  to authenticated;
-- Lectura pública (también sin sesión): territorio de un CP para el formulario, configuración y clasificaciones.
-- clasificacion_territorios no se expone: la web usa clasificacion_en_vivo (con caché).
grant execute on function public.territorio_de_cp(char, text), public.dia_mercado(char), public.proximo_reinicio(char),
  public.clasificacion_en_vivo(char, text, text), public.clasificacion_jugadores(char, text, date, text, int),
  public.victorias(char, text, date, date, int, text)
  to anon, authenticated;
