import { env } from 'cloudflare:workers';
import { unzipSync, strFromU8 } from 'fflate';
import { decodeJwt, exportJWK, SignJWT } from 'jose';
import { describe, expect, it, vi } from 'vitest';
import { defaultExpiry, expiryEnd, isExpiryDate } from '../src/dates';
import { html } from '../src/pages';
import worker from '../src/routes';
import { cardStatus, getCard } from '../src/store';
import { testAppleCertificates, testKeyPair, testPrivateKey } from './certificates';

const local = 'http://localhost:8787';
const production = 'https://card.empowher.jysim3.com';
const bindings: Env = { CARDS: (env as unknown as Env).CARDS };
const dev: Env = { ...bindings, DEV_ADMIN: '1' };
const access: Env = {
  ...bindings, ACCESS_TEAM_DOMAIN: 'test-team.cloudflareaccess.com', ACCESS_AUD: 'test-audience',
};

function request(path: string, config = dev, init?: RequestInit, origin = local) {
  return worker.fetch(new Request(origin + path, init), config);
}

function form(values: Record<string, string> = {}) {
  return new URLSearchParams({ name: 'Test Member', plan: 'silver', expires: '2040-12-18', ...values });
}

async function issue(values: Record<string, string> = {}) {
  const response = await request('/admin/cards', dev, { method: 'POST', body: form(values) });
  expect(response.status).toBe(303);
  const location = response.headers.get('Location')!;
  expect(location).toMatch(/^\/admin\?issued=[A-Za-z0-9_-]{22}$/);
  return { id: new URL(location, local).searchParams.get('issued')!, location };
}

describe('partner offer eligibility', () => {
  it.each([
    { plan: 'bronze', shown: 'No partner offers' },
    { plan: 'silver', shown: 'Partner offers' },
    { plan: 'gold-biz', shown: 'Partner offers' },
  ])('marks a $plan card and its verify page', async ({ plan, shown }) => {
    const { id } = await issue({ plan });
    for (const path of [`/c/${id}`, `/v/${id}`]) {
      const page = await (await request(path)).text();
      expect(page).toContain(shown);
      if (plan !== 'bronze') expect(page).not.toContain('No partner offers');
    }
  });
});

describe('Sydney membership dates and escaping', () => {
  it('stays valid through the expiry day in Sydney', () => {
    expect(cardStatus({ expires: '2027-12-18', cancelled: false }, new Date('2027-12-18T12:59:59.999Z')))
      .toBe('valid');
    expect(cardStatus({ expires: '2027-12-18', cancelled: false }, new Date('2027-12-18T13:00:00Z')))
      .toBe('expired');
    expect(cardStatus({ expires: '2027-12-18', cancelled: true }, new Date('2027-12-18T13:00:00Z')))
      .toBe('cancelled');
  });

  it('handles summer, winter, DST transition days and leap dates', () => {
    expect(expiryEnd('2027-12-18')).toBe('2027-12-18T12:59:59.999Z');
    expect(expiryEnd('2027-06-18')).toBe('2027-06-18T13:59:59.999Z');
    expect(expiryEnd('2027-04-04')).toBe('2027-04-04T13:59:59.999Z');
    expect(expiryEnd('2027-10-03')).toBe('2027-10-03T12:59:59.999Z');
    expect(defaultExpiry(new Date('2028-02-28T13:00:00Z'))).toBe('2029-02-28');
    expect(isExpiryDate('2027-02-29')).toBe(false);
    expect(isExpiryDate('2028-02-29')).toBe(true);
  });

  it('escapes text and quoted attributes', () => {
    expect(html(`&<>"' Test Member`)).toBe('&amp;&lt;&gt;&quot;&#39; Test Member');
  });
});

describe('admin authorization', () => {
  it('returns 403 without a token and for a bad token', async () => {
    expect((await request('/admin', access)).status).toBe(403);
    expect((await request('/admin', access, { headers: { 'Cf-Access-Jwt-Assertion': 'invalid' } })).status)
      .toBe(403);
  });

  it('returns 503 without Access configuration', async () => {
    expect((await request('/admin', bindings)).status).toBe(503);
  });

  it('allows the dev bypass only on the two loopback hostnames', async () => {
    expect((await request('/admin')).status).toBe(200);
    expect((await request('/admin', dev, undefined, 'http://127.0.0.1:8787')).status).toBe(200);
    expect((await request('/admin', { ...access, DEV_ADMIN: '1' }, undefined, production)).status).toBe(403);
  });

  it('verifies the signed identity, issuer and audience against the Access JWKS', async () => {
    const keys = await testKeyPair();
    const kid = 'test-key';
    const issuer = `https://${access.ACCESS_TEAM_DOMAIN}`;
    const key = { ...await exportJWK(keys.publicKey), kid, alg: 'RS256', use: 'sig' };
    const jwks = vi.fn(async () => Response.json({ keys: [key] }));
    vi.stubGlobal('fetch', jwks);
    try {
      async function signedRequest(audience: string, tokenIssuer: string) {
        const token = await new SignJWT({ email: 'committee@example.invalid' })
          .setProtectedHeader({ alg: 'RS256', kid })
          .setIssuer(tokenIssuer)
          .setAudience(audience)
          .setExpirationTime('5m')
          .sign(keys.privateKey);
        return request('/admin', access, { headers: { 'Cf-Access-Jwt-Assertion': token } }, production);
      }
      const allowed = await signedRequest('test-audience', issuer);
      expect(allowed.status).toBe(200);
      expect(await allowed.text()).toContain('committee@example.invalid');
      expect(jwks).toHaveBeenCalledWith(issuer + '/cdn-cgi/access/certs', expect.anything());
      expect((await signedRequest('wrong-audience', issuer)).status).toBe(403);
      expect((await signedRequest('test-audience', 'https://example.invalid')).status).toBe(403);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('rejects cross-origin POSTs', async () => {
    const response = await request('/admin/cards', dev, {
      method: 'POST', body: form(), headers: { Origin: 'https://example.invalid' },
    });
    expect(response.status).toBe(403);
  });
});

describe('membership routes', () => {
  it('issues, shows, verifies, edits and cancels a card', async () => {
    const { id, location } = await issue();
    const admin = await (await request(location)).text();
    expect(admin).toContain(`${local}/c/${id}`);
    expect(admin).toContain('maxlength="60"');

    const member = await request(`/c/${id}`);
    expect(member.status).toBe(200);
    expect(member.headers.get('Cache-Control')).toBe('no-store');
    expect(member.headers.get('X-Robots-Tag')).toBe('noindex');
    expect(member.headers.get('Referrer-Policy')).toBe('no-referrer');
    expect(member.headers.get('Content-Security-Policy')).toMatch(/script-src 'nonce-/);
    const membership = await member.text();
    expect(membership).toContain('Test Member');
    expect(membership).toContain('<svg');
    expect(membership).toContain(`href="/v/${id}"`);
    expect(membership).not.toContain('Add to Apple Wallet');
    expect(membership).not.toContain('Save to Google Wallet');

    expect(await (await request(`/v/${id}`)).text()).toContain('>Valid</span>');
    expect((await request(`/admin/cards/${id}`, dev, {
      method: 'POST', headers: { Origin: local }, body: form({ name: 'Test Member & Co', plan: 'gold-biz' }),
    })).status).toBe(303);
    const updated = await (await request(`/v/${id}`)).text();
    expect(updated).toContain('Test Member &amp; Co');
    expect(updated).toContain('Gold Biz');
    expect((await request(`/admin/cards/${id}/cancel`, dev, { method: 'POST' })).status).toBe(303);
    expect(await (await request(`/v/${id}`)).text()).toContain('>Cancelled</span>');
    expect((await request(`/admin/cards/${id}`, dev, { method: 'POST', body: form() })).status).toBe(409);
    expect((await getCard(dev.CARDS, id))?.cancelled).toBe(true);

    expect((await request(`/admin/cards/${id}/restore`, dev, { method: 'POST' })).status).toBe(303);
    expect((await getCard(dev.CARDS, id))?.cancelled).toBe(false);
    expect(await (await request(`/v/${id}`)).text()).toContain('>Valid</span>');
  });

  it('keeps a card cancelled when a stale edit saves after cancellation', async () => {
    const { id } = await issue();
    const edit = new Request(`${local}/admin/cards/${id}`, {
      method: 'POST', body: form({ name: 'Edited Test Member' }),
    });
    let cancelStatus: number | undefined;
    vi.spyOn(edit, 'formData').mockImplementation(async () => {
      // The edit has already read the card when it starts reading the form.
      cancelStatus = (await request(`/admin/cards/${id}/cancel`, dev, { method: 'POST' })).status;
      return Request.prototype.formData.call(edit);
    });

    expect((await worker.fetch(edit, dev)).status).toBe(303);
    expect(cancelStatus).toBe(303);
    expect(await dev.CARDS.get(`cancelled:${id}`)).toMatch(/^\d{4}-\d{2}-\d{2}T.*Z$/);
    const stored = await dev.CARDS.get(`card:${id}`, 'json');
    expect(stored).toMatchObject({ name: 'Edited Test Member' });
    expect(stored).not.toHaveProperty('cancelled');
    expect(await getCard(dev.CARDS, id)).toMatchObject({ name: 'Edited Test Member', cancelled: true });
    expect(await (await request('/admin')).text()).toContain('>Cancelled</span>');
  });

  it('honours cancellation on older card records', async () => {
    const { id } = await issue();
    const card = await getCard(dev.CARDS, id);
    await dev.CARDS.put(`card:${id}`, JSON.stringify({ ...card, cancelled: true }));
    expect(await dev.CARDS.get(`cancelled:${id}`)).toBeNull();
    expect(await (await request(`/v/${id}`)).text()).toContain('>Cancelled</span>');
  });

  it('rejects invalid form values and hides wallet actions on expired cards', async () => {
    expect((await request('/admin/cards', dev, {
      method: 'POST', body: form({ expires: '2040-02-30', plan: 'constructor' }),
    })).status).toBe(400);
    const { id } = await issue({ expires: '2000-01-01' });
    const expired = await (await request(`/c/${id}`)).text();
    expect(expired).toContain('>Expired</span>');
    expect(expired).not.toContain('/apple.pkpass');
    expect(expired).not.toContain('/google');
  });

  it('uses the same 404 for missing cards and disables wallets with incomplete config', async () => {
    const id = 'A'.repeat(22);
    for (const path of [`/c/${id}`, `/v/${id}`, `/c/${id}/apple.pkpass`, `/c/${id}/google`]) {
      const response = await request(path);
      expect(response.status).toBe(404);
      expect(await response.text()).toContain('<h1>Not found</h1>');
    }
    const issued = await issue();
    expect((await request(`/c/${issued.id}/apple.pkpass`, { ...dev, APPLE_PASS_CERT: 'incomplete' })).status)
      .toBe(404);
    expect((await request(`/c/${issued.id}/google`)).status).toBe(404);
  });
});

describe('wallets', () => {
  it('signs an Apple ZIP with Web Crypto test certificates and includes pass metadata', async () => {
    const { id } = await issue();
    const config: Env = {
      ...dev,
      APPLE_PASS_TYPE_ID: 'pass.com.example.test',
      APPLE_TEAM_ID: 'TESTTEAM01',
      ...await testAppleCertificates(),
    };
    const response = await request(`/c/${id}/apple.pkpass`, config);
    expect(response.status, response.status === 200 ? '' : await response.text()).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('application/vnd.apple.pkpass');
    const files = unzipSync(new Uint8Array(await response.arrayBuffer()));
    expect(Object.keys(files)).toEqual(expect.arrayContaining([
      'pass.json', 'manifest.json', 'signature', 'icon.png', 'icon@2x.png', 'icon@3x.png', 'logo.png', 'logo@2x.png',
    ]));
    const pass = JSON.parse(strFromU8(files['pass.json']));
    expect(pass).toMatchObject({
      serialNumber: id,
      expirationDate: '2040-12-18T12:59:59.999Z',
      voided: false,
      barcodes: [{ message: `${local}/v/${id}` }],
      storeCard: {
        primaryFields: [{ value: 'Test Member' }],
        secondaryFields: [{ value: 'Silver' }, { value: 'Included' }, { value: '18 Dec 2040' }],
      },
    });
    expect(await (await request(`/c/${id}`, config)).text()).toContain('Add to Apple Wallet');
    await request(`/admin/cards/${id}/cancel`, dev, { method: 'POST' });
    const cancelled = await request(`/c/${id}/apple.pkpass`, config);
    const cancelledFiles = unzipSync(new Uint8Array(await cancelled.arrayBuffer()));
    expect(JSON.parse(strFromU8(cancelledFiles['pass.json'])).voided).toBe(true);
    expect(await (await request(`/c/${id}`, config)).text()).not.toContain('Add to Apple Wallet');
  });

  it.each([
    { scenario: 'a typical name', name: 'Test Member', plan: 'silver' },
    { scenario: 'a 60-character multibyte name', name: '龍'.repeat(60), plan: 'gold-biz' },
  ])('redirects to a Google save link containing only the membership object for $scenario', async ({ scenario, name, plan }) => {
    const { id } = await issue({ name, plan });
    const keys = await testKeyPair();
    const config: Env = {
      ...dev,
      GOOGLE_ISSUER_ID: '3388000000000000',
      GOOGLE_SA_EMAIL: 'wallet-test@sample-pro.iam.gserviceaccount.invalid',
      GOOGLE_SA_KEY: await testPrivateKey(keys.privateKey),
    };
    const response = await request(`/c/${id}/google`, config, undefined, production);
    expect(response.status).toBe(302);
    const location = response.headers.get('Location')!;
    expect(location).toMatch(/^https:\/\/pay\.google\.com\/gp\/v\/save\//);
    console.log(`Google Wallet save link for ${scenario} at ${production} is ${location.length} characters`);
    expect(location.length).toBeLessThan(1800);
    const claims = decodeJwt(location.split('/').at(-1)!);
    expect(claims).toMatchObject({
      iss: config.GOOGLE_SA_EMAIL,
      aud: 'google',
      typ: 'savetowallet',
      iat: expect.any(Number),
      origins: [new URL(production).hostname],
      payload: {
        loyaltyObjects: [{
          classId: `${config.GOOGLE_ISSUER_ID}.membership`,
          accountName: name,
          barcode: { value: `${production}/v/${id}` },
          validTimeInterval: { end: { date: '2040-12-18T12:59:59.999Z' } },
        }],
      },
    });
    expect(claims.exp).toBe(claims.iat! + 900);
    expect(Object.keys(claims.payload as object)).toEqual(['loyaltyObjects']);
    expect((await request('/assets/logo.png')).headers.get('Content-Type')).toBe('image/png');
    expect(await (await request(`/c/${id}`, config, undefined, production)).text()).toContain('Save to Google Wallet');
  });
});
