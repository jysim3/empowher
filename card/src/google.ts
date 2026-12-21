import { buildSaveLink, GoogleSigningMaterial, Pass, renderGooglePayload, signSaveJwt } from 'passmint';
import { expiryEnd } from './dates';
import { offerPlans, plans, type Card } from './store';

type GoogleConfig = Required<Pick<Env, 'GOOGLE_ISSUER_ID' | 'GOOGLE_SA_EMAIL' | 'GOOGLE_SA_KEY'>>;
type MembershipCard = Pick<Card, 'id' | 'expires' | 'name' | 'plan'>;

export function hasGoogle(env: Env): env is Env & GoogleConfig {
  return Boolean(env.GOOGLE_ISSUER_ID?.trim() && env.GOOGLE_SA_EMAIL?.trim() && env.GOOGLE_SA_KEY?.trim());
}

export function membershipPassInput(card: MembershipCard, origin: string, verifyUrl: string) {
  return Pass.storeCard({
    // Passmint requires these identifiers even when rendering only to Google.
    passTypeIdentifier: 'pass.com.jigsaur.empowher.member',
    teamIdentifier: '5GU94MN6XZ',
    serialNumber: card.id,
    organizationName: 'EmpowHER Sydney',
    description: 'EmpowHER membership card',
    expirationDate: expiryEnd(card.expires),
    colors: { background: '#b80a66', foreground: '#ffffff' },
    images: {
      icon: { x2: { url: `${origin}/assets/logo.png` } },
      logo: { x2: { url: `${origin}/assets/logo.png` } },
    },
    barcodes: [{ format: 'qr', message: verifyUrl }],
    google: { loyalty: { accountName: card.name } },
  })
    // Offers ride in the plan line: a separate field pushes long names past Google's link limit.
    .secondaryField({ key: 'plan', label: 'Plan', value: `${plans[card.plan]} · ${offerPlans.has(card.plan) ? 'offers' : 'no offers'}` })
    .build()
    .toObject();
}

export function renderMembershipPayload(
  card: MembershipCard, origin: string, verifyUrl: string, issuerId: string,
) {
  return renderGooglePayload(membershipPassInput(card, origin, verifyUrl), { issuerId, classSuffix: 'membership' });
}

export async function googleSaveLink(
  env: GoogleConfig, card: Card, origin: string, verifyUrl: string,
): Promise<string> {
  const signing = await GoogleSigningMaterial.fromServiceAccount({
    issuerId: env.GOOGLE_ISSUER_ID,
    clientEmail: env.GOOGLE_SA_EMAIL,
    privateKeyPkcs8Pem: env.GOOGLE_SA_KEY,
  });
  const { loyaltyObjects } = renderMembershipPayload(card, origin, verifyUrl, signing.issuerId);
  const iat = Math.floor(Date.now() / 1000);
  const jwt = await signSaveJwt({
    iss: signing.clientEmail,
    aud: 'google',
    typ: 'savetowallet',
    iat,
    exp: iat + 900,
    origins: [new URL(origin).hostname],
    payload: { loyaltyObjects },
  }, signing);
  return buildSaveLink(jwt);
}
