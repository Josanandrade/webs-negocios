-- Cuenta sin email (decisión E14): para puntuar basta con un perfil (nombre de usuario y territorio) sobre la sesión
-- anónima del dispositivo. Para no perder la cuenta al cambiar de móvil hay un código de recuperación: con el nombre
-- y el código, la cuenta (perfil, partidas, entrenos y eventos) pasa a la sesión del dispositivo nuevo.

-- 1. Puntúa cualquier cuenta con perfil (antes: solo con el email confirmado). Se conserva el nombre de la función
--    porque la usan las clasificaciones.
create or replace function public.cuenta_confirmada(uid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfiles where id = uid)
$$;

-- 2. Código de recuperación: se guarda solo su huella (sha256 con sal). Se ve una vez, al crearlo.
create table public.recuperacion (
  usuario_id  uuid primary key references auth.users (id) on delete cascade,
  sal         text not null,
  huella      text not null,
  creado      timestamptz not null default now()
);
create table public.recuperacion_intentos (
  usuario  text not null,
  t        timestamptz not null default now()
);
create index recuperacion_intentos_usuario on public.recuperacion_intentos (lower(usuario), t);
alter table public.recuperacion          enable row level security;
alter table public.recuperacion_intentos enable row level security;

create or replace function public.huella_codigo(p_sal text, p_codigo text) returns text
language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(p_sal || upper(regexp_replace(p_codigo, '[^A-Za-z0-9]', '', 'g')), 'UTF8')), 'hex')
$$;
revoke all on function public.huella_codigo(text, text) from public, anon, authenticated;

-- Crea (o renueva, invalidando el anterior) el código de la cuenta de la sesión. Formato XXXX-XXXX con letras y
-- cifras que no se confunden (sin O/0 ni I/1): 32^8 ≈ 10^12 combinaciones, y 5 intentos por hora y nombre.
create or replace function public.codigo_recuperacion() returns text
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid(); abc text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; c text := ''; s text := gen_random_uuid()::text;
begin
  if uid is null or not exists (select 1 from public.perfiles where id = uid) then raise exception 'Primero crea tu cuenta'; end if;
  for i in 1..8 loop
    c := c || substr(abc, 1 + get_byte(decode(replace(gen_random_uuid()::text, '-', ''), 'hex'), 0) % 32, 1);
  end loop;
  insert into public.recuperacion as r (usuario_id, sal, huella) values (uid, s, public.huella_codigo(s, c))
  on conflict (usuario_id) do update set sal = excluded.sal, huella = excluded.huella, creado = now();
  return substr(c, 1, 4) || '-' || substr(c, 5, 4);
end $$;
revoke all on function public.codigo_recuperacion() from public, anon;
grant execute on function public.codigo_recuperacion() to authenticated;

-- Pasa la cuenta «p_usuario» a la sesión actual si el código es correcto.
-- Devuelve: 'ok' | 'mal' (nombre o código incorrectos) | 'bloqueado' (demasiados intentos) | 'tienes_cuenta'.
-- No lanza excepciones en los fallos para que el intento quede registrado.
create or replace function public.recuperar_cuenta(p_usuario text, p_codigo text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid(); viejo uuid; r public.recuperacion;
begin
  if uid is null then raise exception 'Hace falta sesión'; end if;
  if (select count(*) from public.recuperacion_intentos
      where lower(usuario) = lower(p_usuario) and t > now() - interval '1 hour') >= 5 then return 'bloqueado'; end if;
  insert into public.recuperacion_intentos (usuario) values (left(coalesce(p_usuario, ''), 40));
  select p.id into viejo from public.perfiles p where lower(p.usuario) = lower(p_usuario);
  select * into r from public.recuperacion where usuario_id = viejo;
  if viejo is null or r is null or r.huella <> public.huella_codigo(r.sal, coalesce(p_codigo, '')) then return 'mal'; end if;
  if viejo = uid then return 'ok'; end if;
  if exists (select 1 from public.perfiles where id = uid) then return 'tienes_cuenta'; end if;

  -- Las partidas de la sesión nueva se conservan salvo los días que la cuenta ya había jugado (una por día).
  delete from public.partidas n where n.usuario_id = uid
    and exists (select 1 from public.partidas o where o.usuario_id = viejo and o.pais = n.pais and o.fecha = n.fecha);
  update public.partidas set usuario_id = uid where usuario_id = viejo;
  if exists (select 1 from public.entreno_estado where usuario_id = viejo) then
    delete from public.entreno_estado where usuario_id = uid;
    update public.entreno_estado set usuario_id = uid where usuario_id = viejo;
  end if;
  update public.entrenos set usuario_id = uid where usuario_id = viejo;
  update public.eventos set usuario_id = uid where usuario_id = viejo;
  update public.admins set usuario_id = uid where usuario_id = viejo;
  update public.recuperacion set usuario_id = uid where usuario_id = viejo;
  update public.perfiles set id = uid where id = viejo;
  delete from public.recuperacion_intentos where lower(usuario) = lower(p_usuario);
  delete from auth.users where id = viejo;   -- la sesión del dispositivo antiguo deja de valer
  return 'ok';
end $$;
revoke all on function public.recuperar_cuenta(text, text) from public, anon;
grant execute on function public.recuperar_cuenta(text, text) to authenticated;

-- 3. Las clasificaciones en caché se rehacen con la nueva regla.
delete from public.clasificacion_cache;
