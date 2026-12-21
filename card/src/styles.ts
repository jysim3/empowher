export const styles = `
:root {
  color-scheme: light;
  --pink: #b80a66;
  --ink: #1b1217;
  --band: #f7e9ef;
  --line: #d9cfd3;
  --muted: #66555e;
  font: 1rem/1.5 system-ui, sans-serif;
  color: var(--ink);
  background: var(--band);
}
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }
main { width: min(100% - 2rem, 24.375rem); margin: 1.5rem auto 2rem; }
main.admin { width: min(100% - 2rem, 48rem); }
h1, h2, p { margin: 0; }
h2 { font-size: 1.15rem; }
a { color: var(--pink); }
:focus-visible { outline: 3px solid #60509d; outline-offset: 3px; }
button, input, select { font: inherit; }
button, .wallet { cursor: pointer; }
.wordmark { font: 700 1.65rem/1 Georgia, serif; letter-spacing: -.045em; }
.card {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  padding: 1.35rem;
  border-radius: 1.25rem;
  color: white;
  background: var(--pink);
  box-shadow: 0 .5rem 1.25rem #62103b24;
}
.card::before {
  position: absolute;
  inset: 0;
  z-index: -1;
  content: '';
  background: linear-gradient(110deg, transparent 32%, #ffffff29 50%, transparent 68%);
  transform: translateX(-110%);
  pointer-events: none;
}
@media (prefers-reduced-motion: no-preference) {
  .card::before { animation: shine 6s ease-in-out infinite; }
  .card[data-paused]::before { animation: none; }
}
.card:not(.valid) { background: #5f5158; box-shadow: none; }
.card:not(.valid)::before { content: none; }
.card:not(.valid) .card-bottom p time { text-decoration: line-through; }
.verify.valid { border: 4px solid #2f9e57; background: #f1fbf4; }
.verify:not(.valid) { border: 4px solid #a3243b; background: #fbf0f2; }
.offers { display: inline-flex; gap: .35em; margin-top: .5rem; padding: .2em .7em; border-radius: 2em; font-weight: 650; font-size: .9rem; }
.offers.yes { background: #ffffff2e; }
.offers.no { background: #1b1217; color: #fff; }
.verify .offers.yes { background: #dff5e5; color: #165932; }
@keyframes shine {
  0%, 15% { transform: translateX(-110%); }
  76%, 100% { transform: translateX(110%); }
}
.card-top, .card-bottom { display: flex; align-items: center; justify-content: space-between; gap: .75rem; }
.card-top { flex-wrap: wrap; }
.card h1, .verify h1 {
  margin: 2rem 0 .35rem;
  font: 700 clamp(1.85rem, 7vw, 2.45rem)/1.1 Georgia, serif;
  overflow-wrap: anywhere;
}
.plan { font-weight: 650; }
.card-bottom { border-top: 1px solid #ffffff6e; margin-top: 1.35rem; padding-top: .85rem; }
.card-bottom p { font-size: .9rem; }
.clock { font-variant-numeric: tabular-nums; white-space: nowrap; font-weight: 650; }
.badge {
  display: inline-flex;
  align-items: center;
  gap: .35em;
  border-radius: 2em;
  padding: .24em .75em;
  background: #f4e1e5;
  color: #792937;
  font-size: .9rem;
  font-weight: 750;
  white-space: nowrap;
}
.badge.valid { background: #dff5e5; color: #165932; }
.verify {
  padding: 2rem 1.25rem;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 1.25rem;
  text-align: center;
}
.verify .badge { font-size: 2rem; padding: .5rem 1.25rem; }
.verify h1 { margin-top: 1.25rem; }
.verify .clock { display: inline-block; margin-top: 1.5rem; color: var(--muted); }
.wallets { display: flex; flex-wrap: wrap; justify-content: center; gap: .5rem; margin-top: 1rem; }
.wallet {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .48rem;
  min-height: 3rem;
  border: 1px solid #4d4d4d;
  border-radius: .6rem;
  padding: .45rem .75rem;
  color: white;
  background: #151515;
  text-decoration: none;
  font-size: .83rem;
  font-weight: 650;
}
.wallet svg { width: 1.35rem; height: 1.35rem; }
.qr-panel {
  display: grid;
  justify-items: center;
  gap: .35rem;
  width: max-content;
  max-width: 100%;
  margin: 1rem auto 0;
  padding: .55rem .8rem .75rem;
  border: 1px solid var(--line);
  border-radius: 1rem;
  background: #fff;
  font-size: .9rem;
  font-weight: 650;
}
.qr-panel svg { display: block; width: 9rem; max-width: 100%; height: auto; }
.motion {
  display: block;
  min-height: 44px;
  margin: .25rem auto 0;
  padding: .25rem .6rem;
  border: 0;
  color: var(--muted);
  background: transparent;
  font-size: .82rem;
}
.motion[hidden] { display: none; }
.admin-head { margin-bottom: 1rem; }
.admin-head h1 { margin-top: .65rem; font-size: 1.6rem; }
.signed-in { color: var(--muted); overflow-wrap: anywhere; }
.panel { padding: 1rem; background: white; border: 1px solid var(--line); border-radius: 1rem; }
.panel + .panel { margin-top: 1rem; }
form, .fields { display: grid; gap: .75rem; }
.field, .issued label { display: grid; gap: .2rem; font-weight: 650; }
.fields input, .fields select, .issued input {
  width: 100%;
  min-width: 0;
  min-height: 3rem;
  padding: .5rem .65rem;
  border-radius: .5rem;
  border: 1px solid #897880;
  background: white;
  color: var(--ink);
  font-weight: 400;
}
.action {
  width: fit-content;
  min-height: 3rem;
  border: 1px solid transparent;
  border-radius: .55rem;
  padding: .5rem .85rem;
  color: white;
  background: var(--pink);
  font-weight: 700;
}
.action.secondary { color: var(--pink); background: white; border-color: var(--line); }
.action:disabled { opacity: .7; cursor: wait; }
.form-error { color: #792937; }
.form-error:empty { position: absolute; }
.issued { margin-bottom: 1rem; border-color: #93bb9c; }
.issued-controls { display: flex; align-items: end; gap: .5rem; }
.issued-controls label { flex: 1; min-width: 0; }
.issued-controls button { white-space: nowrap; }
.cards h2 { margin-bottom: .5rem; }
.cards ul { margin: 0; padding: 0; list-style: none; }
.cards li + li { border-top: 1px solid var(--line); }
summary { padding: .7rem 0; cursor: pointer; }
summary strong { overflow-wrap: anywhere; }
summary .badge { margin-left: .3rem; }
summary .card-meta { display: block; padding-left: 1.1rem; color: var(--muted); font-size: .9rem; }
.edit { padding: 0 0 1rem 1.1rem; }
.edit-links { display: flex; gap: .75rem; flex-wrap: wrap; align-items: center; }
.edit form + form { margin-top: .6rem; }
.link-alone { display: inline-block; margin: .5rem 0; }
@media (min-width: 42rem) {
  .fields { grid-template-columns: 2fr 1fr 1fr; }
  main { margin-top: 2rem; }
}
`;
