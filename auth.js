import { createHash, timingSafeEqual } from 'node:crypto';
const h = s => createHash('sha256').update(s).digest();
export function allowed(req) {
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass) return false;
  let given = '';
  try { given = decodeURIComponent(req.headers.get('x-password') || ''); } catch {}
  return timingSafeEqual(h(given), h(pass));
}
