-- Datos del reto de ayer en España para grabar el vídeo (se ejecuta en producción, solo lectura).
-- Devuelve un único JSON: guárdalo como datos.json FUERA del repositorio (lleva las soluciones de ese día).
-- "Ayer" = el día anterior al reto en curso (el reto cambia a las 9:00, hora de Madrid).
with d as (select public.dia_mercado('ES') - 1 as f)
select jsonb_build_object(
  'fecha', d.f,
  'dia', (select to_jsonb(x) - 'pais' - 'fecha' from public.dias x where x.pais = 'ES' and x.fecha = d.f),
  'retos', (select jsonb_agg(jsonb_build_object('tipo', r.tipo, 'inicio', r.inicio, 'fin', r.fin, 'minimo', r.minimo) order by r.tipo)
            from public.retos r where r.fecha = d.f and r.edicion = 'es-ES'),
  'jugadores', coalesce((select jsonb_agg(s.j) from (
      select jsonb_build_object('territorio', pf.territorio, 'cp', pf.cp, 'partidas', jsonb_agg(jsonb_build_object(
        'idx', p.idx, 'tipo', p.tipo, 'pasos', p.pasos, 'pistas', p.pistas, 'ms', p.ms, 'penal_ms', p.penal_ms, 'sospecha', p.sospecha) order by p.idx)) j
      from public.partidas p left join public.perfiles pf on pf.id = p.usuario_id
      where p.pais = 'ES' and p.fecha = d.f and p.ms is not null group by p.usuario_id, pf.territorio, pf.cp) s), '[]'),
  -- Rivales virtuales en formato compacto: [territorio, rivales, recurrentes, objetivo, subir_desde, apagado] y [rival, total_ms, puntos, pasos, pistas].
  'rivales_dia', coalesce((select jsonb_agg(jsonb_build_array(r.territorio, r.rivales, r.recurrentes, r.objetivo, r.subir_desde, r.apagado))
            from public.rivales_dia r where r.pais = 'ES' and r.fecha = d.f), '[]'),
  'rivales_resultados', coalesce((select jsonb_agg(jsonb_build_array(r.rival, r.total_ms, r.puntos, r.pasos, r.pistas))
            from public.rivales_resultados r where r.fecha = d.f and r.edicion = 'es-ES'), '[]'),
  'config', (select c.datos from public.config c where c.id = 1),
  'pais', (select jsonb_build_object('config', p.config, 'hora_reinicio', p.hora_reinicio, 'estado', p.estado) from public.paises p where p.codigo = 'ES')
) as datos
from d;
