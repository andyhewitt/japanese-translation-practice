import { assets } from './assets.js';
import { api } from './tutor.js';

const securityHeaders = {
  'Content-Security-Policy': "default-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};

export async function serve(request, env) {
  const path = new URL(request.url).pathname;
  if (path.startsWith('/api/')) return api(request, env);
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405 });
  }
  const asset = Object.hasOwn(assets, path) ? assets[path] : undefined;
  if (!asset) return new Response('Not found', { status: 404 });
  const [contentType, content] = asset;
  const bytes = request.method === 'HEAD' ? null : Uint8Array.from(atob(content), (char) => char.charCodeAt(0));
  return new Response(bytes, {
    headers: {
      ...securityHeaders,
      'Content-Type': contentType,
      'Cache-Control': 'private, no-cache',
    },
  });
}

function accessError(status, code, error) {
  return Response.json({ code, error }, { status, headers: { 'Cache-Control': 'no-store' } });
}

export default {
  async fetch(request, env, ctx) {
    const configuredEmails = env.HIBI_ALLOWED_EMAILS ?? env.HIBI_ALLOWED_EMAIL ?? '';
    const allowedEmails = configuredEmails.split(',').map((email) => email.trim().toLowerCase()).filter(Boolean);
    if (!allowedEmails.length) {
      return accessError(503, 'access_unavailable', 'App access is awaiting configuration.');
    }
    if (!ctx?.access) {
      return accessError(401, 'sign_in_required', 'Sign in with Cloudflare Access to continue.');
    }

    let identity;
    try {
      identity = await ctx.access.getIdentity();
    } catch {
      return accessError(503, 'access_unavailable', 'Could not verify your sign-in. Please try again.');
    }
    if (typeof identity?.email !== 'string' || !allowedEmails.includes(identity.email.toLowerCase())) {
      return accessError(403, 'access_denied', 'This account does not have access to Hibi.');
    }

    return serve(request, env);
  },
};
