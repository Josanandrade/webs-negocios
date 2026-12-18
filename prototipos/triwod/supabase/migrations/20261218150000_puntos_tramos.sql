-- Triwod · puntos por tramos de tiempo y posición del jugador (decisión E12, 2026-12-18).
-- Cada jugador que completa las escaleras del día suma para su territorio:
--   ranking.puntos_completar (40) + por cada escalera, según su tiempo con penalizaciones:
--   menos de 60 s → 20, menos de 120 s → 10, más → ranking.puntos_resto (5). Máximo 100 y mínimo 55 con 3 escaleras.
-- Los tramos están en ranking.puntos_tramos y se editan desde el panel.
begin;

update public.config set datos = jsonb_set(jsonb_set(jsonb_set(
         datos #- '{ranking,puntos_terminar}' #- '{ranking,puntos_rapidez}',
         '{ranking,puntos_completar}', '40'),
         '{ranking,puntos_tramos}', '[{"hasta_s": 60, "puntos": 20}, {"hasta_s": 120, "puntos": 10}]'),
         '{ranking,puntos_resto}', '5')
 where id = (select max(id) from public.config);

-- Puntos de una escalera según su tiempo (ms, con penalizaciones).
create or replace function public.puntos_escalera(p_pais char(2), p_ms integer) returns integer
language sql stable security definer set search_path = '' as $$
  with r as (select public.config_pais(p_pais) -> 'ranking' c)
  select coalesce(
    (select (x ->> 'puntos')::int from r, jsonb_array_elements(coalesce(r.c -> 'puntos_tramos', '[]')) x
      where p_ms < (x ->> 'hasta_s')::int * 1000 order by (x ->> 'hasta_s')::int limit 1),
    (select coalesce((r.c ->> 'puntos_resto')::int, 5) from r))
$$;
create or replace function public.puntos_completar(p_pais char(2)) returns integer
language sql stable security definer set search_path = '' as $$
  select coalesce((public.config_pais(p_pais) -> 'ranking' ->> 'puntos_completar')::int, 40)
$$;

-- Tiempos del día, ahora también con los puntos de cada jugador.
drop function if exists public.tiempos_dia(char, text, date);
create function public.tiempos_dia(p_pais char(2), p_idioma text, p_fecha date)
returns table (usuario_id uuid, usuario text, territorio text, grupo text, total_ms integer, puntos integer)
language sql stable security definer set search_path = '' as $$
  select p.usuario_id, pf.usuario, pf.territorio, t.grupo, sum(p.ms + p.penal_ms)::int,
         public.puntos_completar(p_pais) + sum(public.puntos_escalera(p_pais, p.ms + p.penal_ms))::int
  from public.partidas p
  join public.perfiles pf on pf.id = p.usuario_id and pf.pais = p.pais
  join public.territorios t on t.pais = pf.pais and t.codigo = pf.territorio
  join public.dias d on d.pais = p.pais and d.fecha = p.fecha
  where p.pais = p_pais and p.idioma = p_idioma and p.fecha = p_fecha and p.terminada is not null
    and public.cuenta_confirmada(p.usuario_id)
  group by p.usuario_id, pf.usuario, pf.territorio, t.grupo, d.escaleras
  having count(*) = array_length(d.escaleras, 1) and bool_and(p.sospecha is null)
$$;

drop function if exists public.clasificacion_territorios(char, text, date, int, text);
create function public.clasificacion_territorios(p_pais char(2), p_idioma text, p_fecha date,
                                                 p_minimo int default null, p_grupo text default null)
returns table (puesto bigint, territorio text, nombre text, grupo text, puntos integer, jugadores bigint, mediana_ms integer)
language sql stable security definer set search_path = '' as $$
  with x as (select j.territorio, sum(j.puntos)::int pts, count(*) n, percentile_cont(0.5) within group (order by j.total_ms) med
             from public.tiempos_dia(p_pais, p_idioma, p_fecha) j
             where p_grupo is null or j.grupo = p_grupo group by j.territorio)
  select rank() over (order by x.pts desc), x.territorio, t.nombre, t.grupo, x.pts, x.n, x.med::int
  from x join public.territorios t on t.pais = p_pais and t.codigo = x.territorio
  order by x.pts desc, x.n desc, x.med
$$;

-- Clasificación individual: ahora con los puntos de cada jugador.
drop function if exists public.clasificacion_jugadores(char, text, date, text, int);
create function public.clasificacion_jugadores(p_pais char(2), p_idioma text, p_fecha date,
                                               p_territorio text default null, p_limite int default 100)
returns table (puesto bigint, usuario text, territorio text, total_ms integer, puntos integer)
language sql stable security definer set search_path = '' as $$
  select rank() over (order by t.total_ms), t.usuario, t.territorio, t.total_ms, t.puntos
  from public.tiempos_dia(p_pais, coalesce(p_idioma, public.idioma_principal(p_pais)), p_fecha) t
  where p_territorio is null or t.territorio = p_territorio
  order by t.total_ms limit least(p_limite, 500)
$$;

-- Mi posición de hoy en mi territorio y en mi país (por la suma de los tiempos). Funciona también sin cuenta
-- confirmada: entonces dice en qué puesto quedaría (se compara con las cuentas confirmadas).
create or replace function public.mi_posicion(p_pais char(2), p_idioma text, p_territorio text default null)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := auth.uid(); f date := public.dia_mercado(p_pais); d public.dias;
  mio int; pts int; n int; terr text; cuenta boolean;
  pp int; tp int; pt int; tt int;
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
  return jsonb_build_object('total_ms', mio, 'puntos', pts, 'cuenta', cuenta, 'territorio', terr,
    'pais_puesto', pp + 1, 'pais_de', tp + 1, 'terr_puesto', pt + 1, 'terr_de', tt + 1);
end $$;

revoke execute on function public.tiempos_dia(char, text, date), public.clasificacion_territorios(char, text, date, int, text),
  public.puntos_escalera(char, integer), public.puntos_completar(char) from public, anon, authenticated;
revoke execute on function public.clasificacion_jugadores(char, text, date, text, int), public.mi_posicion(char, text, text) from public, anon, authenticated;
grant execute on function public.clasificacion_jugadores(char, text, date, text, int) to anon, authenticated;
grant execute on function public.mi_posicion(char, text, text) to authenticated;

delete from public.clasificacion_cache;

commit;
