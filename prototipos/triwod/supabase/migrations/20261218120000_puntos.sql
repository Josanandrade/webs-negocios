-- Triwod · clasificación de territorios por PUNTOS (decisión E11, 2026-12-18).
-- Cada jugador que termina las escaleras del día suma puntos para su territorio:
--   ranking.puntos_terminar (50) por terminar + hasta ranking.puntos_rapidez (50) según su rapidez frente a todo el país
--   (el más rápido del país suma 100, el más lento 50). Gana el territorio que más puntos suma: cuantos más jugadores,
--   más opciones. Sin mínimo de jugadores.
begin;

-- Configuración: fuera el mínimo de jugadores, dentro los puntos (editables desde el panel).
update public.config set datos = jsonb_set(jsonb_set(datos #- '{ranking,minimo_jugadores}',
         '{ranking,puntos_terminar}', '50'), '{ranking,puntos_rapidez}', '50')
 where id = (select max(id) from public.config);
update public.paises set config = config #- '{ranking,minimo_jugadores}' where config ? 'ranking';

drop function if exists public.clasificacion_territorios(char, text, date, int, text);
-- p_minimo se mantiene en la firma (la usa victorias) pero ya no se aplica.
create function public.clasificacion_territorios(p_pais char(2), p_idioma text, p_fecha date,
                                                 p_minimo int default null, p_grupo text default null)
returns table (puesto bigint, territorio text, nombre text, grupo text, puntos integer, jugadores bigint, mediana_ms integer)
language sql stable security definer set search_path = '' as $$
  with c as (select coalesce((public.config_pais(p_pais) -> 'ranking' ->> 'puntos_terminar')::int, 50) base,
                    coalesce((public.config_pais(p_pais) -> 'ranking' ->> 'puntos_rapidez')::int, 50) rapidez),
  j as (select t.territorio, t.grupo, t.total_ms,
               c.base + round(c.rapidez * (1 - percent_rank() over (order by t.total_ms)))::int pts
        from public.tiempos_dia(p_pais, p_idioma, p_fecha) t, c),
  x as (select j.territorio, sum(j.pts)::int pts, count(*) n, percentile_cont(0.5) within group (order by j.total_ms) med
        from j where p_grupo is null or j.grupo = p_grupo group by j.territorio)
  select rank() over (order by x.pts desc), x.territorio, t.nombre, t.grupo, x.pts, x.n, x.med::int
  from x join public.territorios t on t.pais = p_pais and t.codigo = x.territorio
  order by x.pts desc, x.n desc, x.med
$$;
revoke execute on function public.clasificacion_territorios(char, text, date, int, text) from public, anon, authenticated;

-- La que ve la web: misma caché; con filtro de agrupación, el puesto se recalcula dentro de ella (los puntos de cada
-- jugador siguen siendo los de todo el país).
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
    select coalesce(jsonb_agg(e || jsonb_build_object('puesto', pos) order by pos), '[]') into filas
      from (select e, rank() over (order by (e ->> 'puntos')::int desc) pos
            from jsonb_array_elements(c.datos) e where e ->> 'grupo' = p_grupo) x;
  else filas := c.datos;
  end if;
  return jsonb_build_object('pais', p_pais, 'idioma', idi, 'fecha', f, 'calculada', c.calculada,
    'proxima', c.calculada + make_interval(mins => refresco), 'refresco_min', refresco, 'territorios', filas);
end $$;

-- Las copias guardadas tienen el formato anterior (mediana): se recalculan.
delete from public.clasificacion_cache;

commit;
