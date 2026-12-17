-- La escalera del día: cuentas, partidas con cronómetro en servidor y clasificación por provincias.
--
-- Modelo de acceso: todo jugador tiene sesión de Supabase Auth. Quien no se ha registrado
-- juega como usuario ANÓNIMO (signInAnonymously). Al registrarse tras su primera partida,
-- se le añade email a ese mismo usuario (updateUser), así que la partida que acaba de jugar
-- pasa a ser suya y cuenta en cuanto confirma el email.
--
-- Las tablas no se leen ni se escriben directamente desde el navegador: RLS activado sin
-- políticas de escritura, y todo pasa por funciones SECURITY DEFINER que comprueban las reglas.
-- Las palabras del día solo se entregan al pulsar Empezar, y el tiempo lo mide el servidor.

-- ---------- Tablas ----------

create table public.retos (
  fecha   date     not null,
  idx     smallint not null check (idx between 0 and 2),
  inicio  text     not null,
  fin     text     not null,
  minimo  smallint not null check (minimo > 0),
  primary key (fecha, idx)
);

create table public.palabras (
  palabra text primary key
);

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
  fecha       date     not null,
  idx         smallint not null,
  empezada    timestamptz not null default now(),
  terminada   timestamptz,
  pasos       text[],
  pistas      smallint not null default 0,
  ms          integer,
  penal_ms    integer,
  primary key (usuario_id, fecha, idx),
  foreign key (fecha, idx) references public.retos (fecha, idx)
);
create index partidas_fecha on public.partidas (fecha) where terminada is not null;

alter table public.retos    enable row level security;
alter table public.palabras enable row level security;
alter table public.perfiles enable row level security;
alter table public.partidas enable row level security;

-- Cada usuario puede leer su propio perfil y sus propias partidas; nada más.
create policy perfil_propio  on public.perfiles for select to authenticated using (id = auth.uid());
create policy partida_propia on public.partidas for select to authenticated using (usuario_id = auth.uid() and terminada is not null);
-- palabras es pública (el navegador ya tiene el diccionario para validar al teclear).
create policy palabras_publicas on public.palabras for select to anon, authenticated using (true);
-- retos: sin política => nadie la lee directamente. Las palabras se entregan con empezar().

-- ---------- Utilidades ----------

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

-- Solo cuentan cuentas con email confirmado (no anónimas).
create or replace function public.cuenta_confirmada(uid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from auth.users u
                 where u.id = uid and u.email_confirmed_at is not null
                   and coalesce(u.is_anonymous, false) = false)
$$;

-- ---------- Juego ----------

-- Empieza (o retoma) la escalera idx de hoy y devuelve sus palabras.
-- La escalera 1 y la 2 solo se entregan si la anterior está terminada.
-- Si el jugador recarga, se devuelve la misma partida con su hora de inicio original.
create or replace function public.empezar(p_idx smallint)
returns table (inicio text, fin text, minimo smallint, empezada timestamptz)
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  f   date := public.hoy_madrid();
begin
  if uid is null then raise exception 'Hace falta sesión (anónima o con cuenta)'; end if;
  if p_idx not between 0 and 2 then raise exception 'Escalera no válida'; end if;
  if p_idx > 0 and not exists (select 1 from public.partidas p
      where p.usuario_id = uid and p.fecha = f and p.idx = p_idx - 1 and p.terminada is not null) then
    raise exception 'Termina antes la escalera anterior';
  end if;
  insert into public.partidas (usuario_id, fecha, idx) values (uid, f, p_idx)
    on conflict do nothing;
  return query
    select r.inicio, r.fin, r.minimo, p.empezada
    from public.retos r join public.partidas p on p.fecha = r.fecha and p.idx = r.idx
    where r.fecha = f and r.idx = p_idx and p.usuario_id = uid;
end $$;

-- Apunta una pista (+30 s). La pista en sí la calcula el navegador con su diccionario.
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

-- Termina la escalera: comprueba la cadena entera y calcula el tiempo con el reloj del servidor.
create or replace function public.terminar(p_idx smallint, p_pasos text[])
returns table (ms integer, penal_ms integer)
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  f   date := public.hoy_madrid();
  r   public.retos;
  p   public.partidas;
  ant text;
  w   text;
  n   int := coalesce(array_length(p_pasos, 1), 0);
begin
  select * into p from public.partidas x
   where x.usuario_id = uid and x.fecha = f and x.idx = p_idx for update;
  if not found then raise exception 'Esa escalera no está empezada'; end if;
  if p.terminada is not null then raise exception 'Esa escalera ya está terminada'; end if;
  select * into r from public.retos x where x.fecha = f and x.idx = p_idx;

  if n = 0 or n > 40 then raise exception 'Escalera no válida'; end if;
  if p_pasos[n] <> r.fin then raise exception 'La escalera no llega a la palabra final'; end if;
  if (select count(distinct x) from unnest(p_pasos) x) <> n or r.inicio = any (p_pasos) then
    raise exception 'Hay palabras repetidas';
  end if;
  ant := r.inicio;
  foreach w in array p_pasos loop
    if not public.difiere_una(ant, w) then raise exception 'Paso no válido: % → %', ant, w; end if;
    if not exists (select 1 from public.palabras x where x.palabra = w) then
      raise exception 'Palabra no válida: %', w;
    end if;
    ant := w;
  end loop;

  update public.partidas x set
    terminada = now(),
    pasos     = p_pasos,
    ms        = (extract(epoch from (now() - x.empezada)) * 1000)::int,
    penal_ms  = (greatest(0, n - r.minimo) * 10 + x.pistas * 30) * 1000
  where x.usuario_id = uid and x.fecha = f and x.idx = p_idx
  returning x.ms, x.penal_ms into ms, penal_ms;
  return next;
end $$;

-- ---------- Cuentas ----------

-- Crea o actualiza el perfil. El código postal solo se puede cambiar una vez cada 30 días.
create or replace function public.guardar_perfil(p_usuario text, p_cp text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  act public.perfiles;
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
      cp_cambiado = case when cp <> p_cp then public.hoy_madrid() else cp_cambiado end,
      cp = p_cp
    where id = uid;
  end if;
exception when unique_violation then
  raise exception 'Ese nombre de usuario ya existe';
end $$;

-- ---------- Clasificación ----------

-- Tiempo total del día de cada jugador que cuenta: cuenta confirmada, perfil y las 3 escaleras.
-- La provincia es la del perfil en el momento de consultar (el CP solo cambia una vez al mes).
create or replace function public.tiempos_dia(p_fecha date)
returns table (usuario_id uuid, usuario text, provincia char(2), total_ms integer)
language sql stable security definer set search_path = '' as $$
  select p.usuario_id, pf.usuario, pf.provincia, sum(p.ms + p.penal_ms)::int
  from public.partidas p
  join public.perfiles pf on pf.id = p.usuario_id
  where p.fecha = p_fecha and p.terminada is not null
    and public.cuenta_confirmada(p.usuario_id)
  group by p.usuario_id, pf.usuario, pf.provincia
  having count(*) = 3
$$;

-- Clasificación de provincias de un día: mediana del tiempo total, con un mínimo de jugadores.
create or replace function public.clasificacion_provincias(p_fecha date, p_minimo int default 15)
returns table (puesto bigint, provincia char(2), mediana_ms integer, jugadores bigint)
language sql stable security definer set search_path = '' as $$
  select rank() over (order by m), provincia, m::int, n
  from (select t.provincia, percentile_cont(0.5) within group (order by t.total_ms) m, count(*) n
        from public.tiempos_dia(p_fecha) t group by t.provincia) x
  where n >= p_minimo
  order by m
$$;

-- Clasificación individual del día (nacional o de una provincia).
create or replace function public.clasificacion_jugadores(p_fecha date, p_provincia char(2) default null, p_limite int default 100)
returns table (puesto bigint, usuario text, provincia char(2), total_ms integer)
language sql stable security definer set search_path = '' as $$
  select rank() over (order by t.total_ms), t.usuario, t.provincia, t.total_ms
  from public.tiempos_dia(p_fecha) t
  where p_provincia is null or t.provincia = p_provincia
  order by t.total_ms limit least(p_limite, 500)
$$;

-- Victorias por provincia entre dos fechas (semanal, mensual). Solo días ya cerrados.
create or replace function public.victorias(p_desde date, p_hasta date, p_minimo int default 15)
returns table (provincia char(2), victorias bigint)
language sql stable security definer set search_path = '' as $$
  select c.provincia, count(*)
  from generate_series(p_desde, least(p_hasta, public.hoy_madrid() - 1), interval '1 day') d,
       lateral public.clasificacion_provincias(d::date, p_minimo) c
  where c.puesto = 1
  group by c.provincia
  order by 2 desc
$$;

-- ---------- Permisos ----------

revoke all on function public.cuenta_confirmada(uuid) from public, anon, authenticated;
revoke all on function public.tiempos_dia(date) from public, anon, authenticated;
grant execute on function public.empezar(smallint), public.pedir_pista(smallint),
  public.terminar(smallint, text[]), public.guardar_perfil(text, text) to authenticated;
grant execute on function public.clasificacion_provincias(date, int),
  public.clasificacion_jugadores(date, char, int), public.victorias(date, date, int) to anon, authenticated;
