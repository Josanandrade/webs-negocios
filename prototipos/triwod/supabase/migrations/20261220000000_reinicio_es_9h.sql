-- Triwod · España reinicia el reto a las 9:00 (hora de Madrid) en lugar de a las 00:00 (decisión E26).
-- Los rivales aparecen a su hora de reloj habitual dentro de la jornada, sea cual sea la hora de reinicio del país.
-- El día en curso no cambia: dia_mercado() ya resta la hora de reinicio, así que a las 10:53 del 20 sigue siendo el 20.
begin;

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
  -- Su hora habitual ± ~1 h, entre las 6:30 y las 23:30 (hora del reloj local). Si el país no reinicia a las 00:00,
  -- se cuenta dentro de la jornada: con reinicio a las 9:00, quien suele jugar a las 7:00 aparece a las 7:00 del día siguiente.
  minutos := least(23 * 60 + 30, greatest(6 * 60 + 30, p_rival.hora * 60 + round(public.azar_normal(s || ':h') * 50)::int));
  minutos := ((minutos - (extract(epoch from pa.hora_reinicio)::int / 60)) % 1440 + 1440) % 1440;
  return row(p_rival.id, p_fecha, ed, total, pts, lista, n_pistas::smallint,
             ((p_fecha + pa.hora_reinicio) + make_interval(mins => minutos)) at time zone pa.zona_horaria, now())::public.rivales_resultados;
end $$;

update public.paises set hora_reinicio = '09:00', actualizado = now() where codigo = 'ES';

commit;
