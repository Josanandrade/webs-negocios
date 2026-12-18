-- Eventos nuevos: «Otro intento» (repetir las escaleras del día tras un anuncio, no puntúa) y recuperar la cuenta.
create or replace function public.registrar_evento(p_tipo text, p_datos jsonb, p_pais char(2), p_idioma text, p_dispositivo text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return; end if;
  if p_tipo not in ('sesion', 'dia_inicio', 'escalera_fin', 'dia_fin', 'entreno_inicio', 'anuncio', 'registro', 'compartir',
                    'recuperar', 'otro_intento_inicio', 'otro_intento_fin') then
    raise exception 'Evento desconocido';
  end if;
  if length(p_datos::text) > 2000 or length(coalesce(p_dispositivo, '')) > 64 then raise exception 'Evento demasiado grande'; end if;
  insert into public.eventos (usuario_id, pais, idioma, dispositivo, tipo, datos)
  values (auth.uid(), p_pais, p_idioma, p_dispositivo, p_tipo, coalesce(p_datos, '{}'));
end $$;
