import { put } from '@vercel/blob';
import { allowed } from '../lib/auth.js';

export async function POST(req) {
  if (!process.env.ADMIN_PASSWORD) return Response.json({ error: 'Vercel-də ADMIN_PASSWORD yoxdur. Əlavə edib Redeploy edin.' }, { status: 500 });
  if (!allowed(req)) return Response.json({ error: 'Ad və ya parol səhvdir' }, { status: 401 });
  try {
    const file = await req.blob();
    if (!file.size || file.size > 4_000_000) return Response.json({ error: 'Şəkil çox böyükdür' }, { status: 400 });
    const { url } = await put('img/product.jpg', file, { access: 'public', contentType: 'image/jpeg', addRandomSuffix: true });
    return Response.json({ url });
  } catch (e) { console.error(e); return Response.json({ error: 'Şəkil yüklənmədi' }, { status: 500 }); }
}
