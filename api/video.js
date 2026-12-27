import { handleUpload } from '@vercel/blob/client';
import { allowed } from '../lib/auth.js';

export async function POST(request) {
  try {
    const body = await request.json();
    const result = await handleUpload({
      body, request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const { user = '', pass = '' } = JSON.parse(clientPayload || '{}');
        const headers = new Headers({ 'x-user': encodeURIComponent(user), 'x-password': encodeURIComponent(pass) });
        if (!allowed({ headers }) || !pathname.startsWith('video/')) throw new Error('İcazə yoxdur');
        return { allowedContentTypes: ['video/mp4', 'video/webm', 'video/quicktime'], maximumSizeInBytes: 100_000_000, addRandomSuffix: true, tokenPayload: '' };
      },
    });
    return Response.json(result);
  } catch (e) { console.error(e); return Response.json({ error: e.message }, { status: 400 }); }
}
