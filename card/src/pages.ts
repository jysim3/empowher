import { renderSVG } from 'uqr';
import { defaultExpiry, expiryLabel, SYDNEY } from './dates';
import { styles } from './styles';
import { cardStatus, memberNameLimit, offerPlans, plans, randomId, type Card } from './store';

const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function html(value: string): string {
  return value.replace(/[&<>"']/g, char => escapes[char as keyof typeof escapes]);
}

function page(title: string, body: string, status = 200, script = '', admin = false): Response {
  const nonce = randomId();
  return new Response(`<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${html(title)}</title>
<style nonce="${nonce}">${styles}</style>
</head>
<body>${body}${script ? `<script nonce="${nonce}">${script}</script>` : ''}</body>
</html>`, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'${admin ? "; connect-src 'self'" : ''}`,
    },
  });
}

export function errorPage(status: number, title: string, detail = '', admin = false): Response {
  return page(title, `<main class="verify"><h1>${html(title)}</h1>
    ${detail ? `<p>${html(detail)}</p>` : ''}
    ${admin ? '<a class="link-alone" href="/admin">Back to cards</a>' : ''}</main>`, status);
}

const wordmark = '<span class="wordmark">Empow<i>HER</i></span>';

function offersMark(plan: string): string {
  return offerPlans.has(plan)
    ? '<p class="offers yes"><span aria-hidden="true">✓</span> Partner offers</p>'
    : '<p class="offers no"><span aria-hidden="true">✕</span> No partner offers</p>';
}

function badge(status: ReturnType<typeof cardStatus>): string {
  const label = status[0].toUpperCase() + status.slice(1);
  return `<span class="badge ${status}"><span aria-hidden="true">${status === 'valid' ? '✓' : '✕'}</span>${label}</span>`;
}

const clockFormat = new Intl.DateTimeFormat('en-AU', {
  timeZone: SYDNEY, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});

function clock(now: Date): string {
  return `<time class="clock" data-clock datetime="${now.toISOString()}" title="Australia/Sydney">${clockFormat.format(now)}</time>`;
}

const clockScript = `
  const clock = document.querySelector('[data-clock]');
  const time = new Intl.DateTimeFormat('en-AU', {
    timeZone: '${SYDNEY}', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  });
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: '${SYDNEY}', dateStyle: 'short' });
  const serverTime = Date.parse(clock.dateTime);
  const openedAt = performance.now();
  const initialDay = day.format(serverTime);
  function tick() {
    const now = new Date(serverTime + performance.now() - openedAt);
    clock.textContent = time.format(now);
    clock.dateTime = now.toISOString();
    if (day.format(now) !== initialDay) location.reload();
  }
  tick();
  setInterval(tick, 1000);
  let hiddenAt = document.hidden ? Date.now() : null;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      hiddenAt = Date.now();
    } else {
      if (hiddenAt !== null && Date.now() - hiddenAt >= 30_000) location.reload();
      hiddenAt = null;
    }
  });
  setInterval(() => { if (!document.hidden) location.reload(); }, 5 * 60_000);
  addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
`;

const motionScript = `
  if (document.querySelector('[data-motion]')) {
  const card = document.querySelector('.card');
  const control = document.querySelector('[data-motion]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function syncMotionControl() { control.hidden = reducedMotion.matches; }
  syncMotionControl();
  reducedMotion.addEventListener('change', syncMotionControl);
  function setPaused(paused) {
    card.toggleAttribute('data-paused', paused);
    control.textContent = paused ? 'Resume shine' : 'Pause shine';
    try { paused ? sessionStorage.setItem('shine-paused', '1') : sessionStorage.removeItem('shine-paused'); } catch {}
  }
  let saved = false;
  try { saved = sessionStorage.getItem('shine-paused') === '1'; } catch {}
  if (saved) setPaused(true);
  control.addEventListener('click', () => setPaused(!card.hasAttribute('data-paused')));
  }
`;

const appleIcon = `<svg aria-hidden="true" viewBox="0 0 24 24">
  <rect x="2" y="4" width="20" height="16" rx="4" fill="#e8e8e8"/>
  <path fill="#67bf6b" d="M5 6h14v4H5z"/><path fill="#f9ce59" d="M5 8h14v4H5z"/>
  <path fill="#f59245" d="M5 10h14v4H5z"/><path fill="#68adf2" d="M5 12h14v4H5z"/>
  <path fill="#62666e" d="M2 13h6l2 2h4l2-2h6v3a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z"/>
</svg>`;

const googleIcon = `<svg aria-hidden="true" viewBox="0 0 24 24">
  <path fill="#ea4335" d="M5 8V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2z"/>
  <path fill="#fbbc04" d="M5 8h14v4H5z"/><path fill="#34a853" d="M5 12h14v4H5z"/>
  <path fill="#4285f4" d="M3 11h6l2 2h2l2-2h6v6a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z"/>
</svg>`;

export function memberPage(card: Card, now: Date, verifyUrl: string, apple: boolean, google: boolean) {
  const status = cardStatus(card, now);
  const cardPath = `/c/${html(card.id)}`;
  const buttons = status === 'valid' ? [
    apple ? `<a class="wallet" href="${cardPath}/apple.pkpass">${appleIcon}Add to Apple Wallet</a>` : '',
    google ? `<a class="wallet" href="${cardPath}/google">${googleIcon}Save to Google Wallet</a>` : '',
  ].join('') : '';
  return page('EmpowHER membership card', `<main>
    <article class="card ${status}">
      <div class="card-top">${wordmark}${badge(status)}</div>
      <h1>${html(card.name)}</h1>
      <p class="plan">${plans[card.plan]}</p>
      ${offersMark(card.plan)}
      <div class="card-bottom">
        <p>Valid until <time datetime="${html(card.expires)}">${expiryLabel(card.expires)}</time></p>
        ${clock(now)}
      </div>
    </article>
    ${buttons ? `<div class="wallets">${buttons}</div>` : ''}
    <a class="qr-panel" href="/v/${html(card.id)}">
      <span aria-hidden="true">${renderSVG(verifyUrl, { border: 4, pixelSize: 4 })}</span>
      Verify membership
    </a>
    ${status === 'valid' ? '<button class="motion" type="button" data-motion hidden>Pause shine</button>' : ''}
  </main>`, 200, clockScript + motionScript);
}

export function verifyPage(card: Card, now: Date) {
  const status = cardStatus(card, now);
  return page('Verify membership', `<main class="verify ${status}">
    ${badge(status)}
    <h1>${html(card.name)}</h1>
    <p class="plan">${plans[card.plan]}</p>
    ${offersMark(card.plan)}
    <p>Valid until <time datetime="${html(card.expires)}">${expiryLabel(card.expires)}</time></p>
    ${clock(now)}
  </main>`, 200, clockScript);
}

function fields(id: string, expires: string, name = '', plan = 'bronze') {
  return `<div class="fields">
    <div class="field">
      <label for="${id}-name">Member name</label>
      <input id="${id}-name" name="name" autocomplete="off" required maxlength="${memberNameLimit}" value="${html(name)}">
    </div>
    <div class="field">
      <label for="${id}-plan">Plan</label>
      <select id="${id}-plan" name="plan">${Object.entries(plans).map(([key, label]) =>
        `<option value="${key}"${key === plan ? ' selected' : ''}>${label}</option>`).join('')}</select>
    </div>
    <div class="field">
      <label for="${id}-expires">Expiry date</label>
      <input id="${id}-expires" name="expires" type="date" required value="${html(expires)}">
    </div>
  </div>`;
}

const adminScript = `
  // Chromium sends Origin: null for a native form navigation under no-referrer.
  // A CORS-mode fetch retains Origin while still omitting Referer.
  document.addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.target;
    const button = event.submitter;
    const notice = form.querySelector('[role="alert"]');
    notice.textContent = '';
    if (button) button.disabled = true;
    try {
      const response = await fetch(form.action, {
        method: 'POST', mode: 'cors', referrerPolicy: 'no-referrer',
        body: new URLSearchParams(new FormData(form))
      });
      if (response.redirected) {
        location.assign(response.url);
        return;
      }
      const errors = {
        400: 'Enter a member name, plan and valid expiry date.',
        403: 'Access denied. Open the admin page and sign in again.',
        404: 'Card not found.',
        409: 'This card is cancelled.'
      };
      notice.textContent = errors[response.status] || 'The card could not be saved. Reload the page to check its status.';
    } catch {
      notice.textContent = 'The card could not be saved. Reload the page to check its status.';
    }
    if (button) button.disabled = false;
  });

  const copy = document.querySelector('[data-copy]');
  copy?.addEventListener('click', async () => {
    const link = document.querySelector('#issued-link');
    try {
      await navigator.clipboard.writeText(link.value);
      copy.textContent = '✓ Copied';
    } catch {
      link.focus();
      link.select();
      copy.textContent = 'Copy selected link';
    }
  });
`;

export function adminPage(email: string, cards: Card[], now: Date, issuedLink?: string) {
  const list = cards.map((card, index) => {
    const id = html(card.id);
    const formId = `edit-${index}`;
    const member = html(card.name);
    return `<li><details>
      <summary><strong>${member}</strong>${badge(cardStatus(card, now))}
        <span class="card-meta">${plans[card.plan]} · ${expiryLabel(card.expires)}</span>
      </summary>
      <div class="edit">
        ${card.cancelled ? `<a class="link-alone" href="/c/${id}">Open card</a>
          <form method="post" action="/admin/cards/${id}/restore" aria-label="Undo cancellation for ${member}">
            <button class="action secondary" type="submit">↶ Undo cancel</button>
            <p class="form-error" role="alert"></p>
          </form>` : `
          <form method="post" action="/admin/cards/${id}" aria-label="Edit card for ${member}">
            ${fields(formId, card.expires, card.name, card.plan)}
            <div class="edit-links">
              <button class="action" type="submit">Save changes</button>
              <a href="/c/${id}">Open card</a>
            </div>
            <p class="form-error" role="alert"></p>
          </form>
          <form method="post" action="/admin/cards/${id}/cancel" aria-label="Cancel card for ${member}">
            <button class="action secondary" type="submit">✕ Cancel card</button>
            <p class="form-error" role="alert"></p>
          </form>`}
      </div>
    </details></li>`;
  }).join('');
  return page('Membership cards', `<main class="admin">
    <header class="admin-head">${wordmark}
      <h1>Membership cards</h1>
      <p class="signed-in">${html(email)}</p>
    </header>
    ${issuedLink ? `<section class="panel issued" aria-labelledby="issued-title">
      <h2 id="issued-title">✓ Card issued</h2>
      <div class="issued-controls">
        <label for="issued-link">Member’s card link
          <input id="issued-link" type="url" readonly value="${html(issuedLink)}">
        </label>
        <button class="action secondary" type="button" data-copy>Copy link</button>
      </div>
    </section>` : ''}
    <section class="panel">
      <form method="post" action="/admin/cards" aria-labelledby="issue-title">
        <h2 id="issue-title">Issue a card</h2>
        ${fields('issue', defaultExpiry(now))}
        <button class="action" type="submit">＋ Issue card</button>
        <p class="form-error" role="alert"></p>
      </form>
    </section>
    <section class="panel cards" aria-labelledby="cards-title">
      <h2 id="cards-title">Issued cards</h2>
      ${list ? `<ul>${list}</ul>` : '<p>No cards issued yet.</p>'}
    </section>
  </main>`, 200, adminScript, true);
}
