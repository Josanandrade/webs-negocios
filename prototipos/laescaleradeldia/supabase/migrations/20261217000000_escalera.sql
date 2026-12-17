-- La escalera del día: configuración editable, experimentos A/B, partidas con cronómetro en servidor,
-- entrenamiento con recargas, métricas y clasificación por provincias.
--
-- Acceso: todo jugador tiene sesión de Supabase Auth. Quien no se ha registrado juega como usuario
-- ANÓNIMO (signInAnonymously). Al registrarse tras su primera partida se añade el email a ese mismo
-- usuario (updateUser), así que la partida que acaba de jugar pasa a ser suya y cuenta al confirmar.
--
-- El navegador no lee ni escribe las tablas directamente (salvo los administradores la configuración):
-- RLS activado y todo pasa por funciones SECURITY DEFINER que comprueban las reglas.

-- =====================================================================
-- Configuración y experimentos (se editan desde el panel, sin desplegar)
-- =====================================================================

create table public.admins (
  usuario_id uuid primary key references auth.users (id) on delete cascade
);

create or replace function public.es_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where usuario_id = auth.uid())
$$;

-- Historial de configuraciones: la activa es la más reciente. Así se sabe qué había en cada momento.
create table public.config (
  id      bigint generated always as identity primary key,
  datos   jsonb not null,
  creada  timestamptz not null default now(),
  autor   uuid default auth.uid()
);

create table public.experimentos (
  id         text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  activo     boolean not null default false,
  -- [{"nombre":"control","peso":50,"cambios":{}}, {"nombre":"cada-2h","peso":50,"cambios":{"entreno":{"cada_horas":2}}}]
  variantes  jsonb not null,
  empieza    timestamptz,
  termina    timestamptz,
  creado     timestamptz not null default now()
);

alter table public.admins       enable row level security;
alter table public.config       enable row level security;
alter table public.experimentos enable row level security;
create policy config_admin on public.config       for all to authenticated using (public.es_admin()) with check (public.es_admin());
create policy exp_admin    on public.experimentos for all to authenticated using (public.es_admin()) with check (public.es_admin());

insert into public.config (datos, autor) values ('{
  "escaleras": ["4-3", "4-4", "5-5"],
  "penal_paso": 10, "penal_pista": 30,
  "anuncios": {"segundos": 5, "entre_escaleras": true, "antes_entreno_cada": 1},
  "entreno": {"activo": true, "requiere_diario": true, "tipos": ["4-3", "4-4", "5-4", "5-5"],
              "modo": "intervalo", "cada_horas": 3, "horarios": ["09:00", "14:00", "21:00"],
              "por_recarga": 1, "maximo": 3, "inicial": 3},
  "ranking": {"minimo_jugadores": 15, "refresco_min": 5}
}', null);

-- Fusión profunda de JSON: b pisa a a, objeto a objeto.
create or replace function public.jsonb_fundir(a jsonb, b jsonb) returns jsonb
language plpgsql immutable set search_path = '' as $$
declare k text; v jsonb; r jsonb := coalesce(a, '{}');
begin
  for k, v in select * from jsonb_each(coalesce(b, '{}')) loop
    if jsonb_typeof(v) = 'object' and jsonb_typeof(r -> k) = 'object'
      then r := jsonb_set(r, array[k], public.jsonb_fundir(r -> k, v));
      else r := jsonb_set(r, array[k], v);
    end if;
  end loop;
  return r;
end $$;

-- Variante de un experimento para un jugador: siempre la misma (hash del id), repartida por pesos.
create or replace function public.variante_de(uid uuid, p_exp text) returns text
language sql stable security definer set search_path = '' as $$
  with e as (select variantes from public.experimentos where id = p_exp),
  v as (select x ->> 'nombre' nombre, greatest(coalesce((x ->> 'peso')::numeric, 0), 0) peso, o
        from e, jsonb_array_elements(e.variantes) with ordinality t(x, o)),
  acum as (select nombre, sum(peso) over (order by o) hasta, sum(peso) over () total from v),
  u as (select ('x' || substr(md5(uid::text || ':' || p_exp), 1, 8))::bit(32)::bigint / 4294967296.0 r)
  select nombre from acum, u where u.r * acum.total < acum.hasta order by hasta limit 1
$$;

create or replace function public.config_base() returns jsonb
language sql stable security definer set search_path = '' as $$
  select datos from public.config order by id desc limit 1
$$;

-- Configuración que ve un jugador: la activa + los cambios de sus variantes en experimentos en curso.
-- Los experimentos no pueden tocar lo que afecta a la clasificación (escaleras, penalizaciones, ranking).
create or replace function public.config_para() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  c jsonb := public.config_base();
  asign jsonb := '{}';
  e record; nombre text; cambios jsonb;
begin
  if auth.uid() is not null then
    for e in select * from public.experimentos
             where activo and (empieza is null or empieza <= now()) and (termina is null or termina > now()) loop
      nombre := public.variante_de(auth.uid(), e.id);
      select x -> 'cambios' into cambios from jsonb_array_elements(e.variantes) x where x ->> 'nombre' = nombre;
      c := public.jsonb_fundir(c, coalesce(cambios, '{}') - 'escaleras' - 'penal_paso' - 'penal_pista' - 'ranking');
      asign := asign || jsonb_build_object(e.id, nombre);
    end loop;
  end if;
  return c || jsonb_build_object('variantes', asign);
end $$;

-- =====================================================================
-- Retos y diccionario
-- =====================================================================

-- Cada día hay una escalera de cada tipo ("4-3" = 4 letras, 3 pasos); la config elige cuáles se juegan.
create table public.retos (
  fecha   date not null,
  tipo    text not null check (tipo ~ '^[45]-[0-9]$'),
  inicio  text not null,
  fin     text not null,
  minimo  smallint not null check (minimo > 0),
  primary key (fecha, tipo)
);

-- Escaleras del día congeladas en cuanto alguien empieza: un cambio en el panel a mitad de día
-- no altera la clasificación en curso; se aplica al día siguiente.
create table public.dias (
  fecha      date primary key,
  escaleras  text[] not null,
  penal_paso int not null,
  penal_pista int not null
);

create table public.palabras (palabra text primary key);

-- Escaleras de entrenamiento (no salen nunca en el calendario diario).
create table public.entreno_retos (
  id      int primary key,
  tipo    text not null,
  inicio  text not null,
  fin     text not null,
  minimo  smallint not null
);

-- Provincias y comunidades autónomas (los 2 primeros dígitos del código postal).
create table public.provincias (
  codigo  char(2) primary key,
  nombre  text not null,
  ccaa    text not null
);
insert into public.provincias values
('01','Álava','País Vasco'),('02','Albacete','Castilla-La Mancha'),('03','Alicante','Comunitat Valenciana'),('04','Almería','Andalucía'),
('05','Ávila','Castilla y León'),('06','Badajoz','Extremadura'),('07','Illes Balears','Illes Balears'),('08','Barcelona','Cataluña'),
('09','Burgos','Castilla y León'),('10','Cáceres','Extremadura'),('11','Cádiz','Andalucía'),('12','Castellón','Comunitat Valenciana'),
('13','Ciudad Real','Castilla-La Mancha'),('14','Córdoba','Andalucía'),('15','A Coruña','Galicia'),('16','Cuenca','Castilla-La Mancha'),
('17','Girona','Cataluña'),('18','Granada','Andalucía'),('19','Guadalajara','Castilla-La Mancha'),('20','Gipuzkoa','País Vasco'),
('21','Huelva','Andalucía'),('22','Huesca','Aragón'),('23','Jaén','Andalucía'),('24','León','Castilla y León'),('25','Lleida','Cataluña'),
('26','La Rioja','La Rioja'),('27','Lugo','Galicia'),('28','Madrid','Comunidad de Madrid'),('29','Málaga','Andalucía'),
('30','Murcia','Región de Murcia'),('31','Navarra','Navarra'),('32','Ourense','Galicia'),('33','Asturias','Asturias'),
('34','Palencia','Castilla y León'),('35','Las Palmas','Canarias'),('36','Pontevedra','Galicia'),('37','Salamanca','Castilla y León'),
('38','Santa Cruz de Tenerife','Canarias'),('39','Cantabria','Cantabria'),('40','Segovia','Castilla y León'),('41','Sevilla','Andalucía'),
('42','Soria','Castilla y León'),('43','Tarragona','Cataluña'),('44','Teruel','Aragón'),('45','Toledo','Castilla-La Mancha'),
('46','Valencia','Comunitat Valenciana'),('47','Valladolid','Castilla y León'),('48','Bizkaia','País Vasco'),('49','Zamora','Castilla y León'),
('50','Zaragoza','Aragón'),('51','Ceuta','Ceuta'),('52','Melilla','Melilla');
alter table public.provincias enable row level security;
create policy provincias_publicas on public.provincias for select to anon, authenticated using (true);

-- Clasificación en vivo ya calculada: se recalcula como mucho cada "refresco_min" minutos
-- (configurable en el panel), así miles de jugadores mirándola no recalculan nada.
create table public.clasificacion_cache (
  fecha      date primary key,
  calculada  timestamptz not null,
  datos      jsonb not null
);
alter table public.clasificacion_cache enable row level security;

-- =====================================================================
-- Jugadores y partidas
-- =====================================================================

create table public.perfiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  usuario       text not null check (usuario ~ '^[A-Za-z0-9_]{3,20}$'),
  cp            char(5) not null check (cp ~ '^(0[1-9]|[1-4][0-9]|5[0-2])[0-9]{3}$' and cp !~ '000$'),
  provincia     char(2) generated always as (left(cp, 2)) stored,
  cp_cambiado   date not null default (now() at time zone 'Europe/Madrid')::date,
  creado        timestamptz not null default now()
);
create unique index perfiles_usuario_unico on public.perfiles (lower(usuario));

create table public.partidas (
  usuario_id  uuid     not null references auth.users (id) on delete cascade,
  fecha       date     not null references public.dias (fecha),
  idx         smallint not null,
  tipo        text     not null,
  empezada    timestamptz not null default now(),
  terminada   timestamptz,
  pasos       text[],
  pistas      smallint not null default 0,
  ms          integer,
  penal_ms    integer,
  primary key (usuario_id, fecha, idx)
);
create index partidas_fecha on public.partidas (fecha) where terminada is not null;

create table public.entreno_estado (
  usuario_id  uuid primary key references auth.users (id) on delete cascade,
  cargas      int not null,
  desde       timestamptz not null default now(),
  hechos      int not null default 0
);

create table public.entrenos (
  id          bigint generated always as identity primary key,
  usuario_id  uuid not null references auth.users (id) on delete cascade,
  reto_id     int not null references public.entreno_retos (id),
  empezado    timestamptz not null default now(),
  terminado   timestamptz,
  pasos       text[],
  pistas      smallint not null default 0,
  ms          integer
);
create index entrenos_usuario on public.entrenos (usuario_id, empezado);

-- Eventos para las métricas (sesiones, partidas, anuncios mostrados, registros...).
create table public.eventos (
  id          bigint generated always as identity primary key,
  usuario_id  uuid not null,
  t           timestamptz not null default now(),
  tipo        text not null,
  datos       jsonb not null default '{}'
);
create index eventos_t on public.eventos (t);
create index eventos_usuario on public.eventos (usuario_id, t);

-- Ingresos publicitarios por día y canal (importados del informe de AdSense / H5 Games Ads).
create table public.ingresos (
  fecha        date not null,
  canal        text not null,           -- p. ej. "entre-escaleras", "entreno" o un canal por variante
  impresiones  int not null default 0,
  importe_eur  numeric(10, 2) not null default 0,
  primary key (fecha, canal)
);

alter table public.retos          enable row level security;
alter table public.dias           enable row level security;
alter table public.palabras       enable row level security;
alter table public.entreno_retos  enable row level security;
alter table public.perfiles       enable row level security;
alter table public.partidas       enable row level security;
alter table public.entreno_estado enable row level security;
alter table public.entrenos       enable row level security;
alter table public.eventos        enable row level security;
alter table public.ingresos       enable row level security;

create policy perfil_propio     on public.perfiles for select to authenticated using (id = auth.uid());
create policy partida_propia    on public.partidas for select to authenticated using (usuario_id = auth.uid() and terminada is not null);
create policy palabras_publicas on public.palabras for select to anon, authenticated using (true);
create policy ingresos_admin    on public.ingresos for all to authenticated using (public.es_admin()) with check (public.es_admin());
-- retos, dias y entreno_retos: sin política => solo a través de las funciones.

-- =====================================================================
-- Utilidades
-- =====================================================================

create or replace function public.hoy_madrid() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'Europe/Madrid')::date
$$;

create or replace function public.difiere_una(a text, b text) returns boolean
language sql immutable set search_path = '' as $$
  select length(a) = length(b)
     and (select count(*) from generate_series(1, length(a)) i
          where substr(a, i, 1) <> substr(b, i, 1)) = 1
$$;

-- Comprueba una escalera completa; devuelve el número de pasos o lanza un error.
create or replace function public.validar_escalera(p_inicio text, p_fin text, p_pasos text[]) returns int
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
    if not exists (select 1 from public.palabras x where x.palabra = w) then raise exception 'Palabra no válida: %', w; end if;
    ant := w;
  end loop;
  return n;
end $$;

create or replace function public.cuenta_confirmada(uid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from auth.users u
                 where u.id = uid and u.email_confirmed_at is not null
                   and coalesce(u.is_anonymous, false) = false)
$$;

-- Escaleras del día (se congelan con la configuración vigente la primera vez que se piden).
create or replace function public.dia_de_hoy() returns public.dias
language plpgsql security definer set search_path = '' as $$
declare d public.dias; c jsonb := public.config_base(); f date := public.hoy_madrid();
begin
  insert into public.dias (fecha, escaleras, penal_paso, penal_pista)
  values (f, array(select jsonb_array_elements_text(c -> 'escaleras')), (c ->> 'penal_paso')::int, (c ->> 'penal_pista')::int)
  on conflict do nothing;
  select * into d from public.dias where fecha = f;
  return d;
end $$;

-- =====================================================================
-- Partida diaria
-- =====================================================================

-- Empieza (o retoma) la escalera idx de hoy y devuelve sus palabras. La siguiente solo se entrega
-- con la anterior terminada; recargar no reinicia el reloj.
create or replace function public.empezar(p_idx smallint)
returns table (inicio text, fin text, minimo smallint, empezada timestamptz, total smallint)
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  d   public.dias := public.dia_de_hoy();
  n   int := array_length(d.escaleras, 1);
begin
  if uid is null then raise exception 'Hace falta sesión (anónima o con cuenta)'; end if;
  if p_idx < 0 or p_idx >= n then raise exception 'Escalera no válida'; end if;
  if p_idx > 0 and not exists (select 1 from public.partidas p
      where p.usuario_id = uid and p.fecha = d.fecha and p.idx = p_idx - 1 and p.terminada is not null) then
    raise exception 'Termina antes la escalera anterior';
  end if;
  insert into public.partidas (usuario_id, fecha, idx, tipo) values (uid, d.fecha, p_idx, d.escaleras[p_idx + 1])
    on conflict do nothing;
  return query
    select r.inicio, r.fin, r.minimo, p.empezada, n::smallint
    from public.partidas p join public.retos r on r.fecha = p.fecha and r.tipo = p.tipo
    where p.usuario_id = uid and p.fecha = d.fecha and p.idx = p_idx;
end $$;

create or replace function public.pedir_pista(p_idx smallint) returns smallint
language plpgsql security definer set search_path = '' as $$
declare n smallint;
begin
  update public.partidas set pistas = pistas + 1
   where usuario_id = auth.uid() and fecha = public.hoy_madrid() and idx = p_idx and terminada is null
   returning pistas into n;
  if n is null then raise exception 'No hay escalera en curso'; end if;
  return n;
end $$;

create or replace function public.terminar(p_idx smallint, p_pasos text[])
returns table (ms integer, penal_ms integer)
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  d   public.dias := public.dia_de_hoy();
  r   public.retos;
  p   public.partidas;
  n   int;
begin
  select * into p from public.partidas x
   where x.usuario_id = uid and x.fecha = d.fecha and x.idx = p_idx for update;
  if not found then raise exception 'Esa escalera no está empezada'; end if;
  if p.terminada is not null then raise exception 'Esa escalera ya está terminada'; end if;
  select * into r from public.retos x where x.fecha = d.fecha and x.tipo = p.tipo;
  n := public.validar_escalera(r.inicio, r.fin, p_pasos);
  update public.partidas x set
    terminada = now(), pasos = p_pasos,
    ms        = (extract(epoch from (now() - x.empezada)) * 1000)::int,
    penal_ms  = (greatest(0, n - r.minimo) * d.penal_paso + x.pistas * d.penal_pista) * 1000
  where x.usuario_id = uid and x.fecha = d.fecha and x.idx = p_idx
  returning x.ms, x.penal_ms into ms, penal_ms;
  return next;
end $$;

-- =====================================================================
-- Entrenamiento (no cuenta para la clasificación)
-- =====================================================================

-- Recargas pendientes según la configuración del jugador (cada X horas o a horas fijas, hora de Madrid).
create or replace function public.entreno_actualizar(uid uuid, c jsonb) returns public.entreno_estado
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
      from generate_series((e.desde at time zone 'Europe/Madrid')::date, public.hoy_madrid(), interval '1 day') d,
           jsonb_array_elements_text(ec -> 'horarios') h
     where ((d::date + h::time) at time zone 'Europe/Madrid') > e.desde
       and ((d::date + h::time) at time zone 'Europe/Madrid') <= now();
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

-- Estado para pintar el contador: escaleras disponibles y cuándo llega la siguiente.
create or replace function public.estado_entreno()
returns table (cargas int, maximo int, proxima timestamptz, hechos int)
language plpgsql security definer set search_path = '' as $$
declare c jsonb := public.config_para(); e public.entreno_estado; ec jsonb := c -> 'entreno';
begin
  if auth.uid() is null then raise exception 'Hace falta sesión'; end if;
  e := public.entreno_actualizar(auth.uid(), c);
  cargas := e.cargas; maximo := (ec ->> 'maximo')::int; hechos := e.hechos;
  if e.cargas >= maximo then proxima := null;
  elsif ec ->> 'modo' = 'horarios' then
    select min((d::date + h::time) at time zone 'Europe/Madrid') into proxima
      from generate_series(public.hoy_madrid(), public.hoy_madrid() + 1, interval '1 day') d,
           jsonb_array_elements_text(ec -> 'horarios') h
     where ((d::date + h::time) at time zone 'Europe/Madrid') > now();
  else proxima := e.desde + make_interval(secs => (ec ->> 'cada_horas')::numeric * 3600);
  end if;
  return next;
end $$;

create or replace function public.empezar_entreno()
returns table (id bigint, inicio text, fin text, minimo smallint, con_anuncio boolean)
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid(); c jsonb := public.config_para(); ec jsonb := c -> 'entreno';
  e public.entreno_estado; r public.entreno_retos; nuevo bigint; cada int := (c -> 'anuncios' ->> 'antes_entreno_cada')::int;
begin
  if uid is null then raise exception 'Hace falta sesión'; end if;
  if not (ec ->> 'activo')::boolean then raise exception 'El entrenamiento está desactivado'; end if;
  if (ec ->> 'requiere_diario')::boolean and (select count(*) from public.partidas p, public.dias d
        where p.usuario_id = uid and p.fecha = d.fecha and d.fecha = public.hoy_madrid() and p.terminada is not null)
        < (select coalesce(array_length(escaleras, 1), 1) from public.dias where fecha = public.hoy_madrid()) then
    raise exception 'Juega antes la escalera del día';
  end if;
  e := public.entreno_actualizar(uid, c);
  if e.cargas <= 0 then raise exception 'No te quedan escaleras de entrenamiento'; end if;
  select * into r from public.entreno_retos x
   where x.tipo in (select jsonb_array_elements_text(ec -> 'tipos'))
     and not exists (select 1 from public.entrenos t where t.usuario_id = uid and t.reto_id = x.id)
   order by random() limit 1;
  if not found then raise exception 'No quedan escaleras de entrenamiento nuevas'; end if;
  update public.entreno_estado set cargas = cargas - 1, hechos = hechos + 1,
         desde = case when cargas >= (ec ->> 'maximo')::int and ec ->> 'modo' <> 'horarios' then now() else desde end
   where usuario_id = uid;
  insert into public.entrenos (usuario_id, reto_id) values (uid, r.id) returning entrenos.id into nuevo;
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
  perform public.validar_escalera(r.inicio, r.fin, p_pasos);
  update public.entrenos set terminado = now(), pasos = p_pasos, pistas = p_pistas,
         ms = (extract(epoch from now() - empezado) * 1000)::int
   where id = p_id returning ms into res;
  return res;
end $$;

-- =====================================================================
-- Cuentas
-- =====================================================================

create or replace function public.guardar_perfil(p_usuario text, p_cp text) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); act public.perfiles;
begin
  if uid is null then raise exception 'Hace falta sesión'; end if;
  select * into act from public.perfiles where id = uid;
  if not found then
    insert into public.perfiles (id, usuario, cp) values (uid, p_usuario, p_cp);
  else
    if act.cp <> p_cp and act.cp_cambiado > public.hoy_madrid() - 30 then
      raise exception 'Solo puedes cambiar el código postal una vez al mes';
    end if;
    update public.perfiles set usuario = p_usuario,
      cp_cambiado = case when cp <> p_cp then public.hoy_madrid() else cp_cambiado end, cp = p_cp
    where id = uid;
  end if;
exception when unique_violation then
  raise exception 'Ese nombre de usuario ya existe';
end $$;

-- =====================================================================
-- Eventos y métricas
-- =====================================================================

create or replace function public.registrar_evento(p_tipo text, p_datos jsonb default '{}') returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return; end if;
  if p_tipo not in ('sesion', 'dia_inicio', 'escalera_fin', 'dia_fin', 'entreno_inicio', 'anuncio', 'registro', 'compartir') then
    raise exception 'Evento desconocido';
  end if;
  if length(p_datos::text) > 2000 then raise exception 'Evento demasiado grande'; end if;
  insert into public.eventos (usuario_id, tipo, datos) values (auth.uid(), p_tipo, p_datos);
end $$;

-- Métricas por día y variante de un experimento (o sin experimento si p_exp es null). Solo administradores.
create or replace function public.metricas(p_desde date, p_hasta date, p_exp text default null)
returns table (fecha date, variante text, usuarios bigint, sesiones bigint, sesiones_por_usuario numeric,
               dias_completados bigint, entrenos bigint, seg_escalera_diaria numeric, seg_entreno numeric,
               anuncios bigint, anuncios_por_usuario numeric, registros bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.es_admin() then raise exception 'Solo administradores'; end if;
  return query
  with ev as (
    select (e.t at time zone 'Europe/Madrid')::date f, e.usuario_id, e.tipo, e.datos,
           case when p_exp is null then 'todos' else coalesce(public.variante_de(e.usuario_id, p_exp), '-') end v
    from public.eventos e
    where e.t >= (p_desde::timestamp at time zone 'Europe/Madrid') and e.t < ((p_hasta + 1)::timestamp at time zone 'Europe/Madrid'))
  select f, v, count(distinct usuario_id), count(*) filter (where tipo = 'sesion'),
         round(count(*) filter (where tipo = 'sesion')::numeric / nullif(count(distinct usuario_id), 0), 2),
         count(*) filter (where tipo = 'dia_fin'), count(*) filter (where tipo = 'entreno_inicio'),
         round(avg((datos ->> 'ms')::numeric) filter (where tipo = 'escalera_fin' and datos ->> 'modo' = 'diario') / 1000, 1),
         round(avg((datos ->> 'ms')::numeric) filter (where tipo = 'escalera_fin' and datos ->> 'modo' = 'entreno') / 1000, 1),
         count(*) filter (where tipo = 'anuncio'),
         round(count(*) filter (where tipo = 'anuncio')::numeric / nullif(count(distinct usuario_id), 0), 2),
         count(*) filter (where tipo = 'registro')
  from ev group by f, v order by f, v;
end $$;

-- Retención: de los jugadores que aparecieron por primera vez cada día, qué % vuelve al día 1 y al 7.
create or replace function public.retencion(p_desde date, p_hasta date, p_exp text default null)
returns table (cohorte date, variante text, nuevos bigint, d1_pct numeric, d7_pct numeric)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.es_admin() then raise exception 'Solo administradores'; end if;
  return query
  with dias_u as (select distinct usuario_id, (t at time zone 'Europe/Madrid')::date f from public.eventos),
  primero as (select usuario_id, min(f) f0 from dias_u group by usuario_id)
  select p.f0, case when p_exp is null then 'todos' else coalesce(public.variante_de(p.usuario_id, p_exp), '-') end,
         count(*),
         round(100.0 * count(*) filter (where exists (select 1 from dias_u d where d.usuario_id = p.usuario_id and d.f = p.f0 + 1)) / count(*), 1),
         round(100.0 * count(*) filter (where exists (select 1 from dias_u d where d.usuario_id = p.usuario_id and d.f = p.f0 + 7)) / count(*), 1)
  from primero p where p.f0 between p_desde and p_hasta
  group by 1, 2 order by 1, 2;
end $$;

-- =====================================================================
-- Clasificación
-- =====================================================================

create or replace function public.tiempos_dia(p_fecha date)
returns table (usuario_id uuid, usuario text, provincia char(2), total_ms integer)
language sql stable security definer set search_path = '' as $$
  select p.usuario_id, pf.usuario, pf.provincia, sum(p.ms + p.penal_ms)::int
  from public.partidas p
  join public.perfiles pf on pf.id = p.usuario_id
  join public.dias d on d.fecha = p.fecha
  where p.fecha = p_fecha and p.terminada is not null and public.cuenta_confirmada(p.usuario_id)
  group by p.usuario_id, pf.usuario, pf.provincia, d.escaleras
  having count(*) = array_length(d.escaleras, 1)
$$;

-- Clasificación de provincias de un día: mediana del tiempo total. Las provincias con menos jugadores
-- que el mínimo aparecen sin puesto ("cuenta" = false) para que se vea que les faltan jugadores.
-- p_ccaa filtra por comunidad autónoma (el puesto se calcula dentro de la comunidad).
create or replace function public.clasificacion_provincias(p_fecha date, p_minimo int default null, p_ccaa text default null)
returns table (puesto bigint, provincia char(2), nombre text, ccaa text, mediana_ms integer, jugadores bigint, cuenta boolean)
language sql stable security definer set search_path = '' as $$
  with m as (select coalesce(p_minimo, (public.config_base() -> 'ranking' ->> 'minimo_jugadores')::int, 15) v),
  x as (select t.provincia, percentile_cont(0.5) within group (order by t.total_ms) med, count(*) n
        from public.tiempos_dia(p_fecha) t group by t.provincia)
  select case when x.n >= m.v then rank() over (partition by x.n >= m.v order by x.med) end,
         x.provincia, p.nombre, p.ccaa, x.med::int, x.n, x.n >= m.v
  from x join public.provincias p on p.codigo = x.provincia, m
  where p_ccaa is null or p.ccaa = p_ccaa
  order by (x.n >= m.v) desc, x.med
$$;

-- Clasificación de hoy para la web, en vivo: devuelve la copia guardada si tiene menos de
-- refresco_min minutos; si no, la recalcula. Incluye cuándo se calculó y cuándo se actualizará.
create or replace function public.clasificacion_en_vivo(p_ccaa text default null)
returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  f date := public.hoy_madrid();
  refresco int := coalesce((public.config_base() -> 'ranking' ->> 'refresco_min')::int, 5);
  c public.clasificacion_cache;
  filas jsonb;
begin
  select * into c from public.clasificacion_cache where fecha = f;
  if not found or c.calculada < now() - make_interval(mins => refresco) then
    perform pg_advisory_xact_lock(hashtext('clasificacion_en_vivo'));
    select * into c from public.clasificacion_cache where fecha = f;
    if not found or c.calculada < now() - make_interval(mins => refresco) then
      select coalesce(jsonb_agg(to_jsonb(r)), '[]') into filas from public.clasificacion_provincias(f) r;
      insert into public.clasificacion_cache values (f, now(), filas)
        on conflict (fecha) do update set calculada = excluded.calculada, datos = excluded.datos
        returning * into c;
    end if;
  end if;
  -- Filtro por comunidad: se recalcula el puesto dentro de la comunidad.
  if p_ccaa is not null then
    select coalesce(jsonb_agg(e || jsonb_build_object('puesto', case when ok then pos end) order by ok desc, med), '[]')
      into filas
      from (select e, (e ->> 'cuenta')::boolean ok, (e ->> 'mediana_ms')::int med,
                   rank() over (partition by (e ->> 'cuenta')::boolean order by (e ->> 'mediana_ms')::int) pos
            from jsonb_array_elements(c.datos) e where e ->> 'ccaa' = p_ccaa) x;
  else filas := c.datos;
  end if;
  return jsonb_build_object('fecha', f, 'calculada', c.calculada,
    'proxima', c.calculada + make_interval(mins => refresco), 'refresco_min', refresco, 'provincias', filas);
end $$;

create or replace function public.clasificacion_jugadores(p_fecha date, p_provincia char(2) default null, p_limite int default 100)
returns table (puesto bigint, usuario text, provincia char(2), total_ms integer)
language sql stable security definer set search_path = '' as $$
  select rank() over (order by t.total_ms), t.usuario, t.provincia, t.total_ms
  from public.tiempos_dia(p_fecha) t
  where p_provincia is null or t.provincia = p_provincia
  order by t.total_ms limit least(p_limite, 500)
$$;

create or replace function public.victorias(p_desde date, p_hasta date, p_minimo int default null, p_ccaa text default null)
returns table (provincia char(2), victorias bigint)
language sql stable security definer set search_path = '' as $$
  select c.provincia, count(*)
  from generate_series(greatest(p_desde, p_hasta - 62), least(p_hasta, public.hoy_madrid() - 1), interval '1 day') d,   -- máx. 2 meses
       lateral public.clasificacion_provincias(d::date, p_minimo, p_ccaa) c
  where c.puesto = 1
  group by c.provincia
  order by 2 desc
$$;

-- =====================================================================
-- Permisos de las funciones
-- =====================================================================

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.es_admin(), public.config_para(), public.empezar(smallint), public.pedir_pista(smallint),
  public.terminar(smallint, text[]), public.estado_entreno(), public.empezar_entreno(),
  public.terminar_entreno(bigint, text[], smallint), public.guardar_perfil(text, text),
  public.registrar_evento(text, jsonb), public.metricas(date, date, text), public.retencion(date, date, text)
  to authenticated;
-- clasificacion_provincias no se expone: la web usa clasificacion_en_vivo (con caché).
grant execute on function public.clasificacion_en_vivo(text),
  public.clasificacion_jugadores(date, char, int), public.victorias(date, date, int, text) to anon, authenticated;
