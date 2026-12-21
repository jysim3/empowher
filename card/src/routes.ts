import logo from '../assets/logo@2x.png';
import { adminIdentity } from './access';
import { applePass, hasApple } from './apple';
import { googleSaveLink, hasGoogle } from './google';
import { adminPage, errorPage, memberPage, verifyPage } from './pages';
import { cancelCard, restoreCard, cardFields, cardId, cardStatus, getCard, listCards, randomId, saveCard } from './store';

const privateHeaders = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };
const notFound = () => errorPage(404, 'Not found');

function redirect(location: string, status: 302 | 303): Response {
  return new Response(null, { status, headers: { ...privateHeaders, Location: location } });
}

async function admin(request: Request, url: URL, env: Env, now: Date): Promise<Response> {
  const identity = await adminIdentity(request, url, env);
  if (identity === 503) return errorPage(503, 'Admin access is unavailable');
  if (identity === 403) return errorPage(403, 'Access denied');

  if (request.method === 'GET' && url.pathname === '/admin') {
    const issuedId = url.searchParams.get('issued');
    const [cards, issued] = await Promise.all([
      listCards(env.CARDS),
      issuedId && cardId.test(issuedId) ? getCard(env.CARDS, issuedId) : null,
    ]);
    return adminPage(identity, cards, now, issued ? `${url.origin}/c/${issued.id}` : undefined);
  }

  if (request.method !== 'POST') return notFound();
  const origin = request.headers.get('Origin');
  if (origin !== null && origin !== url.origin) return errorPage(403, 'Access denied');

  const match = /^\/admin\/cards\/([A-Za-z0-9_-]{22})(\/cancel|\/restore)?$/.exec(url.pathname);
  const create = url.pathname === '/admin/cards';
  if (!create && !match) return notFound();
  const existing = match ? await getCard(env.CARDS, match[1]) : null;
  if (match && !existing) return notFound();

  if (existing && match?.[2] === '/cancel') {
    if (!existing.cancelled) await cancelCard(env.CARDS, existing.id, now);
    return redirect('/admin', 303);
  }
  if (existing && match?.[2] === '/restore') {
    await restoreCard(env.CARDS, existing);
    return redirect('/admin', 303);
  }

  if (existing?.cancelled) return errorPage(409, 'Card is cancelled', '', true);

  const form = await request.formData().catch(() => null);
  const fields = form && cardFields(form);
  if (!fields) {
    return errorPage(400, 'Check the card details', 'Enter a member name, plan and valid expiry date.', true);
  }

  const card = { ...fields, id: existing?.id ?? randomId(), issuedAt: existing?.issuedAt ?? now.toISOString() };
  await saveCard(env.CARDS, card);
  return redirect(create ? `/admin?issued=${card.id}` : '/admin', 303);
}

async function route(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const now = new Date();
  if (url.pathname.startsWith('/admin')) return admin(request, url, env, now);
  if (request.method !== 'GET') return notFound();

  if (url.pathname === '/assets/logo.png') {
    return new Response(logo, {
      headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400' },
    });
  }

  const match = /^\/(c|v)\/([A-Za-z0-9_-]{22})(?:\/(apple\.pkpass|google))?$/.exec(url.pathname);
  if (!match) return notFound();
  const [, section, id, wallet] = match;
  if (section === 'v' && wallet) return notFound();

  const card = await getCard(env.CARDS, id);
  if (!card) return notFound();
  if (section === 'v') return verifyPage(card, now);

  const verifyUrl = `${url.origin}/v/${id}`;
  if (wallet === 'apple.pkpass') return hasApple(env) ? applePass(env, card, verifyUrl) : notFound();
  if (wallet === 'google') {
    if (!hasGoogle(env) || cardStatus(card, now) !== 'valid') return notFound();
    const link = await googleSaveLink(env, card, url.origin, verifyUrl);
    if (link.length >= 1800) {
      return errorPage(503, 'Google Wallet link is too long', `Passmint generated a ${link.length}-character link.`);
    }
    return redirect(link, 302);
  }
  return memberPage(card, now, verifyUrl, hasApple(env), hasGoogle(env));
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    try {
      return await route(request, env);
    } catch {
      // Library errors can contain member data or credentials.
      return errorPage(503, 'Service unavailable');
    }
  },
} satisfies ExportedHandler<Env>;
