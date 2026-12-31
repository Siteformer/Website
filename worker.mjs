const reply = status => new Response(null,{status,headers:{'Cache-Control':'no-store'}});
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if(url.pathname !== '/api/signup') return reply(404);
    if(request.method !== 'POST') return reply(405);
    if(request.headers.get('Origin') !== url.origin) return reply(403);
    if(request.headers.get('Content-Type') !== 'application/json') return reply(415);
    if(Number(request.headers.get('Content-Length')) > 1024) return reply(413);
    const data = await request.json().catch(()=>null);
    const email = typeof data?.email === 'string' ? data.email.trim().toLowerCase() : '';
    if(data?.website || email.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) return reply(400);
    try {
      await env.LAUNCH.prepare('CREATE TABLE IF NOT EXISTS signups (email TEXT PRIMARY KEY, joined_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)').run();
      await env.LAUNCH.prepare('INSERT INTO signups(email) VALUES (?) ON CONFLICT(email) DO NOTHING').bind(email).run();
      return reply(204);
    } catch {
      return reply(503);
    }
  }
};
