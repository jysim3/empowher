# EmpowHER membership cards

The Cloudflare Worker serves committee administration at `/admin` and gives each member a private card link. Issue a card, copy its link and send it directly to the member. Café staff can inspect the live card or scan its QR to check membership status.

## Local development

From `card/`, with the project dependencies already installed:

```sh
printf 'DEV_ADMIN=1\n' > .dev.vars
PATH=$HOME/.nvm/versions/node/v22.23.5/bin:$PATH npx wrangler dev --local --log-level error
```

Open `http://localhost:8787/admin` and use fictitious data. Use a browser with JavaScript enabled for admin form submissions and copying links. The local bypass is available on `localhost` and `127.0.0.1`. Delete `.dev.vars` when finished. The names of optional wallet bindings are in `.dev.vars.example`.

```sh
PATH=$HOME/.nvm/versions/node/v22.23.5/bin:$PATH npx vitest run
PATH=$HOME/.nvm/versions/node/v22.23.5/bin:$PATH npx tsc --noEmit
```

To regenerate the PNGs, run the command below from the repository root with `playwright-core` and Chromium installed. Set `CARD_CHROMIUM_PATH` to use a specific Chromium executable.

```sh
PATH=$HOME/.nvm/versions/node/v22.23.5/bin:$PATH node card/scripts/make-assets.mjs
```

## Deploy

1. In Cloudflare Zero Trust, create a self-hosted Access application covering `card.empowher.jysim3.com/admin` and all its subpaths. Allow committee accounts. Copy the team hostname (such as `your-team.cloudflareaccess.com`, without the protocol) and the application's AUD tag into `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD` in `wrangler.jsonc`. Keep the public card, verification and logo routes outside Access. [Cloudflare Access documentation](https://developers.cloudflare.com/workers/configuration/cloudflare-access/)
2. From `card/`, create the namespace using `PATH=$HOME/.nvm/versions/node/v22.23.5/bin:$PATH npx wrangler kv namespace create CARDS` and replace the zero-filled ID in `wrangler.jsonc`. Keep invocation logging disabled because the URLs contain private card IDs. Leave `DEV_ADMIN` unset in production.
3. Deploy once with the custom-domain route still commented out using `PATH=$HOME/.nvm/versions/node/v22.23.5/bin:$PATH npx wrangler deploy`. Optional Wallet secrets can then be uploaded to the Worker as described below.
4. Uncomment the custom-domain route in `wrangler.jsonc` and redeploy. Check that the committee can sign in, issue a card and open the card and its QR verification page without an Access login. Use a test card to confirm expiry and cancellation, then test configured wallet buttons on devices.

### Apple Wallet

Register the Pass Type ID in `wrangler.jsonc` with the configured Apple team and create a Pass Type ID certificate. Use the WWDR intermediate that issued that certificate. Supply the two certificates as PEM and the private key as unencrypted PKCS#8 PEM. [Apple Pass Type ID setup](https://developer.apple.com/help/account/capabilities/create-wallet-identifiers-and-certificates) · [Apple WWDR intermediates](https://developer.apple.com/help/account/certificates/wwdr-intermediate-certificates)

```sh
PATH=$HOME/.nvm/versions/node/v22.23.5/bin:$PATH npx wrangler secret put APPLE_PASS_CERT < /private/path/pass-cert.pem
PATH=$HOME/.nvm/versions/node/v22.23.5/bin:$PATH npx wrangler secret put APPLE_PASS_KEY < /private/path/pass-key.pkcs8.pem
PATH=$HOME/.nvm/versions/node/v22.23.5/bin:$PATH npx wrangler secret put APPLE_WWDR_CERT < /private/path/wwdr.pem
```

### Google Wallet

Create a Google Wallet issuer account and authorize a Google Cloud service account as a developer in the Google Pay & Wallet console. [Google issuer setup](https://developers.google.com/wallet/retail/loyalty-cards/getting-started/issuer-onboarding) · [Service account authorization](https://developers.google.com/wallet/retail/loyalty-cards/getting-started/auth/rest)

```sh
PATH=$HOME/.nvm/versions/node/v22.23.5/bin:$PATH npx wrangler secret put GOOGLE_ISSUER_ID
PATH=$HOME/.nvm/versions/node/v22.23.5/bin:$PATH npx wrangler secret put GOOGLE_SA_EMAIL
PATH=$HOME/.nvm/versions/node/v22.23.5/bin:$PATH npx wrangler secret put GOOGLE_SA_KEY < /private/path/google-key.pkcs8.pem
```

From `card/`, create the shared loyalty class before testing the Google Wallet button. Use the same issuer ID and service account as the Worker, and pass the public HTTPS origin that serves `/assets/logo.png`.

```sh
PATH=$HOME/.nvm/versions/node/v22.23.5/bin:$PATH node scripts/create-google-class.mjs /private/path/service-account.json YOUR_ISSUER_ID https://card.empowher.jysim3.com
```

The script creates `<issuerId>.membership` or updates it if it already exists. The Worker’s save links carry the member’s loyalty object and reference the shared class by ID. Use a test account to check the button before requesting publishing access. [Publishing access](https://developers.google.com/wallet/retail/loyalty-cards/test-and-go-live/request-publishing-access)

## Card operations

- Treat card and verification links as private. Anyone who receives either link can see the name, plan, expiry and current status. The live card's clock and shine help staff recognise a still image. The QR opens the current record.
- Expiry includes the full date in Australia/Sydney. The default issue date is one year from today, with 29 February falling back to 28 February when needed.
- A cancelled card can be restored with Undo cancel on the admin page. Use the QR to recheck a saved pass after a change. KV is eventually consistent, so changes can take about a minute to appear across locations. Allow time between edits to the same card. [Workers KV consistency](https://developers.cloudflare.com/kv/concepts/how-kv-works/)
- Installed wallet passes do not receive push updates. An Apple pass requested after cancellation is marked voided.
