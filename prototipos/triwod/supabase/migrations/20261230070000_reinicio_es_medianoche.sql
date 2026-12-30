-- Triwod · E42: España vuelve a cambiar de reto a las 00:00 (hora de Madrid), como el reto de redes (decisión del usuario).
-- Sustituye a E26 (reinicio a las 9:00). dia_mercado() y los rivales virtuales ya usan hora_reinicio, así que no cambia nada más.
-- Aplicado el 30-12-2026 a las 7:49 de Madrid (nadie tenía partida a medias): el 29-12 se cerró en ese momento.
-- Revertir: update public.paises set hora_reinicio = '09:00', actualizado = now() where codigo = 'ES';
update public.paises set hora_reinicio = '00:00', actualizado = now() where codigo = 'ES';
