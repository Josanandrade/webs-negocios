-- Triwod · acceso sin contraseña (decisión E25): passkeys de Supabase Auth + email de recuperación opcional.
-- Aquí solo lo que necesita la base de datos: pasar lo jugado como invitado a la cuenta en la que se entra desde ese
-- dispositivo (con la huella/cara o con el enlace del email). La conversión del invitado en cuenta que admite
-- passkeys la hace la función Edge «cuenta» (necesita la API de administración de Auth).
begin;

-- Vale de traspaso: lo pide la sesión de invitado justo antes de entrar en la cuenta; se guarda solo su huella.
create table public.traspasos (
  huella      text primary key,
  usuario_id  uuid not null references auth.users (id) on delete cascade,
  expira      timestamptz not null default now() + interval '24 hours'
);
alter table public.traspasos enable row level security;

create or replace function public.preparar_traspaso() returns text
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); tk text;
begin
  if uid is null then raise exception 'Hace falta sesión'; end if;
  if exists (select 1 from public.perfiles where id = uid) then return null; end if;   -- ya es una cuenta: nada que pasar
  delete from public.traspasos where expira < now() or usuario_id = uid;
  tk := encode(extensions.gen_random_bytes(24), 'hex');
  insert into public.traspasos (huella, usuario_id) values (encode(sha256(convert_to(tk, 'UTF8')), 'hex'), uid);
  return tk;
end $$;

-- Pasa al usuario de la sesión (la cuenta) lo jugado por el invitado del vale: partidas de los días que la cuenta no
-- había jugado (y solo de su país), entrenamientos y eventos. Después borra el invitado. Devuelve las partidas movidas.
create or replace function public.traspasar_invitado(p_token text) returns int
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); viejo uuid; pf public.perfiles; k int := 0;
begin
  if uid is null then raise exception 'Hace falta sesión'; end if;
  delete from public.traspasos where huella = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex') and expira > now()
    returning usuario_id into viejo;
  if viejo is null or viejo = uid or exists (select 1 from public.perfiles where id = viejo) then return 0; end if;
  select * into pf from public.perfiles where id = uid;
  delete from public.partidas n where n.usuario_id = viejo
    and ((pf.pais is not null and n.pais <> pf.pais)
         or exists (select 1 from public.partidas o where o.usuario_id = uid and o.pais = n.pais and o.fecha = n.fecha));
  update public.partidas set usuario_id = uid where usuario_id = viejo;
  get diagnostics k = row_count;
  update public.entrenos set usuario_id = uid where usuario_id = viejo;
  update public.eventos set usuario_id = uid where usuario_id = viejo;
  delete from auth.users where id = viejo;
  return k;
end $$;

-- Eventos nuevos del acceso (para medir cuánta gente guarda el perfil y cómo entra).
create or replace function public.registrar_evento(p_tipo text, p_datos jsonb, p_pais char(2), p_idioma text, p_dispositivo text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return; end if;
  if p_tipo not in ('sesion', 'dia_inicio', 'escalera_fin', 'dia_fin', 'entreno_inicio', 'anuncio', 'registro', 'compartir',
                    'recuperar', 'otro_intento_inicio', 'otro_intento_fin',
                    'passkey_guardada', 'passkey_quitada', 'acceso', 'acceso_email', 'email_recuperacion') then
    raise exception 'Evento desconocido';
  end if;
  if length(p_datos::text) > 2000 or length(coalesce(p_dispositivo, '')) > 64 then raise exception 'Evento demasiado grande'; end if;
  insert into public.eventos (usuario_id, pais, idioma, dispositivo, tipo, datos)
  values (auth.uid(), p_pais, p_idioma, p_dispositivo, p_tipo, coalesce(p_datos, '{}'));
end $$;

revoke all on function public.preparar_traspaso(), public.traspasar_invitado(text) from public, anon;
grant execute on function public.preparar_traspaso(), public.traspasar_invitado(text) to authenticated;

commit;
