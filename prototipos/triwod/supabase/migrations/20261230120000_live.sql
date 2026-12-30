-- Triwod · E45: Triwod LIVE, modo para directos de TikTok (solo administradores).
-- Las escaleras salen de dos sitios y nunca de otro:
--   1) retos oficiales de días YA CERRADOS (fecha anterior al día en curso del país de la edición);
--   2) la reserva propia del LIVE (live_pool, generada con generador/live.py, separada del generador oficial).
-- Una escalera de la reserva que coincida (en cualquier sentido) con un reto oficial de hoy o futuro, o con un reto de
-- redes futuro, se descarta en el servidor sin enseñarla. Las escaleras nuevas que se usan quedan registradas para
-- siempre en live_usadas, y un disparador impide que luego se programen como reto oficial o reto de redes.
-- Nada de esto escribe en partidas, eventos, perfiles ni clasificaciones.
begin;

create table if not exists public.live_pool (
  id         bigint generated always as identity primary key,
  edicion    text not null references public.ediciones(codigo),
  dificultad text not null check (dificultad in ('facil', 'media', 'dificil')),
  inicio     text not null,
  fin        text not null,
  minimo     int  not null check (minimo between 2 and 8),
  usada      timestamptz,          -- primera vez que salió en un directo
  descartada timestamptz,          -- coincide con un reto oficial o de redes que aún no se ha jugado: no sale nunca
  unique (edicion, inicio, fin),
  check (length(inicio) = length(fin) and inicio <> fin)
);
create index if not exists live_pool_libre on public.live_pool (edicion, dificultad) where descartada is null;

-- Registro permanente de escaleras nuevas usadas en directos (pareja guardada en orden alfabético: a < b).
create table if not exists public.live_usadas (
  edicion text not null references public.ediciones(codigo),
  a       text not null,
  b       text not null,
  inicio  text not null,
  fin     text not null,
  minimo  int  not null,
  primera timestamptz not null default now(),
  ultima  timestamptz not null default now(),
  veces   int not null default 1,
  primary key (edicion, a, b),
  check (a < b)
);
alter table public.live_pool enable row level security;     -- sin políticas: solo las funciones de abajo
alter table public.live_usadas enable row level security;

-- ¿Coincide la pareja con un reto oficial de hoy o futuro, o con un reto de redes futuro? (en los dos sentidos)
create or replace function public.live_choca(p_edicion text, p_inicio text, p_fin text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.retos r
                  where r.edicion = p_edicion and r.fecha >= public.dia_mercado(split_part(p_edicion, '-', 2)::char(2))
                    and ((r.inicio = p_inicio and r.fin = p_fin) or (r.inicio = p_fin and r.fin = p_inicio)))
      or exists (select 1 from public.retos_promo x join public.paises p on p.codigo = x.pais
                  where p.idiomas[1] || '-' || x.pais = p_edicion and x.fecha > public.dia_promo(x.pais)
                    and ((x.inicio = p_inicio and x.fin = p_fin) or (x.inicio = p_fin and x.fin = p_inicio)))
$$;

-- Dificultad de un reto oficial pasado, con los mismos criterios que la reserva del LIVE.
create or replace function public.live_dificultad(p_letras int, p_minimo int) returns text
language sql immutable set search_path = '' as $$
  select case when p_letras = 4 and p_minimo <= 3 then 'facil'
              when p_minimo >= 5 or p_letras >= 6 or (p_letras = 5 and p_minimo >= 4) then 'dificil'
              else 'media' end
$$;

-- Siguiente escalera para el directo. p_dificultad: facil | media | dificil | aleatoria.
-- p_evitar: parejas 'inicio-fin' ya jugadas en esta sesión, para no repetir.
create or replace function public.live_siguiente(p_edicion text, p_dificultad text default 'aleatoria', p_evitar text[] default '{}')
returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  pais char(2) := split_part(p_edicion, '-', 2);
  dif text := case when p_dificultad in ('facil', 'media', 'dificil') then p_dificultad
                   else (array['facil', 'media', 'dificil'])[1 + floor(random() * 3)::int] end;
  ev text[] := coalesce(p_evitar, '{}');
  r record; x public.live_pool;
begin
  if not public.es_admin() then raise exception 'Solo administradores'; end if;
  if not exists (select 1 from public.ediciones e where e.codigo = p_edicion) then raise exception 'Edición desconocida'; end if;
  -- 1) A veces (1 de cada 3), un reto oficial de un día ya cerrado.
  if random() < 0.34 then
    select o.inicio, o.fin, o.minimo, o.fecha into r from public.retos o
     where o.edicion = p_edicion and o.fecha < public.dia_mercado(pais)
       and public.live_dificultad(length(o.fin), o.minimo) = dif
       and not (o.inicio || '-' || o.fin = any(ev)) and not (o.fin || '-' || o.inicio = any(ev))
     order by random() limit 1;
    if found then
      return jsonb_build_object('inicio', r.inicio, 'fin', r.fin, 'minimo', r.minimo, 'dificultad', dif, 'origen', 'pasado', 'fecha', r.fecha);
    end if;
  end if;
  -- 2) La reserva del LIVE: primero las que nunca han salido.
  for i in 1 .. 60 loop
    select * into x from public.live_pool p
     where p.edicion = p_edicion and p.dificultad = dif and p.descartada is null
       and not (p.inicio || '-' || p.fin = any(ev)) and not (p.fin || '-' || p.inicio = any(ev))
     order by (p.usada is not null), random() limit 1 for update skip locked;
    exit when not found;
    if public.live_choca(p_edicion, x.inicio, x.fin) then
      update public.live_pool set descartada = now() where id = x.id;
      continue;
    end if;
    update public.live_pool set usada = coalesce(usada, now()) where id = x.id;
    insert into public.live_usadas (edicion, a, b, inicio, fin, minimo)
    values (p_edicion, least(x.inicio, x.fin), greatest(x.inicio, x.fin), x.inicio, x.fin, x.minimo)
    on conflict (edicion, a, b) do update set ultima = now(), veces = public.live_usadas.veces + 1;
    return jsonb_build_object('inicio', x.inicio, 'fin', x.fin, 'minimo', x.minimo, 'dificultad', dif, 'origen', 'nueva');
  end loop;
  -- 3) Si la reserva se agotara: cualquier reto oficial cerrado de esa dificultad (aunque ya haya salido).
  select o.inicio, o.fin, o.minimo, o.fecha into r from public.retos o
   where o.edicion = p_edicion and o.fecha < public.dia_mercado(pais) and public.live_dificultad(length(o.fin), o.minimo) = dif
   order by random() limit 1;
  if found then
    return jsonb_build_object('inicio', r.inicio, 'fin', r.fin, 'minimo', r.minimo, 'dificultad', dif, 'origen', 'pasado', 'fecha', r.fecha);
  end if;
  raise exception 'No quedan escaleras para el directo';
end $$;

-- Estado de la reserva (para el panel y el propio LIVE).
create or replace function public.live_estado() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.es_admin() then raise exception 'Solo administradores'; end if;
  return jsonb_build_object(
    'reserva', coalesce((select jsonb_object_agg(edicion || ' ' || dificultad, n) from (
        select edicion, dificultad, count(*) filter (where descartada is null and usada is null) n from public.live_pool group by 1, 2) s), '{}'),
    'usadas', (select count(*) from public.live_usadas));
end $$;

-- Para quien genere el calendario oficial o el de redes: lista de escaleras del LIVE que hay que excluir.
create or replace function public.live_excluir(p_edicion text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.es_admin() then raise exception 'Solo administradores'; end if;
  return coalesce((select jsonb_agg(jsonb_build_array(u.inicio, u.fin)) from public.live_usadas u where u.edicion = p_edicion), '[]');
end $$;

-- Ninguna escalera usada en un directo puede programarse después como reto oficial ni como reto de redes.
create or replace function public.live_bloquear() returns trigger
language plpgsql security definer set search_path = '' as $$
declare ed text;
begin
  if tg_table_name = 'retos' then ed := new.edicion;
  else select p.idiomas[1] || '-' || new.pais into ed from public.paises p where p.codigo = new.pais; end if;
  if exists (select 1 from public.live_usadas u where u.edicion = ed and u.a = least(new.inicio, new.fin) and u.b = greatest(new.inicio, new.fin)) then
    raise exception 'La escalera % → % ya se usó en un directo de Triwod LIVE (%): elige otra', new.inicio, new.fin, ed;
  end if;
  return new;
end $$;
drop trigger if exists live_bloquear on public.retos;
create trigger live_bloquear before insert or update of inicio, fin on public.retos for each row execute function public.live_bloquear();
drop trigger if exists live_bloquear on public.retos_promo;
create trigger live_bloquear before insert or update of inicio, fin on public.retos_promo for each row execute function public.live_bloquear();

revoke all on function public.live_choca(text, text, text), public.live_dificultad(int, int), public.live_siguiente(text, text, text[]),
  public.live_estado(), public.live_excluir(text), public.live_bloquear() from public, anon, authenticated;
grant execute on function public.live_siguiente(text, text, text[]), public.live_estado(), public.live_excluir(text) to authenticated;
revoke all on table public.live_pool, public.live_usadas from public, anon, authenticated;

commit;
