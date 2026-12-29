-- Triwod · E41: métricas de crecimiento para el panel (objetivo: 100 jugadores activos al día).
-- Todo sale de la tabla eventos (la que ya registra el juego, sin cookies ni robots) y se cuenta por persona, no por
-- partida: «jugador» = cuenta de Supabase (invitado o registrado; la misma en todas sus visitas desde ese navegador).
-- Día = día natural en hora de España. Solo administradores.
create or replace function public.metricas_crecimiento(p_dias int default 30)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare r jsonb; n int := greatest(1, least(p_dias, 120));
  desde date := (now() at time zone 'Europe/Madrid')::date - n + 1;
begin
  if not public.es_admin() then raise exception 'Solo administradores'; end if;
  with ev as (
    select (e.t at time zone 'Europe/Madrid')::date f, e.t, coalesce(e.usuario_id::text, e.dispositivo) quien, e.usuario_id, e.tipo, e.datos
    from public.eventos e where e.t >= ((desde - 7)::timestamp at time zone 'Europe/Madrid')),
  -- Canal de cada persona y día: el de su primera visita de ese día (UTM si lo trae; si no, la web de procedencia).
  canal as (
    select distinct on (f, quien) f, quien,
      case when coalesce(datos ->> 'fuente', '') <> '' then datos ->> 'fuente'
           else case
             when datos ->> 'ref' ~ '(^|\.)tiktok\.com$' then 'tiktok'
             when datos ->> 'ref' ~ '(^|\.)instagram\.com$' then 'instagram'
             when datos ->> 'ref' ~ '(^|\.)(youtube\.com|youtu\.be)$' then 'youtube'
             when datos ->> 'ref' ~ '(^|\.)(facebook\.com|fb\.com|messenger\.com)$' then 'facebook'
             when datos ->> 'ref' ~ '(^|\.)(t\.co|x\.com|twitter\.com)$' then 'x'
             when datos ->> 'ref' ~ '(^|\.)(threads\.net|threads\.com)$' then 'threads'
             when datos ->> 'ref' ~ '(^|\.)whatsapp\.(com|net)$' then 'whatsapp'
             when datos ->> 'ref' ~ '(^|\.)google\.' then 'google'
             when datos ->> 'ref' ~ '(^|\.)(bing\.com|duckduckgo\.com|search\.yahoo\.com|ecosia\.org)$' then 'otros buscadores'
             when datos ->> 'ref' ~ '(^|\.)triwod\.com$' or coalesce(datos ->> 'ref', '') = '' then '(directo)'
             else datos ->> 'ref' end end canal
    from ev where tipo = 'sesion' order by f, quien, t),
  persona as (   -- qué hizo cada persona cada día
    select f, quien, bool_or(usuario_id is not null and exists (select 1 from public.perfiles p where p.id = usuario_id)) registrado,
           bool_or(tipo = 'dia_inicio') inicia, bool_or(tipo = 'dia_fin') completa,
           bool_or(tipo = 'promo_inicio') promo_juega, bool_or(tipo = 'promo_fin') promo_resuelve,
           bool_or(tipo = 'promo_a_oficial') promo_pasa, bool_or(datos ->> 'ruta' = 'reto') promo_visita,
           min(t) filter (where tipo = 'promo_inicio') t_promo, max(t) filter (where tipo = 'dia_inicio') t_dia,
           count(*) filter (where tipo in ('compartir', 'retar')) comparte, count(*) filter (where tipo = 'retar') reta
    from ev group by f, quien),
  jug as (select f, quien from persona where inicia),
  dias as (
    select p.f,
      count(*) visitantes,
      count(*) filter (where p.inicia) jugadores,
      count(*) filter (where p.inicia and p.registrado) jugadores_registrados,
      count(*) filter (where p.inicia and not p.registrado) jugadores_invitados,
      count(*) filter (where p.completa) completan,
      count(*) filter (where p.promo_visita or p.promo_juega) promo_visitantes,
      count(*) filter (where p.promo_juega) promo_juegan,
      count(*) filter (where p.promo_resuelve) promo_resuelven,
      count(*) filter (where p.promo_juega and p.inicia and p.t_dia > p.t_promo) promo_a_oficial,
      sum(p.comparte)::int compartidos, sum(p.reta)::int retos_amigo,
      -- Retención: de los que jugaron ese día, cuántos volvieron a jugar al día siguiente / a los 7 días (null si aún no ha pasado)
      case when p.f + 1 <= (now() at time zone 'Europe/Madrid')::date then count(*) filter (where p.inicia and exists (select 1 from jug j where j.quien = p.quien and j.f = p.f + 1)) end vuelven_d1,
      case when p.f + 7 <= (now() at time zone 'Europe/Madrid')::date then count(*) filter (where p.inicia and exists (select 1 from jug j where j.quien = p.quien and j.f = p.f + 7)) end vuelven_d7
    from persona p where p.f >= desde group by p.f),
  canales as (
    select coalesce(c.canal, '(sin visita registrada)') canal, count(*) visitantes, count(*) filter (where p.inicia) jugadores, count(*) filter (where p.promo_juega) promo
    from persona p left join canal c on c.f = p.f and c.quien = p.quien where p.f >= desde group by 1)
  select jsonb_build_object(
    'calculada', now(), 'desde', desde,
    'dias', coalesce((select jsonb_agg(to_jsonb(d) order by d.f desc) from dias d), '[]'),
    'canales', coalesce((select jsonb_agg(to_jsonb(c) order by c.visitantes desc) from canales c), '[]'),
    'canales_hoy', coalesce((select jsonb_agg(to_jsonb(x) order by x.visitantes desc) from (
        select coalesce(c.canal, '(sin visita registrada)') canal, count(*) visitantes, count(*) filter (where p.inicia) jugadores
        from persona p left join canal c on c.f = p.f and c.quien = p.quien where p.f = (now() at time zone 'Europe/Madrid')::date group by 1) x), '[]'))
  into r;
  return r;
end $$;
revoke all on function public.metricas_crecimiento(int) from public, anon;
grant execute on function public.metricas_crecimiento(int) to authenticated;
