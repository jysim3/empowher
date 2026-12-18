// Layout check (part of npm run validate). Builds the site for a fixed date when events are open
// for booking, then loads key pages at four widths, with the web fonts and without them, and fails on:
// sideways scroll, broken images, a cover masthead outside the screen, or a header label that wraps.
// Screenshots go to .layout-check/ (ignored by git) for a person to look at.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright-core';

// The fixed test events in scripts/fixtures/events, seen from a fixed date: one open for booking, one sold out,
// one happening now and one past. Real content changes; these do not, so results never drift.
const SITE_NOW = '2026-07-01T00:00:00+10:00';
const shots = '.layout-check';
// 1280 is the narrowest width with the full desktop menu.
const widths = [1440, 1280, 801, 390, 320];

// Playwright's own Chromium (`npx playwright-core install chromium`); CHROME_PATH overrides it.
function chromePath() {
  const path = process.env.CHROME_PATH || chromium.executablePath();
  if (existsSync(path)) return path;
  throw new Error(`No Chromium at ${path}. Run \`npx playwright-core install chromium\`, or set CHROME_PATH.`);
}

// Its own output folder, so dist/ (the real build) is never replaced by this dated one.
const site = join(shots, 'site');
execFileSync('npx', ['astro', 'build', '--outDir', site], { stdio: 'ignore', env: { ...process.env, SITE_NOW, SITE_FIXTURES: '1', BASE_PATH: '/' } });
mkdirSync(shots, { recursive: true });
// Serve the build from this process (astro preview would start a background server that outlives the check).
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.avif': 'image/avif', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = createServer((request, response) => {
  let file = join(site, normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname)));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) file = join(site, '404.html');
  response.writeHead(file.endsWith('404.html') ? 404 : 200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  response.end(readFileSync(file));
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const problems = [];
let browser;
try {
  browser = await chromium.launch({ executablePath: chromePath() });

  // Each fixture must be drawn in the state it exists to test, or the geometry checks below prove nothing.
  const probe = await browser.newPage();
  const section = async (heading) => probe.locator(`${heading} ~ .events a:not(.text-link)`).evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  const ticket = async (path) => {
    await probe.goto(origin + path);
    return { state: await probe.locator('.event-facts > div:last-child p').textContent(), register: await probe.locator('.event-register .button').count() };
  };
  await probe.goto(`${origin}/events/`);
  const expected = [
    [JSON.stringify(await section('#on-now-title')), '["/events/happening-now"]', '/events/ "Happening now"'],
    [JSON.stringify(await section('#upcoming-title')), '["/events/open-for-booking","/events/sold-out"]', '/events/ "Upcoming"'],
    [JSON.stringify(await probe.locator('.event-year .events a').evaluateAll((links) => links.map((link) => link.getAttribute('href')))), '["/events/past"]', '/events/ archive'],
    [JSON.stringify(await ticket('/events/open-for-booking/')), '{"state":"Open for registration","register":1}', 'open-for-booking'],
    [JSON.stringify(await ticket('/events/sold-out/')), '{"state":"Sold out","register":0}', 'sold-out'],
    [JSON.stringify(await ticket('/events/happening-now/')), '{"state":"Registration closed","register":0}', 'happening-now'],
    [JSON.stringify(await ticket('/events/past/')), '{"state":"Ended","register":0}', 'past'],
  ];
  await probe.close();
  for (const [actual, wanted, what] of expected) {
    if (actual !== wanted) throw new Error(`Fixture ${what} shows ${actual}, expected ${wanted}.`);
  }
  const pages = { home: '/', open: '/events/open-for-booking/', 'sold-out': '/events/sold-out/', past: '/events/past/', events: '/events/', membership: '/membership/', women: '/women/' };

  for (const fonts of [true, false]) {
    for (const width of widths) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.route('**/*', (route) => {
        const url = route.request().url();
        return !url.startsWith(origin) || (!fonts && url.endsWith('.woff2')) ? route.abort() : route.continue();
      });
      for (const [name, path] of Object.entries(pages)) {
        const where = `${path} at ${width}px${fonts ? '' : ' without web fonts'}`;
        if (!path) { problems.push(`${name}: no such event in the build`); continue; }
        const response = await page.goto(origin + path);
        if (!response?.ok()) { problems.push(`${where}: HTTP ${response?.status()}`); continue; }
        // Without web fonts, also skip narrow system fonts, so the widest fallback (the scaled faces) is what is checked.
        if (!fonts) await page.addStyleTag({ content: ':root { --font-label: "Label Fallback", sans-serif; }' });
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all([...document.images].map((img) => { img.loading = 'eager'; return img.decode().catch(() => {}); }));
        });
        const found = await page.evaluate(() => {
          const out = [];
          const width = document.documentElement.clientWidth;
          if (document.documentElement.scrollWidth > width) {
            const wide = [...document.querySelectorAll('body *')].filter((el) => el.getBoundingClientRect().right > width + 1)
              .map((el) => `${el.tagName.toLowerCase()}${el.className ? `.${String(el.className).split(' ')[0]}` : ''}`);
            out.push(`scrolls sideways (${document.documentElement.scrollWidth}px wide; sticks out: ${wide.slice(-3).join(', ') || 'text'})`);
          }
          for (const img of document.images) if (!img.naturalWidth) out.push(`broken image ${img.currentSrc || img.src}`);
          const masthead = document.querySelector('.cover-masthead');
          if (masthead) {
            const range = document.createRange();
            range.selectNodeContents(masthead);
            const box = range.getBoundingClientRect();
            // The italic R paints past its text box, so keep a margin of 4% of the font size on each side.
            const margin = parseFloat(getComputedStyle(masthead).fontSize) * 0.04;
            if (box.left < margin || box.right > width - margin) out.push(`masthead too close to the screen edge (${Math.round(box.left)} to ${Math.round(box.right)} of ${width})`);
          }
          for (const label of document.querySelectorAll('.site-header summary, .site-header .header-join, .site-header .wordmark')) {
            if (!label.offsetParent) continue;
            const range = document.createRange();
            range.selectNodeContents(label);
            const tops = [...range.getClientRects()].map((rect) => rect.top);
            if (Math.max(...tops) - Math.min(...tops) > parseFloat(getComputedStyle(label).fontSize) * 0.8) out.push(`header label "${label.textContent.trim()}" wraps`);
          }
          return out;
        });
        for (const problem of found) problems.push(`${where}: ${problem}`);
        if (fonts) await page.screenshot({ path: join(shots, `${name}-${width}.png`), fullPage: true });
      }
      await page.close();
    }
  }
} finally {
  await browser?.close();
  server.close();
}

if (problems.length) {
  console.error(`Layout check failed:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`Layout check passed (${widths.length} widths, with and without web fonts). Screenshots in ${shots}/`);
