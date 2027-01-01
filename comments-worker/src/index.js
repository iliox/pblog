import admin from './admin.html.js';

// Guest comments: anyone can submit, nothing shows until it is approved at /admin.
// No email addresses or IP addresses are stored.
const POST_ID = /^[a-z0-9][a-z0-9/_-]{0,99}$/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    const allowed = env.ALLOWED_ORIGINS.split(',').includes(origin);
    const cors = allowed
      ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' }
      : {};
    const json = (body, status = 200) => Response.json(body, { status, headers: cors });

    if (url.pathname === '/admin' && request.method === 'GET') {
      return new Response(admin, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Frame-Options': 'DENY' } });
    }

    if (url.pathname.startsWith('/admin/')) {
      if (!(await isAdmin(request, env))) return json({ error: 'Wrong password' }, 401);
      if (url.pathname === '/admin/comments' && request.method === 'GET') {
        const { results } = await env.DB.prepare('SELECT * FROM comments ORDER BY approved, id DESC LIMIT 200').all();
        return json(results);
      }
      const match = url.pathname.match(/^\/admin\/comments\/(\d+)$/);
      if (match && request.method === 'POST') {
        await env.DB.prepare('UPDATE comments SET approved = 1 WHERE id = ?').bind(match[1]).run();
        return json({ ok: true });
      }
      if (match && request.method === 'DELETE') {
        await env.DB.prepare('DELETE FROM comments WHERE id = ?').bind(match[1]).run();
        return json({ ok: true });
      }
      return json({ error: 'Not found' }, 404);
    }

    if (url.pathname !== '/comments') return json({ error: 'Not found' }, 404);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    if (request.method === 'GET') {
      const { results } = await env.DB.prepare(
        'SELECT name, message, created_at FROM comments WHERE post = ? AND approved = 1 ORDER BY id LIMIT 500',
      ).bind(url.searchParams.get('post') ?? '').all();
      return json(results);
    }

    if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
    if (!allowed) return json({ error: 'Origin not allowed' }, 403);

    let body;
    try { body = await request.json(); } catch { return json({ error: 'Invalid request' }, 400); }
    const post = String(body?.post ?? '');
    const name = String(body?.name ?? '').trim();
    const message = String(body?.message ?? '').trim();
    if (!POST_ID.test(post)) return json({ error: 'Unknown post' }, 400);
    if (!name || name.length > 60) return json({ error: 'Enter a name of up to 60 characters' }, 400);
    if (!message || message.length > 2000) return json({ error: 'Enter a comment of up to 2000 characters' }, 400);

    const check = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: String(body.token ?? '') }),
    });
    if (!(await check.json()).success) return json({ error: 'Spam check failed, please try again' }, 400);

    await env.DB.prepare('INSERT INTO comments (post, name, message) VALUES (?, ?, ?)').bind(post, name, message).run();
    return json({ ok: true }, 201);
  },
};

async function isAdmin(request, env) {
  if (!env.ADMIN_TOKEN) return false;
  const digest = async (s) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [a, b] = await Promise.all([
    digest(request.headers.get('Authorization') ?? ''),
    digest(`Bearer ${env.ADMIN_TOKEN}`),
  ]);
  return a.every((byte, i) => byte === b[i]);
}
