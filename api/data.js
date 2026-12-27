import { put, list, del } from '@vercel/blob';
import { allowed } from '../lib/auth.js';

const EMPTY = { settings: { name: 'Mağazam', slogan: 'Vitrinimizə xoş gəlmisiniz', phone: '', address: '' }, products: [] };
const versions = async () => (await list({ prefix: 'db/' })).blobs.sort((a, b) => b.pathname.localeCompare(a.pathname));

async function read() {
  const [latest] = await versions();
  if (!latest) return EMPTY;
  const res = await fetch(latest.url);
  if (!res.ok) throw new Error('read failed');
  return res.json();
}

export async function GET() {
  try { return Response.json(await read(), { headers: { 'cache-control': 'no-store' } }); }
  catch (e) { console.error(e); return Response.json({ error: 'Yaddaş oxunmadı' }, { status: 500 }); }
}

export async function POST(req) {
  if (!process.env.ADMIN_PASSWORD) return Response.json({ error: 'Vercel-də ADMIN_PASSWORD yoxdur. Əlavə edib Redeploy edin.' }, { status: 500 });
  if (!allowed(req)) return Response.json({ error: 'Ad və ya parol səhvdir' }, { status: 401 });
  try {
    const data = await req.json();
    if (data.check) {
      try { await put('health/check.txt', 'ok', { access: 'public', allowOverwrite: true }); await versions(); }
      catch (e) { return Response.json({ error: 'Blob yaddaşı işləmir: ' + e.message }, { status: 500 }); }
      return Response.json({ ok: true });
    }
    if (!data.settings || !Array.isArray(data.products)) return Response.json({ error: 'Məlumat səhvdir' }, { status: 400 });
    const before = await read();
    await put(`db/${Date.now()}.json`, JSON.stringify(data), { access: 'public', contentType: 'application/json', addRandomSuffix: true });
    const old = (await versions()).slice(3).map(b => b.url);
    const urls = ps => ps.flatMap(p => p.media ? p.media.map(m => m.url) : p.image ? [p.image] : []);
    const used = new Set(urls(data.products));
    const unused = urls(before.products).filter(u => !used.has(u));
    const trash = [...old, ...unused];
    if (trash.length) await del(trash);
    return Response.json({ ok: true });
  } catch (e) { console.error(e); return Response.json({ error: 'Yadda saxlanmadı' }, { status: 500 }); }
}
