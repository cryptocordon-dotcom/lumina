/* Приём заявок с сайта и отправка в Telegram. Токен бота хранится
   в секретах Cloudflare и не попадает на сайт.
   Подключение: node worker/connect.mjs
   Секреты: BOT_TOKEN, CHAT_ID. Адреса сайта: ORIGINS в wrangler.toml. */
export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allowed = (env.ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean).includes(origin);
    const cors = { 'Vary': 'Origin', ...(allowed && { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST' }) };
    const reply = (status, ok) => new Response(JSON.stringify({ ok }), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
    if (!allowed) return reply(403, false);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method !== 'POST') return reply(405, false);
    let text;
    try { ({ text } = await req.json()); } catch { return reply(400, false); }
    if (typeof text !== 'string' || !text.trim() || text.length > 4000) return reply(400, false);
    try {
      const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN.trim()}/sendMessage`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: env.CHAT_ID.trim(), text }),
      });
      return reply(r.ok ? 200 : 502, r.ok);
    } catch { return reply(502, false); }
  },
};
