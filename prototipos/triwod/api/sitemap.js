// Triwod · Mapa del sitio para Google: portada, lista de soluciones y cada día cerrado con alguien que terminó (E37).
const SB_URL = 'https://mncfpdlkkrgnitrrhyoq.supabase.co', SB_KEY = 'sb_publishable_siUqRmPbe5Z5M0ajD0wNKg_1rffrIsO';
const WEB = 'https://www.triwod.com';
module.exports = async (req, res) => {
  let dias = [];
  try {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/soluciones_lista`, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_pais: 'ES', p_limite: 1000 }) });
    if (r.ok) dias = await r.json();
  } catch (e) { console.error(e); }
  const urls = [[WEB + '/', null], [WEB + '/reto', null], [WEB + '/soluciones', dias[0]?.fecha]]
    .concat(dias.filter(d => d.terminaron > 0).map(d => [`${WEB}/soluciones/${d.fecha}`, d.fecha]));
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.end(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, f]) => `  <url><loc>${u}</loc>${f ? `<lastmod>${f}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
};
