-- Studio Nervión: crear el lead en Supabase AvanttAI (rreagxqpptjikpcktsyo) y activar el seguimiento.
-- Ejecutar en el SQL Editor. Devuelve el id que va en data-lead.
insert into public.leads (business_name, email, phone, status, source, lead_type, demo_url, demo_tracking_enabled, notes)
values (
  'Studio Nervión', '', '643043054', 'new', 'outbound', 'general',
  'https://claude-project-thread-6r4gro.webs-negocios.pages.dev/', true,
  '[Captación 2027 · Claude] 30/12/2026. IG @studionervion (+5.500 seguidores), sin web, reservas por DM. Rubios y alisado brasileño, uñas, estética avanzada. C. José Saramago 21, 41013 Sevilla. L-V 10-19, S 10-14 (comprobado por Jose). Ofrecer web + CRM. PR #70.'
)
returning id;
