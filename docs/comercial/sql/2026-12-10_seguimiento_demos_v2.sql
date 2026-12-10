-- Seguimiento de demos v2 (propuesta, 2026-12-10). NO aplicada hasta el OK de Jose.
-- Solo añade tipos de evento y una vista de informe. No borra ni cambia datos.

begin;

-- 1. Nuevos tipos de evento: section_view, click, demo_leave.
alter table public.lead_demo_events drop constraint lead_demo_events_event_type_check;
alter table public.lead_demo_events add constraint lead_demo_events_event_type_check
  check (event_type = any (array['demo_view','demo_engaged','deep_scroll','cta_click','section_view','click','demo_leave']));

drop policy public_can_insert_demo_events on public.lead_demo_events;
create policy public_can_insert_demo_events on public.lead_demo_events
  for insert to anon, authenticated
  with check (
    event_type = any (array['demo_view','demo_engaged','deep_scroll','cta_click','section_view','click','demo_leave'])
    and source = any (array['instagram','email','facebook','direct','test'])
    and char_length(session_id) between 8 and 80
    and jsonb_typeof(metadata) = 'object'
    and pg_column_size(metadata) <= 4096
  );

-- 2. Informe: una fila por visita (sesión). Solo lectura para usuarios con acceso
--    a la tabla (security_invoker); el público no puede leerla.
create or replace view public.lead_demo_visits
with (security_invoker = true) as
select
  e.lead_id,
  l.business_name,
  e.session_id,
  min(e.created_at)                                                   as started_at,
  max(e.created_at)                                                   as last_event_at,
  (array_agg(e.source order by e.created_at))[1]                      as source,
  bool_or(coalesce((e.metadata->>'owner')::boolean, false))           as owner,
  (array_agg(e.metadata->>'device'  order by e.created_at))[1]        as device,
  (array_agg(e.metadata->>'browser' order by e.created_at))[1]        as browser,
  (array_agg(e.metadata->>'os'      order by e.created_at))[1]        as os,
  max(e.metadata->>'v')                                               as script_version,
  max((e.metadata->>'active_seconds')::int)                           as active_seconds,
  max((e.metadata->>'total_seconds')::int)                            as total_seconds,
  greatest(max((e.metadata->>'max_scroll')::numeric),
           max((e.metadata->>'scroll_depth')::numeric))               as max_scroll,
  array_remove(array_agg(distinct e.metadata->>'section'), null)      as sections,
  count(*) filter (where e.event_type in ('click','cta_click'))       as clicks,
  count(*) filter (where e.event_type = 'cta_click')                  as cta_clicks,
  array_remove(array_agg(distinct case when e.event_type = 'cta_click' then e.metadata->>'label' end), null) as cta_labels
from public.lead_demo_events e
left join public.leads l on l.id = e.lead_id
group by e.lead_id, l.business_name, e.session_id;

revoke all on public.lead_demo_visits from anon;

commit;
