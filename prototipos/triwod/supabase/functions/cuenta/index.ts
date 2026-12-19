// Triwod · función «cuenta» (decisión E25).
// Supabase Auth solo deja guardar passkeys a cuentas confirmadas que no son de invitado. Esta función convierte la
// sesión de invitado del jugador (ya con perfil: nombre y provincia) en una cuenta así SIN pedirle un email: le pone
// una dirección interna que no recibe correo (<id>@sin-email.triwod.com) marcada como confirmada. Es el mismo usuario,
// así que conserva su identificador, partidas, puntos, provincia y rachas. Si después añade un email de recuperación
// (updateUser en la web), ese email sustituye al interno tras confirmarlo.
// Comprueba ella misma el token del jugador (se despliega con verify_jwt = false porque el proyecto usa las claves
// nuevas de Supabase). La clave de administración la pone Supabase en el entorno de la función: no está en el repo.
import { createClient } from 'npm:@supabase/supabase-js@2.119.2';

const ORIGENES = ['https://www.triwod.com', 'https://triwod.com'];
const cabeceras = (origen: string | null) => ({
  'Access-Control-Allow-Origin': origen && ORIGENES.includes(origen) ? origen : ORIGENES[0],
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
});
const claveAdmin = () => {
  try { const k = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}'); if (k.default) return k.default as string; } catch (_) { /* clave antigua */ }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
};

Deno.serve(async (req) => {
  const h = cabeceras(req.headers.get('Origin'));
  const res = (status: number, cuerpo: unknown) => new Response(JSON.stringify(cuerpo), { status, headers: { ...h, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h });
  if (req.method !== 'POST') return res(405, { error: 'Método no permitido' });

  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return res(401, { error: 'Falta la sesión' });
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, claveAdmin(), { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: { user }, error } = await admin.auth.getUser(token);
  if (error || !user) return res(401, { error: 'Sesión no válida' });

  let accion = '';
  try { accion = (await req.json())?.accion; } catch (_) { /* cuerpo vacío */ }
  if (accion !== 'permanente') return res(400, { error: 'Acción no válida' });

  const { data: perfil } = await admin.from('perfiles').select('id').eq('id', user.id).maybeSingle();
  if (!perfil) return res(400, { error: 'Primero crea tu perfil' });
  if (!user.is_anonymous && user.email_confirmed_at) return res(200, { ok: true, ya: true });

  const { error: e2 } = await admin.auth.admin.updateUserById(user.id, { email: `${user.id}@sin-email.triwod.com`, email_confirm: true });
  if (e2) { console.error('updateUserById', e2.message); return res(500, { error: 'No se ha podido preparar la cuenta' }); }
  return res(200, { ok: true });
});
