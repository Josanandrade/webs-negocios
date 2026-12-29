-- Triwod · E40: reto de redes sociales («reto promocional»), en www.triwod.com/reto.
-- Una escalera al día, independiente de los tres retos oficiales: no puntúa, no gasta el intento diario y se juega
-- sin registro. Cambia a medianoche (hora del país), para que el vídeo de la mañana ya apunte al reto del día.
-- El calendario se carga aparte (no está en el repositorio) y solo se puede leer hasta el día de hoy.
begin;

create table if not exists public.retos_promo (
  pais    char(2) not null references public.paises(codigo),
  fecha   date not null,
  inicio  text not null,
  fin     text not null,
  minimo  int  not null check (minimo between 2 and 8),
  creado  timestamptz not null default now(),
  primary key (pais, fecha),
  check (length(inicio) = length(fin) and inicio <> fin)
);
alter table public.retos_promo enable row level security;   -- sin políticas: solo se lee con las funciones de abajo

-- Fecha del reto promocional de hoy en el país (día natural en su zona horaria).
create or replace function public.dia_promo(p_pais char(2)) returns date
language sql stable security definer set search_path = '' as $$
  select (now() at time zone p.zona_horaria)::date from public.paises p where p.codigo = p_pais
$$;

-- Reto promocional de un día (por defecto, hoy) y los de los 6 días anteriores, para quien llega por un vídeo antiguo.
-- Nunca devuelve días futuros.
create or replace function public.reto_promo(p_pais char(2), p_fecha date default null) returns jsonb
language sql stable security definer set search_path = '' as $$
  with h as (select public.dia_promo(p_pais) hoy),
       f as (select least(coalesce(p_fecha, h.hoy), h.hoy) dia, h.hoy from h)
  select case when r.fecha is null then null else jsonb_build_object(
    'fecha', r.fecha, 'inicio', r.inicio, 'fin', r.fin, 'minimo', r.minimo, 'hoy', f.hoy,
    'recientes', coalesce((select jsonb_agg(jsonb_build_object('fecha', x.fecha, 'inicio', x.inicio, 'fin', x.fin, 'minimo', x.minimo) order by x.fecha desc)
                  from public.retos_promo x where x.pais = p_pais and x.fecha <= f.hoy and x.fecha >= f.hoy - 6 and x.fecha <> r.fecha), '[]')) end
  from f left join public.retos_promo r on r.pais = p_pais and r.fecha = f.dia
$$;

-- Para el panel: cuántos días de reto promocional quedan cargados.
create or replace function public.promo_quedan(p_pais char(2)) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.es_admin() then raise exception 'Solo administradores'; end if;
  return (select jsonb_build_object('hasta', max(fecha), 'quedan', count(*) filter (where fecha >= public.dia_promo(p_pais))) from public.retos_promo where pais = p_pais);
end $$;

-- Eventos nuevos: reto promocional (empezado, terminado, paso al reto oficial) y «Reta a un amigo».
create or replace function public.registrar_evento(p_tipo text, p_datos jsonb, p_pais char(2), p_idioma text, p_dispositivo text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return; end if;
  if p_tipo not in ('sesion', 'dia_inicio', 'escalera_fin', 'dia_fin', 'entreno_inicio', 'anuncio', 'registro', 'compartir',
                    'recuperar', 'otro_intento_inicio', 'otro_intento_fin',
                    'passkey_guardada', 'passkey_quitada', 'acceso', 'acceso_email', 'email_recuperacion',
                    'promo_inicio', 'promo_fin', 'promo_a_oficial', 'retar') then
    raise exception 'Evento desconocido';
  end if;
  if length(p_datos::text) > 2000 or length(coalesce(p_dispositivo, '')) > 64 then raise exception 'Evento demasiado grande'; end if;
  insert into public.eventos (usuario_id, pais, idioma, dispositivo, tipo, datos)
  values (auth.uid(), p_pais, p_idioma, p_dispositivo, p_tipo, coalesce(p_datos, '{}'));
end $$;

revoke all on function public.dia_promo(char), public.reto_promo(char, date), public.promo_quedan(char) from public;
grant execute on function public.dia_promo(char), public.reto_promo(char, date) to anon, authenticated;
grant execute on function public.promo_quedan(char) to authenticated;

commit;
