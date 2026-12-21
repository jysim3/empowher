import { createRemoteJWKSet, jwtVerify } from 'jose';

const keysByIssuer = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

export async function adminIdentity(request: Request, url: URL, env: Env): Promise<string | 403 | 503> {
  if (env.DEV_ADMIN === '1' && (url.hostname === 'localhost' || url.hostname === '127.0.0.1')) {
    return 'Local development';
  }

  const domain = env.ACCESS_TEAM_DOMAIN;
  const audience = env.ACCESS_AUD;
  if (!domain || !/^[a-z0-9-]+\.cloudflareaccess\.com$/i.test(domain) ||
      domain === 'replace-me.cloudflareaccess.com' || !audience || audience === 'replace-me') {
    return 503;
  }

  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) return 403;

  const issuer = `https://${domain}`;
  let keys = keysByIssuer.get(issuer);
  if (!keys) {
    keys = createRemoteJWKSet(new URL('/cdn-cgi/access/certs', issuer));
    keysByIssuer.set(issuer, keys);
  }

  try {
    const { payload } = await jwtVerify(token, keys, {
      issuer, audience, algorithms: ['RS256'], requiredClaims: ['exp', 'email'],
    });
    return typeof payload.email === 'string' && payload.email.trim() ? payload.email : 403;
  } catch {
    return 403;
  }
}
