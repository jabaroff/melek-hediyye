import { createHash, timingSafeEqual } from 'node:crypto';
const h = s => createHash('sha256').update(s).digest();
export function allowed(req) {
  const pass = process.env.ADMIN_PASSWORD?.trim();
  const user = (process.env.ADMIN_USER || 'admin').trim();
  if (!pass) return false;
  let given = '', name = '';
  try { given = decodeURIComponent(req.headers.get('x-password') || ''); name = decodeURIComponent(req.headers.get('x-user') || ''); } catch {}
  const okName = timingSafeEqual(h(name.trim()), h(user));
  const okPass = timingSafeEqual(h(given.trim()), h(pass));
  return okName && okPass;
}
