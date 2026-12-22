-- Triwod · E37: la lista de soluciones indica también cuántos terminaron al menos una escalera,
-- para incluir en el mapa del sitio solo los días con contenido real.
create or replace function public.soluciones_lista(p_pais char(2), p_limite int default 60) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('fecha', x.fecha, 'jugadores', x.jugadores, 'terminaron', x.terminaron, 'escaleras', x.escaleras) order by x.fecha desc), '[]')
  from (select d.fecha,
               (select count(distinct p.usuario_id) from public.partidas p where p.pais = d.pais and p.fecha = d.fecha) jugadores,
               (select count(distinct p.usuario_id) from public.partidas p where p.pais = d.pais and p.fecha = d.fecha and p.ms is not null) terminaron,
               (select jsonb_agg(jsonb_build_array(r.inicio, r.fin) order by array_position(d.escaleras, r.tipo))
                  from public.retos r join public.ediciones e on e.codigo = r.edicion and e.pais = d.pais and e.idioma = public.idioma_principal(d.pais)
                 where r.fecha = d.fecha and r.tipo = any(d.escaleras)) escaleras
        from public.dias d
        where d.pais = p_pais and d.fecha < public.dia_mercado(p_pais)
        order by d.fecha desc limit least(greatest(coalesce(p_limite, 60), 1), 1000)) x
$$;
revoke all on function public.soluciones_lista(char, int) from public;
grant execute on function public.soluciones_lista(char, int) to anon, authenticated;
