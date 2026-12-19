-- Triwod · rivales virtuales para el lanzamiento (decisión E24).
-- Personajes del juego, marcados siempre como «Rival virtual», que aparecen en la clasificación individual de su
-- territorio mientras hay pocos jugadores reales. Viven en sus propias tablas: no son usuarios de Auth, no tienen
-- perfil, partidas ni eventos, así que no cuentan en las métricas, en la retención ni en la clasificación entre
-- territorios (tiempos_dia solo lee partidas de perfiles reales) y no generan visitas ni anuncios.
-- Sus resultados se generan una vez al día, cuando el día se congela (primera partida del país): con eso la retirada
-- se decide siempre entre jornadas y nunca a mitad de un reto.
begin;

create table public.rivales (
  id          text primary key,                 -- ES-SE-1
  pais        char(2)  not null,
  territorio  text     not null,
  orden       smallint not null check (orden between 1 and 5),   -- se retiran de mayor a menor orden
  nombre      text     not null,
  avatar      text     not null,
  nivel       smallint not null check (nivel between 1 and 5),   -- 1 tranquilo … 5 muy rápido
  hora        smallint not null check (hora between 0 and 23),   -- hora local a la que suele jugar
  lema        text,
  activo      boolean  not null default true,
  creado      timestamptz not null default now(),
  foreign key (pais, territorio) references public.territorios (pais, codigo),
  unique (pais, territorio, orden)
);

-- Cuántos rivales tiene cada territorio cada día (y por qué): estado e historial a la vez.
create table public.rivales_dia (
  pais         char(2)  not null,
  fecha        date     not null,
  territorio   text     not null,
  rivales      smallint not null,
  recurrentes  int      not null,       -- jugadores reales recurrentes del territorio ese día
  objetivo     smallint not null,       -- lo que pedía la regla (puede ser más que rivales: histéresis)
  subir_desde  date,                    -- desde cuándo la regla pide más rivales de los que hay
  apagado      boolean  not null default false,
  primary key (pais, fecha, territorio)
);

-- Historial de resultados de cada rival.
create table public.rivales_resultados (
  rival          text     not null references public.rivales on delete cascade,
  fecha          date     not null,
  edicion        text     not null,
  total_ms       integer  not null,     -- con penalizaciones, como total_ms de los jugadores
  puntos         integer  not null,     -- solo informativos: no suman para su territorio
  pasos          smallint[] not null,
  pistas         smallint not null,
  visible_desde  timestamptz not null,  -- aparece en la clasificación a «su» hora, no a las 00:00
  creado         timestamptz not null default now(),
  primary key (rival, fecha)
);
create index rivales_resultados_fecha on public.rivales_resultados (fecha);

alter table public.rivales            enable row level security;
alter table public.rivales_dia        enable row level security;
alter table public.rivales_resultados enable row level security;
create policy rivales_admin     on public.rivales            for all    to authenticated using (public.es_admin()) with check (public.es_admin());
create policy rivales_dia_admin on public.rivales_dia        for select to authenticated using (public.es_admin());
create policy rivales_res_admin on public.rivales_resultados for select to authenticated using (public.es_admin());

-- Configuración por defecto (editable en el panel; un país puede tener la suya en paises.config).
update public.config set datos = datos || jsonb_build_object('rivales', jsonb_build_object(
    'activo', true,
    'umbrales', '[{"desde": 0, "rivales": 3}, {"desde": 5, "rivales": 2}, {"desde": 10, "rivales": 1}, {"desde": 20, "rivales": 0}]'::jsonb,
    'recurrente_min_dias', 3, 'ventana_dias', 7, 'volver_tras_dias', 14, 'prob_descanso', 0.08))
 where id = (select max(id) from public.config) and not datos ? 'rivales';

-- Números al azar reproducibles (el resultado de un rival un día no cambia aunque se recalcule).
create or replace function public.azar(p_semilla text) returns double precision
language sql immutable set search_path = '' as $$
  select ('x' || substr(md5(p_semilla), 1, 8))::bit(32)::bigint / 4294967296.0
$$;
create or replace function public.azar_normal(p_semilla text) returns double precision
language sql immutable set search_path = '' as $$
  select sqrt(-2 * ln(greatest(public.azar(p_semilla || ':a'), 1e-9))) * cos(2 * pi() * public.azar(p_semilla || ':b'))
$$;

-- Rivales que corresponden a un número de jugadores recurrentes según los umbrales (el mayor «desde» que se alcanza).
create or replace function public.rivales_objetivo(c jsonb, p_recurrentes int) returns int
language sql immutable set search_path = '' as $$
  select coalesce((select (u ->> 'rivales')::int from jsonb_array_elements(coalesce(c -> 'umbrales',
           '[{"desde": 0, "rivales": 3}, {"desde": 5, "rivales": 2}, {"desde": 10, "rivales": 1}, {"desde": 20, "rivales": 0}]')) u
          where (u ->> 'desde')::int <= p_recurrentes order by (u ->> 'desde')::int desc limit 1), 0)
$$;

-- Resultado de un rival un día: tiempos coherentes con las escaleras del día (pasos mínimos y longitud de las
-- palabras) y con su nivel, con su «forma» del día y variación en cada escalera. Nunca por debajo de un mínimo humano
-- (4 s + 3 s por paso, o el doble del mínimo del antitrampas si es mayor). Puede dar pasos de más y pedir pistas, con
-- las mismas penalizaciones que un jugador.
create or replace function public.rival_resultado(p_rival public.rivales, p_fecha date) returns public.rivales_resultados
language plpgsql stable security definer set search_path = '' as $$
declare
  d public.dias; pa public.paises; ed text; c jsonb; s text := p_rival.id || ':' || p_fecha;
  s_paso  numeric := (array[24, 17, 12.5, 9.5, 7.5])[p_rival.nivel];
  p_extra numeric := (array[0.45, 0.30, 0.18, 0.10, 0.05])[p_rival.nivel];
  p_pista numeric := (array[0.25, 0.12, 0.05, 0.02, 0])[p_rival.nivel];
  forma double precision := exp(0.12 * public.azar_normal(s || ':forma'));
  min_paso numeric; r public.retos; extra int; pis int; seg double precision; ms_i int;
  total int := 0; pts int; n_pistas int := 0; lista smallint[] := '{}'; minutos int;
begin
  select * into d from public.dias where pais = p_rival.pais and fecha = p_fecha;
  select * into pa from public.paises where codigo = p_rival.pais;
  if d is null or pa is null then return null; end if;
  ed := pa.idiomas[1] || '-' || p_rival.pais;
  c := public.config_pais(p_rival.pais);
  min_paso := greatest(coalesce((c -> 'antitrampas' ->> 'ms_min_paso')::int, 0) * 2, 3000) / 1000.0;
  pts := public.puntos_completar(p_rival.pais);
  for i in 1 .. array_length(d.escaleras, 1) loop
    select * into r from public.retos x where x.edicion = ed and x.fecha = p_fecha and x.tipo = d.escaleras[i];
    if not found then return null; end if;
    extra := (public.azar(s || ':e' || i) < p_extra)::int + (public.azar(s || ':f' || i) < p_extra / 3)::int;
    pis := (public.azar(s || ':p' || i) < p_pista)::int;
    seg := (6 + (r.minimo + extra) * s_paso * (1 + 0.12 * (length(r.inicio) - 4))) * forma * exp(0.28 * public.azar_normal(s || ':t' || i));
    seg := greatest(seg, (r.minimo + extra) * min_paso + 4);
    ms_i := round(seg * 1000)::int + (extra * d.penal_paso + pis * d.penal_pista) * 1000;
    total := total + ms_i;
    pts := pts + public.puntos_escalera(p_rival.pais, ms_i);
    lista := lista || (r.minimo + extra)::smallint;
    n_pistas := n_pistas + pis;
  end loop;
  -- Su hora habitual ± ~1 h, entre las 6:30 y las 23:30 del día (hora local, contando desde el reinicio).
  minutos := least(23 * 60 + 30, greatest(6 * 60 + 30, p_rival.hora * 60 + round(public.azar_normal(s || ':h') * 50)::int));
  return row(p_rival.id, p_fecha, ed, total, pts, lista, n_pistas::smallint,
             ((p_fecha + pa.hora_reinicio) + make_interval(mins => minutos)) at time zone pa.zona_horaria, now())::public.rivales_resultados;
end $$;

-- Decide cuántos rivales tiene hoy cada territorio y genera sus resultados. Se llama una vez por país y día, al
-- congelarse el día. Jugador recurrente: completó al menos recurrente_min_dias retos diarios en los ventana_dias
-- anteriores (sin contar hoy). Histéresis: retirar es inmediato; volver a poner rivales exige que la regla lo pida
-- volver_tras_dias seguidos (0 = no vuelven nunca solos), para que no entren y salgan por una caída puntual.
create or replace function public.rivales_preparar(p_pais char(2), p_fecha date) returns int
language plpgsql security definer set search_path = '' as $$
declare
  c jsonb := coalesce(public.config_pais(p_pais) -> 'rivales', '{}');
  encendido boolean := coalesce((c ->> 'activo')::boolean, true);
  ventana int := coalesce((c ->> 'ventana_dias')::int, 7);
  min_dias int := coalesce((c ->> 'recurrente_min_dias')::int, 3);
  volver int := coalesce((c ->> 'volver_tras_dias')::int, 14);
  descanso numeric := coalesce((c ->> 'prob_descanso')::numeric, 0.08);
  t record; prev public.rivales_dia; obj int; nuevo int; subir date; rv public.rivales; res public.rivales_resultados; k int := 0;
begin
  perform pg_advisory_xact_lock(hashtext('rivales_preparar:' || p_pais));
  if exists (select 1 from public.rivales_dia where pais = p_pais and fecha = p_fecha) then return 0; end if;
  for t in
    with completos as (
      select pf.territorio, p.usuario_id, p.fecha
      from public.partidas p
      join public.perfiles pf on pf.id = p.usuario_id and pf.pais = p.pais
      join public.dias d on d.pais = p.pais and d.fecha = p.fecha
      where p.pais = p_pais and p.fecha >= p_fecha - ventana and p.fecha < p_fecha and p.terminada is not null and p.sospecha is null
      group by pf.territorio, p.usuario_id, p.fecha, d.escaleras
      having count(*) = array_length(d.escaleras, 1)),
    rec as (select x.territorio, count(*)::int n
            from (select territorio, usuario_id from completos group by 1, 2 having count(*) >= min_dias) x group by 1)
    select r.territorio, count(*)::int maximo, coalesce(max(rec.n), 0)::int recurrentes
    from public.rivales r left join rec on rec.territorio = r.territorio
    where r.pais = p_pais and r.activo
    group by r.territorio
  loop
    obj := case when encendido then least(t.maximo, public.rivales_objetivo(c, t.recurrentes)) else 0 end;
    select * into prev from public.rivales_dia x where x.pais = p_pais and x.territorio = t.territorio and x.fecha < p_fecha
      order by x.fecha desc limit 1;
    subir := null;
    if prev is null or prev.apagado or obj <= prev.rivales then nuevo := obj;
    else
      subir := coalesce(prev.subir_desde, p_fecha);
      if volver > 0 and p_fecha - subir >= volver then nuevo := obj; subir := null; else nuevo := prev.rivales; end if;
    end if;
    insert into public.rivales_dia (pais, fecha, territorio, rivales, recurrentes, objetivo, subir_desde, apagado)
      values (p_pais, p_fecha, t.territorio, nuevo, t.recurrentes, obj, subir, not encendido);
    for rv in select * from public.rivales x where x.pais = p_pais and x.territorio = t.territorio and x.activo and x.orden <= nuevo loop
      continue when public.azar(rv.id || ':' || p_fecha || ':descansa') < descanso;   -- algún día no juegan
      res := public.rival_resultado(rv, p_fecha);
      if res is not null then insert into public.rivales_resultados select res.* on conflict do nothing; k := k + 1; end if;
    end loop;
  end loop;
  return k;
end $$;

-- El día se congela con la primera partida del país: en ese momento se preparan sus rivales. Un fallo aquí nunca
-- impide jugar.
create or replace function public.dia_de_hoy(p_pais char(2)) returns public.dias
language plpgsql security definer set search_path = '' as $$
declare d public.dias; c jsonb := public.config_pais(p_pais); f date := public.dia_mercado(p_pais); nuevo boolean;
begin
  perform public.pais_jugable(p_pais);
  insert into public.dias (pais, fecha, escaleras, penal_paso, penal_pista)
  values (p_pais, f, array(select jsonb_array_elements_text(c -> 'escaleras')), (c ->> 'penal_paso')::int, (c ->> 'penal_pista')::int)
  on conflict do nothing
  returning true into nuevo;
  if nuevo then
    begin perform public.rivales_preparar(p_pais, f);
    exception when others then raise warning 'rivales_preparar(%, %): %', p_pais, f, sqlerrm; end;
  end if;
  select * into d from public.dias where pais = p_pais and fecha = f;
  return d;
end $$;

-- Clasificación individual: en la de un territorio salen también sus rivales virtuales (ya visibles), marcados.
drop function if exists public.clasificacion_jugadores(char, text, date, text, int);
create function public.clasificacion_jugadores(p_pais char(2), p_idioma text, p_fecha date,
                                               p_territorio text default null, p_limite int default 100)
returns table (puesto bigint, usuario text, territorio text, total_ms integer, puntos integer, rival boolean, avatar text, lema text)
language sql stable security definer set search_path = '' as $$
  with idi as (select coalesce(p_idioma, public.idioma_principal(p_pais)) v),
  todos as (
    select t.usuario, t.territorio, t.total_ms, t.puntos, false rival, null::text avatar, null::text lema
    from idi, public.tiempos_dia(p_pais, idi.v, p_fecha) t
    where p_territorio is null or t.territorio = p_territorio
    union all
    select r.nombre, r.territorio, x.total_ms, x.puntos, true, r.avatar, r.lema
    from idi, public.rivales_resultados x join public.rivales r on r.id = x.rival
    where p_territorio is not null and r.pais = p_pais and r.territorio = p_territorio and x.fecha = p_fecha
      and x.edicion = idi.v || '-' || p_pais and x.visible_desde <= now())
  select rank() over (order by total_ms), usuario, territorio, total_ms, puntos, rival, avatar, lema
  from todos order by total_ms limit least(p_limite, 500)
$$;

-- Mi posición: en mi territorio cuento también los rivales ya visibles (salen en esa clasificación); en el país, no.
create or replace function public.mi_posicion(p_pais char(2), p_idioma text, p_territorio text default null)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := auth.uid(); f date := public.dia_mercado(p_pais); d public.dias;
  mio int; pts int; n int; terr text; cuenta boolean;
  pp int; tp int; pt int; tt int; rp int; rt int;
begin
  if uid is null then return null; end if;
  select * into d from public.dias where pais = p_pais and fecha = f;
  select sum(p.ms + p.penal_ms)::int, count(*), public.puntos_completar(p_pais) + sum(public.puntos_escalera(p_pais, p.ms + p.penal_ms))::int
    into mio, n, pts
    from public.partidas p where p.usuario_id = uid and p.pais = p_pais and p.fecha = f and p.terminada is not null and p.sospecha is null;
  if n is null or n < coalesce(array_length(d.escaleras, 1), 3) then return null; end if;
  select coalesce(pf.territorio, p_territorio) into terr from (select 1) x left join public.perfiles pf on pf.id = uid and pf.pais = p_pais;
  terr := coalesce(terr, p_territorio);
  cuenta := public.cuenta_confirmada(uid) and exists (select 1 from public.perfiles where id = uid and pais = p_pais);
  select count(*) filter (where t.total_ms < mio), count(*) filter (where t.usuario_id <> uid),
         count(*) filter (where t.total_ms < mio and t.territorio = terr), count(*) filter (where t.usuario_id <> uid and t.territorio = terr)
    into pp, tp, pt, tt
    from public.tiempos_dia(p_pais, p_idioma, f) t;
  select count(*) filter (where x.total_ms < mio), count(*) into rp, rt
    from public.rivales_resultados x join public.rivales r on r.id = x.rival
    where r.pais = p_pais and r.territorio = terr and x.fecha = f and x.edicion = p_idioma || '-' || p_pais and x.visible_desde <= now();
  return jsonb_build_object('total_ms', mio, 'puntos', pts, 'cuenta', cuenta, 'territorio', terr,
    'pais_puesto', pp + 1, 'pais_de', tp + 1, 'terr_puesto', pt + rp + 1, 'terr_de', tt + rt + 1, 'terr_rivales', rt);
end $$;

-- Panel: estado de los rivales de un país (último día calculado de cada territorio).
create or replace function public.rivales_estado(p_pais char(2))
returns table (territorio text, nombre text, fecha date, rivales smallint, objetivo smallint, recurrentes int, subir_desde date, apagado boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.es_admin() then raise exception 'Solo administradores'; end if;
  return query
    select distinct on (x.territorio) x.territorio, t.nombre, x.fecha, x.rivales, x.objetivo, x.recurrentes, x.subir_desde, x.apagado
    from public.rivales_dia x join public.territorios t on t.pais = x.pais and t.codigo = x.territorio
    where x.pais = p_pais order by x.territorio, x.fecha desc;
end $$;

-- Los experimentos A/B tampoco pueden tocar los rivales (afectan a la clasificación).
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
      c := public.jsonb_fundir(c, coalesce(cambios, '{}') - 'escaleras' - 'penal_paso' - 'penal_pista' - 'ranking' - 'antitrampas' - 'rivales');
      asign := asign || jsonb_build_object(e.id, nombre);
    end loop;
  end if;
  return c || jsonb_build_object('variantes', asign, 'dia', public.dia_mercado(p_pais), 'proximo_reinicio', public.proximo_reinicio(p_pais));
end $$;

revoke execute on function public.azar(text), public.azar_normal(text), public.rivales_objetivo(jsonb, int),
  public.rival_resultado(public.rivales, date), public.rivales_preparar(char, date), public.dia_de_hoy(char),
  public.clasificacion_jugadores(char, text, date, text, int), public.mi_posicion(char, text, text), public.rivales_estado(char),
  public.config_para(char) from public, anon, authenticated;
grant execute on function public.clasificacion_jugadores(char, text, date, text, int) to anon, authenticated;
grant execute on function public.config_para(char), public.mi_posicion(char, text, text), public.rivales_estado(char) to authenticated;

commit;
