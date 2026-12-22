-- Triwod · Páginas públicas de soluciones de días ya terminados (decisión E37).
-- Solo devuelven días CERRADOS (fecha anterior al día en curso del país): el reto de hoy sigue secreto.
-- Datos agregados y anónimos: sin nombres de usuario ni identificadores.
begin;

-- Un día cerrado: escaleras, estadísticas reales y clasificación de territorios.
create or replace function public.soluciones_dia(p_pais char(2), p_fecha date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  idi text := public.idioma_principal(p_pais);
  ed text;
  d public.dias;
  esc jsonb := '[]';
  t_tipo text; i int := 0;
  r public.retos;
begin
  if p_fecha is null or p_fecha >= public.dia_mercado(p_pais) then return null; end if;
  select * into d from public.dias where pais = p_pais and fecha = p_fecha;
  if not found then return null; end if;
  select codigo into ed from public.ediciones where pais = p_pais and idioma = idi;
  foreach t_tipo in array d.escaleras loop
    select * into r from public.retos where edicion = ed and fecha = p_fecha and retos.tipo = t_tipo;
    if found then
      esc := esc || jsonb_build_object(
        'inicio', r.inicio, 'fin', r.fin, 'minimo', r.minimo,
        'completaron', (select count(*) from public.partidas p where p.pais = p_pais and p.fecha = p_fecha and p.idx = i and p.ms is not null),
        'en_minimo', (select count(*) from public.partidas p where p.pais = p_pais and p.fecha = p_fecha and p.idx = i and p.ms is not null and cardinality(p.pasos) = r.minimo),
        'sin_pistas', (select count(*) from public.partidas p where p.pais = p_pais and p.fecha = p_fecha and p.idx = i and p.ms is not null and p.pistas = 0),
        'mediana_ms', (select percentile_cont(0.5) within group (order by p.ms)::int from public.partidas p where p.pais = p_pais and p.fecha = p_fecha and p.idx = i and p.ms is not null),
        -- Caminos más usados por quienes la hicieron en el mínimo de pasos (solo palabras, sin quién).
        'caminos', coalesce((select jsonb_agg(jsonb_build_object('pasos', x.pasos, 'veces', x.n) order by x.n desc, x.pasos)
                             from (select p.pasos, count(*) n from public.partidas p
                                   where p.pais = p_pais and p.fecha = p_fecha and p.idx = i and p.ms is not null and cardinality(p.pasos) = r.minimo
                                   group by p.pasos order by count(*) desc limit 3) x), '[]'));
    end if;
    i := i + 1;
  end loop;
  return jsonb_build_object(
    'pais', p_pais, 'idioma', idi, 'fecha', p_fecha, 'escaleras', esc,
    'jugadores', (select count(distinct p.usuario_id) from public.partidas p where p.pais = p_pais and p.fecha = p_fecha),
    'completaron', (select count(*) from (select p.usuario_id from public.partidas p where p.pais = p_pais and p.fecha = p_fecha and p.ms is not null
                                          group by p.usuario_id having count(*) = cardinality(d.escaleras)) x),
    'territorios', coalesce((select jsonb_agg(jsonb_build_object('nombre', t.nombre, 'puntos', t.puntos, 'jugadores', t.jugadores) order by t.puntos desc)
                             from (select * from public.clasificacion_territorios(p_pais, idi, p_fecha) limit 5) t), '[]'),
    'anterior', (select max(x.fecha) from public.dias x where x.pais = p_pais and x.fecha < p_fecha),
    'siguiente', (select min(x.fecha) from public.dias x where x.pais = p_pais and x.fecha > p_fecha and x.fecha < public.dia_mercado(p_pais)));
end $$;

-- Lista de días cerrados (los más recientes primero) con sus escaleras y cuántos jugaron.
create or replace function public.soluciones_lista(p_pais char(2), p_limite int default 60) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('fecha', x.fecha, 'jugadores', x.jugadores, 'escaleras', x.escaleras) order by x.fecha desc), '[]')
  from (select d.fecha,
               (select count(distinct p.usuario_id) from public.partidas p where p.pais = d.pais and p.fecha = d.fecha) jugadores,
               (select jsonb_agg(jsonb_build_array(r.inicio, r.fin) order by array_position(d.escaleras, r.tipo))
                  from public.retos r join public.ediciones e on e.codigo = r.edicion and e.pais = d.pais and e.idioma = public.idioma_principal(d.pais)
                 where r.fecha = d.fecha and r.tipo = any(d.escaleras)) escaleras
        from public.dias d
        where d.pais = p_pais and d.fecha < public.dia_mercado(p_pais)
        order by d.fecha desc limit least(greatest(coalesce(p_limite, 60), 1), 1000)) x
$$;

revoke all on function public.soluciones_dia(char, date), public.soluciones_lista(char, int) from public;
grant execute on function public.soluciones_dia(char, date), public.soluciones_lista(char, int) to anon, authenticated;

commit;
