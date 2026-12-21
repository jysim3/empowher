declare module '*.png' {
  const bytes: ArrayBuffer;
  export default bytes;
}

interface Env {
  CARDS: KVNamespace;
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  DEV_ADMIN?: string;
  APPLE_PASS_TYPE_ID?: string;
  APPLE_TEAM_ID?: string;
  APPLE_PASS_CERT?: string;
  APPLE_PASS_KEY?: string;
  APPLE_WWDR_CERT?: string;
  GOOGLE_ISSUER_ID?: string;
  GOOGLE_SA_EMAIL?: string;
  GOOGLE_SA_KEY?: string;
}
