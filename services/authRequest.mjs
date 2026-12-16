// Browser mutations must come from this application's origin. Neon retains its
// own provider checks; this check does not expand the trusted-origin allowlist.
export function allowedAuthRequest(request) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return true;
  const origin = request.headers.get('origin');
  if (!origin || request.headers.get('sec-fetch-site') === 'cross-site') return false;
  try { return origin === new URL(request.url).origin; } catch { return false; }
}
