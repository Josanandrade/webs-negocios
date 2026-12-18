-- Alerta de picos de registros: territorios con muchas cuentas nuevas en las últimas 24 h comparado con su media
-- diaria de los 14 días anteriores (posibles cuentas falsas para subir un territorio). Solo administradores; el panel
-- la enseña al abrirse. No bloquea nada: es para mirarlo a mano.
create or replace function public.alertas_registros(p_minimo int default 10, p_factor numeric default 5)
returns table (pais char(2), territorio text, ultimas_24h bigint, media_dia numeric)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.es_admin() then raise exception 'Solo administradores'; end if;
  return query
  with r as (
    select p.pais, p.territorio,
           count(*) filter (where p.creado >= now() - interval '24 hours') h,
           count(*) filter (where p.creado < now() - interval '24 hours') / 14.0 m
      from public.perfiles p
     where p.creado >= now() - interval '15 days'
     group by 1, 2)
  select r.pais, r.territorio, r.h, round(r.m, 1) from r
   where r.h >= p_minimo and r.h > p_factor * r.m
   order by r.h desc;
end $$;
revoke all on function public.alertas_registros(int, numeric) from public, anon;
grant execute on function public.alertas_registros(int, numeric) to authenticated;
