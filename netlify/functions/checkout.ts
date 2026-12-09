import { getStore } from '@netlify/blobs';
import { handleCheckoutRequest } from '../lib/checkout';

export default async function checkout(request: Request) {
  try {
    const store = getStore({ name: 'wok-checkout-sessions', consistency: 'strong' });
    return await handleCheckoutRequest(request, {
      getWithMetadata: async (key) => {
        const entry = await store.getWithMetadata(key, { type: 'json' });
        if (!entry) return null;
        if (!entry.etag) throw new Error('Missing checkout version');
        return { data: entry.data, etag: entry.etag };
      },
      setJSON: (key, value, options) => store.setJSON(key, value,
        options?.onlyIfMatch ? { onlyIfMatch: options.onlyIfMatch }
          : options?.onlyIfNew ? { onlyIfNew: true } : undefined),
    });
  } catch (error) {
    console.error('Checkout storage unavailable:', error);
    return Response.json({ error: 'Checkout is temporarily unavailable. Please retry.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}

export const config = {
  path: ['/api/checkout-sessions', '/api/checkout-sessions/:id', '/api/checkout-sessions/:id/:action'],
};
