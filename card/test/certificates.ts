import { BitString, Integer, ObjectIdentifier, Sequence, Set, UTCTime, Utf8String, fromBER } from 'asn1js';

const rsa = {
  name: 'RSASSA-PKCS1-v1_5',
  hash: 'SHA-256',
  modulusLength: 2048,
  publicExponent: new Uint8Array([1, 0, 1]),
};

export async function testKeyPair(): Promise<CryptoKeyPair> {
  return await crypto.subtle.generateKey(rsa, true, ['sign', 'verify']) as CryptoKeyPair;
}

export async function testPrivateKey(key: CryptoKey): Promise<string> {
  return pem('PRIVATE KEY', await crypto.subtle.exportKey('pkcs8', key) as ArrayBuffer);
}

function pem(label: string, bytes: ArrayBuffer): string {
  const body = btoa(String.fromCharCode(...new Uint8Array(bytes)));
  return `-----BEGIN ${label}-----\n${body.match(/.{1,64}/g)!.join('\n')}\n-----END ${label}-----`;
}

function commonName(value: string) {
  return new Sequence({ value: [
    new Set({ value: [new Sequence({ value: [
      new ObjectIdentifier({ value: '2.5.4.3' }), new Utf8String({ value }),
    ] })] }),
  ] });
}

async function certificate(
  serial: number, subject: string, issuer: string, publicKey: CryptoKey, issuerKey: CryptoKey,
): Promise<string> {
  const signatureAlgorithm = new Sequence({
    value: [new ObjectIdentifier({ value: '1.2.840.113549.1.1.11' })],
  });
  const spki = fromBER(await crypto.subtle.exportKey('spki', publicKey) as ArrayBuffer).result;
  const tbs = new Sequence({ value: [
    new Integer({ value: serial }),
    signatureAlgorithm,
    commonName(issuer),
    new Sequence({ value: [
      new UTCTime({ valueDate: new Date('2025-01-01T00:00:00Z') }),
      new UTCTime({ valueDate: new Date('2049-01-01T00:00:00Z') }),
    ] }),
    commonName(subject),
    spki,
  ] });
  const signature = await crypto.subtle.sign(rsa.name, issuerKey, tbs.toBER());
  return pem('CERTIFICATE', new Sequence({
    value: [tbs, signatureAlgorithm, new BitString({ valueHex: signature })],
  }).toBER());
}

export async function testAppleCertificates() {
  const issuer = await testKeyPair();
  const signer = await testKeyPair();
  const [wwdr, passCert, passKey] = await Promise.all([
    certificate(1, 'Test issuer', 'Test issuer', issuer.publicKey, issuer.privateKey),
    certificate(2, 'Test signer', 'Test issuer', signer.publicKey, issuer.privateKey),
    testPrivateKey(signer.privateKey),
  ]);
  return { APPLE_WWDR_CERT: wwdr, APPLE_PASS_CERT: passCert, APPLE_PASS_KEY: passKey };
}
