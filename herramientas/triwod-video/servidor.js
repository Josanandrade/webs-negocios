// Servidor de Supabase simulado para grabar vídeos: la web publicada (www.triwod.com) habla con un PostgreSQL local
// con el mismo esquema que producción (auth + PostgREST mínimos). Nada de lo que pasa aquí llega a la base real.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { Pool } = require('pg');
const db = new Pool({ host: '127.0.0.1', user: 'postgres', password: 'pruebas', database: 'esc' });
const WEB = path.join(__dirname, '../../prototipos/triwod/');
const SB = fs.readFileSync(path.join(__dirname, 'sb.mjs'));
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = uid => b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ sub: uid, role: 'authenticated', exp: Math.floor(Date.now() / 1000) + 3600, aud: 'authenticated' }) + '.x';
const ESCALARES = { live_siguiente: 1, live_estado: 1, live_excluir: 1, config_para: 1, pedir_pista: 1, guardar_perfil: 1, clasificacion_en_vivo: 1, mi_posicion: 1, es_admin: 1, codigo_recuperacion: 1, recuperar_cuenta: 1, terminar_entreno: 1, preparar_traspaso: 1, traspasar_invitado: 1, registrar_evento: 0, reto_promo: 1, promo_quedan: 1, metricas_dia: 1, metricas_crecimiento: 1 };
const llamadas = []; let PK_OFF = false;
// Passkeys simuladas (como GoTrue): credenciales en memoria; la firma no se comprueba (eso lo hace Supabase).
const PK = new Map();   // id de credencial → { id, uid, friendly_name, created_at, last_used_at }
const RETOS_PK = new Map();
const sesion = async uid => ({ access_token: jwt(uid), token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: 'r' + uid, user: await usuario(uid) });
const azar64 = () => crypto.randomBytes(32).toString('base64url');

async function sql(uid, q, args = []) {
  const c = await db.connect();
  try { await c.query('begin'); await c.query("select set_config('test.uid', $1, true)", [uid || '']); const r = await c.query(q, args); await c.query('commit'); return r.rows; }
  catch (e) { await c.query('rollback'); throw e; } finally { c.release(); }
}
async function usuario(uid) {
  const [u] = await sql(null, 'select id, email, new_email, email_confirmed_at, is_anonymous from auth.users where id = $1', [uid]);
  return { id: u.id, aud: 'authenticated', role: 'authenticated', email: u.email || '', new_email: u.new_email || undefined,
           email_confirmed_at: u.email_confirmed_at, is_anonymous: u.is_anonymous, app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() };
}
async function api(route) {
  const req = route.request(), url = new URL(req.url()), m = req.method();
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': req.headers()['access-control-request-headers'] || '*', 'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS', 'access-control-expose-headers': '*' };
  if (m === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
  const json = (status, body) => route.fulfill({ status, headers: { ...cors, 'content-type': 'application/json' }, body: body === undefined ? '' : JSON.stringify(body) });
  const tok = (req.headers()['authorization'] || '').replace('Bearer ', '');
  let uid = null; try { uid = JSON.parse(Buffer.from(tok.split('.')[1], 'base64url')).sub || null; } catch (e) {}
  const p = url.pathname;
  try {
    if (p === '/auth/v1/signup') {
      uid = crypto.randomUUID(); await sql(null, 'insert into auth.users (id, is_anonymous) values ($1, true)', [uid]);
      return json(200, { access_token: jwt(uid), token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: 'r' + uid, user: await usuario(uid) });
    }
    if (p === '/auth/v1/user' && m === 'GET') return json(200, await usuario(uid));
    if (p === '/auth/v1/user' && m === 'PUT') {
      const { email } = JSON.parse(req.postData() || '{}');
      const [x] = await sql(null, 'select 1 from auth.users where email = $1 and id <> $2', [email, uid]);
      if (x) return json(422, { code: 'email_exists', msg: 'A user with this email address has already been registered', error_code: 'email_exists' });
      await sql(null, 'update auth.users set new_email = $2 where id = $1', [uid, email]); llamadas.push('updateUser ' + email + ' ' + url.searchParams.get('redirect_to'));
      return json(200, await usuario(uid));
    }
    if (p === '/auth/v1/logout') return json(204);
    if (p === '/auth/v1/token') { const { refresh_token } = JSON.parse(req.postData() || '{}'); llamadas.push('refresh'); return json(200, await sesion(String(refresh_token).slice(1))); }
    if (PK_OFF && p.startsWith('/auth/v1/passkeys')) return json(404, { code: 404, error_code: 'passkey_disabled', msg: 'Passkeys are disabled' });
    if (p === '/auth/v1/passkeys/registration/options') {
      const u = await usuario(uid); if (u.is_anonymous) return json(422, { code: 'anonymous_provider_disabled', error_code: 'anonymous_provider_disabled', msg: 'Anonymous users cannot register passkeys' });
      const id = crypto.randomUUID(); RETOS_PK.set(id, uid); llamadas.push('pk_reg_options');
      return json(200, { challenge_id: id, options: { challenge: azar64(), rp: { id: 'escalera.test', name: 'Triwod' }, user: { id: Buffer.from(uid).toString('base64url'), name: u.email, displayName: u.email },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { residentKey: 'required', userVerification: 'required' }, timeout: 60000, attestation: 'none',
        excludeCredentials: [...PK.values()].filter(x => x.uid === uid).map(x => ({ type: 'public-key', id: x.id })) } });
    }
    if (p === '/auth/v1/passkeys/registration/verify') {
      const b = JSON.parse(req.postData() || '{}'); if (RETOS_PK.get(b.challenge_id) !== uid) return json(400, { code: 'webauthn_challenge_not_found', error_code: 'webauthn_challenge_not_found', msg: 'challenge' });
      RETOS_PK.delete(b.challenge_id); if (PK.has(b.credential.id)) return json(422, { code: 'webauthn_credential_exists', error_code: 'webauthn_credential_exists', msg: 'exists' });
      const x = { id: b.credential.id, pid: crypto.randomUUID(), uid, friendly_name: 'Chrome en Android ' + (PK.size + 1), created_at: new Date().toISOString() }; PK.set(x.id, x); llamadas.push('pk_reg_verify');
      return json(200, { id: x.pid, friendly_name: x.friendly_name, created_at: x.created_at });
    }
    if (p === '/auth/v1/passkeys/authentication/options') { const id = crypto.randomUUID(); RETOS_PK.set(id, 'auth'); return json(200, { challenge_id: id, options: { challenge: azar64(), rpId: 'escalera.test', userVerification: 'required', timeout: 60000, allowCredentials: [] } }); }
    if (p === '/auth/v1/passkeys/authentication/verify') {
      const b = JSON.parse(req.postData() || '{}'), x = PK.get(b.credential?.id); llamadas.push('pk_auth_verify');
      if (!RETOS_PK.delete(b.challenge_id)) return json(400, { code: 'webauthn_challenge_not_found', error_code: 'webauthn_challenge_not_found', msg: 'challenge' });
      if (!x) return json(400, { code: 'webauthn_credential_not_found', error_code: 'webauthn_credential_not_found', msg: 'not found' });
      x.last_used_at = new Date().toISOString(); return json(200, await sesion(x.uid));
    }
    if (p === '/auth/v1/passkeys' && m === 'GET') return json(200, [...PK.values()].filter(x => x.uid === uid).map(x => ({ id: x.pid, friendly_name: x.friendly_name, created_at: x.created_at, last_used_at: x.last_used_at })));
    if (p.startsWith('/auth/v1/passkeys/') && m === 'DELETE') { const pid = p.split('/').pop(); for (const [k, x] of PK) if (x.pid === pid && x.uid === uid) PK.delete(k); llamadas.push('pk_delete'); return json(204); }
    if (p === '/functions/v1/cuenta') {
      llamadas.push('fn_cuenta ' + req.postData());
      if (!(await sql(null, 'select 1 from public.perfiles where id = $1', [uid])).length) return json(400, { error: 'Primero crea tu perfil' });
      await sql(null, "update auth.users set email = id || '@sin-email.triwod.com', email_confirmed_at = now(), is_anonymous = false where id = $1 and (is_anonymous or email_confirmed_at is null)", [uid]);
      return json(200, { ok: true });
    }
    if (p === '/auth/v1/otp') { llamadas.push('otp ' + req.postData()); return json(200, {}); }
    if (p === '/rest/v1/paises' && m === 'GET' && url.searchParams.get('select') === 'codigo,estado,hora_reinicio') return json(200, await sql(uid, "select codigo, estado, hora_reinicio from public.paises where estado <> 'oculto'"));
    if (p === '/rest/v1/partidas' && m === 'GET') { const sp = url.searchParams; return json(200, await sql(uid, 'select idx, tipo, pasos, pistas, ms, penal_ms, sospecha from public.partidas where usuario_id = $1 and terminada is not null and pais = $2 and fecha = $3 order by idx', [uid, sp.get('pais').slice(3), sp.get('fecha').slice(3)])); }
    if (p === '/rest/v1/perfiles') return json(200, await sql(uid, 'select usuario, pais, territorio, cp, idioma, creado from public.perfiles where id = $1', [uid]));
    // Tablas del panel (config, paises, experimentos): select / insert / upsert / update / delete mínimos.
    const tabla = (p.match(/^\/rest\/v1\/(config|paises|experimentos)$/) || [])[1];
    if (tabla) {
      const sp = url.searchParams, filtros = [], vals = [];
      for (const [k, v] of sp) { if (['select', 'order', 'limit', 'on_conflict', 'columns'].includes(k)) continue;
        const m = v.match(/^(eq|in)\.(.*)$/); if (!m) continue;
        if (m[1] === 'eq') { vals.push(m[2]); filtros.push(`${k} = $${vals.length}`); }
        else { const xs = m[2].replace(/^\(|\)$/g, '').split(','); vals.push(xs); filtros.push(`${k} = any($${vals.length})`); } }
      const donde = filtros.length ? ' where ' + filtros.join(' and ') : '';
      if (m === 'GET') {
        const cols = sp.get('select') || '*', ord = sp.get('order') ? ' order by ' + sp.get('order').replace(/\.(asc|desc)/, ' $1') : '', lim = sp.get('limit') ? ' limit ' + (+sp.get('limit')) : '';
        return json(200, (await sql(uid, `select coalesce(jsonb_agg(to_jsonb(x)), '[]') j from (select ${cols} from public.${tabla}${donde}${ord}${lim}) x`, vals))[0].j);
      }
      const body = JSON.parse(req.postData() || 'null'), filas = Array.isArray(body) ? body : [body];
      if (m === 'POST') { const upsert = /merge-duplicates/.test(req.headers()['prefer'] || '');
        for (const f of filas) { const ks = Object.keys(f); await sql(uid, `insert into public.${tabla} (${ks.join(',')}) select ${ks.map(k => k).join(',')} from jsonb_populate_record(null::public.${tabla}, $1)` + (upsert ? ` on conflict (id) do update set ${ks.filter(k => k !== 'id').map(k => `${k} = excluded.${k}`).join(', ')}` : ''), [JSON.stringify(f)]); }
        llamadas.push(tabla + ':' + (upsert ? 'upsert' : 'insert')); return json(201); }
      if (m === 'PATCH') { const ks = Object.keys(body); await sql(uid, `update public.${tabla} t set ${ks.map(k => `${k} = r.${k}`).join(', ')} from jsonb_populate_record(null::public.${tabla}, $${vals.length + 1}) r${donde.replace(/ (\w+) = /g, ' t.$1 = ')}`, [...vals, JSON.stringify(body)]); llamadas.push(tabla + ':update'); return json(204); }
      if (m === 'DELETE') { await sql(uid, `delete from public.${tabla}${donde}`, vals); llamadas.push(tabla + ':delete'); return json(204); }
    }
    if (p.startsWith('/rest/v1/rpc/')) {
      const fn = p.slice(13), args = JSON.parse(req.postData() || '{}'), ks = Object.keys(args);
      const call = `public.${fn}(${ks.map((k, i) => `${k} => $${i + 1}`).join(', ')})`;
      const vals = ks.map(k => args[k] !== null && typeof args[k] === 'object' && !Array.isArray(args[k]) ? JSON.stringify(args[k]) : args[k]);
      llamadas.push(fn + ' ' + JSON.stringify(args).slice(0, 80));
      if (ESCALARES[fn] === 0) { await sql(uid, `select ${call}`, vals); return json(200, null); }
      const q = ESCALARES[fn] ? `select to_jsonb(${call}) j` : `select coalesce(jsonb_agg(to_jsonb(r)), '[]') j from ${call} r`;
      return json(200, (await sql(uid, q, vals))[0].j);
    }
    return json(404, { message: 'no simulado: ' + m + ' ' + p });
  } catch (e) { return json(400, { code: e.code, message: e.message, details: null, hint: null }); }
}

// Palabras de todas las ediciones (la web las pide por país a palabras/<edición>.<huella>.json).
const EDS = fs.readdirSync(WEB + 'palabras').map(f => [f.split('.')[0], JSON.parse(fs.readFileSync(WEB + 'palabras/' + f, 'utf8'))]);
const ABC = { es: 'abcdefghijklmnñopqrstuvwxyz' };
function camino(ini, fin, ed) {
  for (const [id, d] of EDS) { if (ed && id !== ed) continue; const S = new Set(d.palabras[String(fin.length)].split(' ')); if (!S.has(ini) || !S.has(fin)) continue;
    const abc = ABC[id.split('-')[0]] || 'abcdefghijklmnopqrstuvwxyz', vec = x => { const o = []; for (let k = 0; k < x.length; k++) for (const c of abc) { const y = x.slice(0, k) + c + x.slice(k + 1); if (y !== x && S.has(y)) o.push(y); } return o; };
    const dist = new Map([[fin, 0]]), q = [fin]; while (q.length) { const x = q.shift(); for (const y of vec(x)) if (!dist.has(y)) { dist.set(y, dist.get(x) + 1); q.push(y); } }
    if (!dist.has(ini)) continue; const sol = []; let x = ini; while (x !== fin) { x = vec(x).find(y => dist.get(y) === dist.get(x) - 1); sol.push(x); } return sol; }
  return [];
}

module.exports = { db, sql, api, camino, SB, sesion };
