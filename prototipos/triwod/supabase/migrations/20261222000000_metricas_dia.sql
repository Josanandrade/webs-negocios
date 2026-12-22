-- Métricas por día para el panel (E33): visitantes reales y qué hacen, en hora de España.
-- «Visitante» = navegador distinto (columna dispositivo). «Solo abren» = ese día no hicieron nada más que abrir la web
-- (ahí caen buscadores y vistas previas de enlaces que ejecutan JavaScript; desde E33 el juego ya no registra los bots
-- que se identifican como tales). Solo administradores.
create or replace function public.metricas_dia(p_dias int default 30)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare r jsonb; desde date := (now() at time zone 'Europe/Madrid')::date - greatest(1, least(p_dias, 365)) + 1;
begin
  if not public.es_admin() then raise exception 'Solo administradores'; end if;
  with ev as (
    select (e.t at time zone 'Europe/Madrid')::date f, extract(hour from e.t at time zone 'Europe/Madrid')::int h,
           e.pais, e.dispositivo, e.usuario_id, e.tipo, e.datos
    from public.eventos e where e.t >= (desde::timestamp at time zone 'Europe/Madrid')),
  disp as (   -- un dispositivo por día y país, con lo que hizo
    select f, pais, dispositivo, bool_and(tipo = 'sesion') solo_abre,
           bool_or(tipo = 'dia_inicio') empieza, bool_or(tipo = 'dia_fin') termina,
           bool_or(tipo = 'registro') registra, bool_or(tipo = 'entreno_inicio') entrena,
           count(*) filter (where tipo = 'compartir') comparte
    from ev group by f, pais, dispositivo),
  dias as (
    select f, pais, count(*) visitantes, count(*) filter (where solo_abre) solo_abren,
           count(*) filter (where empieza) empiezan, count(*) filter (where termina) terminan,
           count(*) filter (where registra) registros, count(*) filter (where entrena) entrenan, sum(comparte) compartidos
    from disp group by f, pais)
  select jsonb_build_object(
    'calculada', now(),
    'dias', coalesce((select jsonb_agg(to_jsonb(d) order by d.f desc, d.pais) from dias d), '[]'),
    'horas_hoy', coalesce((select jsonb_agg(jsonb_build_object('h', h, 'visitantes', n) order by h)
                           from (select h, count(distinct dispositivo) n from ev
                                 where f = (now() at time zone 'Europe/Madrid')::date group by h) x), '[]'),
    'origen_7d', coalesce((select jsonb_agg(jsonb_build_object('ref', ref, 'visitantes', n) order by n desc)
                           from (select coalesce(nullif(datos ->> 'ref', ''), '(directo)') ref, count(distinct dispositivo) n
                                 from ev where tipo = 'sesion' and f > (now() at time zone 'Europe/Madrid')::date - 7
                                 group by 1 order by 2 desc limit 15) x), '[]'))
  into r;
  return r;
end $$;
revoke all on function public.metricas_dia(int) from public, anon;
grant execute on function public.metricas_dia(int) to authenticated;
