import { Pass, SigningMaterial } from 'passmint';
import icon from '../assets/icon.png';
import icon2x from '../assets/icon@2x.png';
import icon3x from '../assets/icon@3x.png';
import logo from '../assets/logo.png';
import logo2x from '../assets/logo@2x.png';
import { expiryEnd, expiryLabel } from './dates';
import { offersLabel, plans, type Card } from './store';

type AppleConfig = Required<Pick<Env,
  'APPLE_PASS_TYPE_ID' | 'APPLE_TEAM_ID' | 'APPLE_PASS_CERT' | 'APPLE_PASS_KEY' | 'APPLE_WWDR_CERT'>>;

export function hasApple(env: Env): env is Env & AppleConfig {
  return Boolean(env.APPLE_PASS_TYPE_ID?.trim() && env.APPLE_TEAM_ID?.trim() &&
    env.APPLE_PASS_CERT?.trim() && env.APPLE_PASS_KEY?.trim() && env.APPLE_WWDR_CERT?.trim());
}

let signing: Promise<SigningMaterial> | undefined;

export async function applePass(env: AppleConfig, card: Card, verifyUrl: string): Promise<Response> {
  signing ??= SigningMaterial.fromPem({
    signerCertPem: env.APPLE_PASS_CERT,
    privateKeyPkcs8Pem: env.APPLE_PASS_KEY,
    wwdrPem: env.APPLE_WWDR_CERT,
  });
  const material = await signing;

  const pass = await Pass.storeCard({
    passTypeIdentifier: env.APPLE_PASS_TYPE_ID,
    teamIdentifier: env.APPLE_TEAM_ID,
    serialNumber: card.id,
    organizationName: 'EmpowHER Sydney',
    description: 'EmpowHER membership card',
    expirationDate: expiryEnd(card.expires),
    voided: card.cancelled,
    colors: { background: '#b80a66', foreground: '#ffffff' },
    images: {
      icon: {
        x1: { bytes: new Uint8Array(icon) },
        x2: { bytes: new Uint8Array(icon2x) },
        x3: { bytes: new Uint8Array(icon3x) },
      },
      logo: { x1: { bytes: new Uint8Array(logo) }, x2: { bytes: new Uint8Array(logo2x) } },
    },
    barcodes: [{ format: 'qr', message: verifyUrl }],
  })
    .primaryField({ key: 'member', label: 'Member', value: card.name })
    .secondaryField({ key: 'plan', label: 'Plan', value: plans[card.plan] })
    .secondaryField({ key: 'offers', label: 'Partner offers', value: offersLabel(card.plan) })
    .secondaryField({ key: 'expires', label: 'Valid until', value: expiryLabel(card.expires) })
    .sign(material);

  return pass.toResponse({
    headers: {
      'Content-Disposition': 'attachment; filename="empowher.pkpass"',
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
    },
  });
}
