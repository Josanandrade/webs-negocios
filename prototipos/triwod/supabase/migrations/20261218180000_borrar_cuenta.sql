-- Borrar mi cuenta (RGPD, derecho de supresión). Lo puede pedir cualquier sesión, también la anónima:
-- borra el usuario de Auth y, en cascada, su perfil, partidas, entrenos y su fila de admins.
-- Los eventos no tienen clave ajena (se guardan aunque la sesión no tenga cuenta), así que se borran aquí.
-- La caché de clasificación solo guarda totales por territorio; se rehace sola en unos minutos.

create or replace function public.borrar_mi_cuenta() returns void
language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
begin
  if u is null then raise exception 'Sin sesión'; end if;
  delete from public.eventos where usuario_id = u;
  delete from auth.users where id = u;
end $$;

revoke all on function public.borrar_mi_cuenta() from public, anon;
grant execute on function public.borrar_mi_cuenta() to authenticated;
