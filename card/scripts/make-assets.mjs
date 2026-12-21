import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const assetDir = new URL('../assets/', import.meta.url);
const favicon = await readFile(new URL('../../public/favicon.svg', import.meta.url), 'utf8');
const faviconUrl = `data:image/svg+xml;base64,${Buffer.from(favicon).toString('base64')}`;

await mkdir(assetDir, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CARD_CHROMIUM_PATH });
try {
  const page = await browser.newPage({ colorScheme: 'dark', deviceScaleFactor: 1 });
  for (const [file, width, height] of [
    ['icon.png', 29, 29], ['icon@2x.png', 58, 58], ['icon@3x.png', 87, 87],
    ['logo.png', 160, 50], ['logo@2x.png', 320, 100],
  ]) {
    await page.setViewportSize({ width, height });
    const icon = file.startsWith('icon');
    await page.setContent(`<!doctype html><style>
      html,body { margin: 0; width: 100%; height: 100%; }
      body { display: grid; place-items: center; color: white; }
      img { width: 100%; }
      span { font: bold ${height * 0.62}px/1 Georgia,serif; letter-spacing: -.045em; }
    </style>${icon ? `<img src="${faviconUrl}" alt="">` : '<span>Empow<i>HER</i></span>'}`);
    await page.screenshot({ path: fileURLToPath(new URL(file, assetDir)), omitBackground: true });
  }
} finally {
  await browser.close();
}
