import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { importPKCS8, SignJWT } from 'jose';

const tokenUrl = 'https://oauth2.googleapis.com/token';
const classUrl = 'https://walletobjects.googleapis.com/walletobjects/v1/loyaltyClass';

async function createOrUpdateClass(keyPath, issuerId, publicOrigin) {
  const url = new URL(publicOrigin);
  if (url.protocol !== 'https:' || ![url.origin, `${url.origin}/`].includes(publicOrigin) || !/^\d+$/.test(issuerId)) {
    throw new Error('Use a numeric issuer ID and a public HTTPS origin without a path.');
  }

  let clientEmail, key;
  try {
    const { client_email, private_key } = JSON.parse(await readFile(keyPath, 'utf8'));
    if (typeof client_email !== 'string' || !client_email.trim()) throw new Error();
    clientEmail = client_email;
    key = await importPKCS8(private_key, 'RS256');
  } catch {
    throw new Error('Could not read a valid Google service account JSON key from the supplied file.');
  }

  // Bundle the Worker source in memory so the script and Worker use the same pass definition.
  const { outputFiles: [bundle] } = await build({
    entryPoints: [fileURLToPath(new URL('../src/google.ts', import.meta.url))],
    bundle: true,
    platform: 'neutral',
    mainFields: ['module', 'main'],
    format: 'esm',
    write: false,
  });
  const { renderMembershipPayload } = await import(`data:text/javascript;base64,${Buffer.from(bundle.contents).toString('base64')}`);
  const sampleCard = { id: 'class-setup', name: 'Test Member', plan: 'silver', expires: '2040-12-18' };
  const { loyaltyClasses: [loyaltyClass] } = renderMembershipPayload(
    sampleCard, url.origin, `${url.origin}/v/${sampleCard.id}`, issuerId,
  );

  const assertion = await new SignJWT({ scope: 'https://www.googleapis.com/auth/wallet_object.issuer' })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
    .setIssuer(clientEmail)
    .setAudience(tokenUrl)
    .setIssuedAt()
    .setExpirationTime('5m')
    .sign(key);
  const tokenResponse = await fetch(tokenUrl, {
    method: 'POST',
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
  });
  if (!tokenResponse.ok) throw new Error(`Google OAuth token request failed (HTTP ${tokenResponse.status}).`);
  const { access_token } = await tokenResponse.json();
  if (typeof access_token !== 'string' || !access_token) throw new Error('Google OAuth did not return an access token.');

  const classEndpoint = `${classUrl}/${loyaltyClass.id}`;
  const headers = { Authorization: `Bearer ${access_token}` };
  const existing = await fetch(classEndpoint, { headers });
  const create = existing.status === 404;
  if (!create && !existing.ok) throw new Error(`Could not look up ${loyaltyClass.id} (HTTP ${existing.status}).`);

  const result = await fetch(create ? classUrl : classEndpoint, {
    method: create ? 'POST' : 'PUT',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(loyaltyClass),
  });
  if (!result.ok) throw new Error(`Could not ${create ? 'create' : 'update'} ${loyaltyClass.id} (HTTP ${result.status}).`);
  console.log(`${create ? 'Created' : 'Updated'} ${loyaltyClass.id} (HTTP ${result.status}).`);
}

const args = process.argv.slice(2);
if (args.length !== 3) {
  console.error('Usage: node scripts/create-google-class.mjs <path-to-service-account.json> <issuerId> <public-origin>');
  process.exitCode = 1;
} else {
  try {
    await createOrUpdateClass(...args);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
