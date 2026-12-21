import React from 'react';
import { wrapFieldsWithMeta, type TinaCMS } from 'tinacms';
import { PageLists, pageListStyles, previewPath } from './PageLists';

// The browser's own date and time picker, which keeps plain local time (no time zone).
const LocalTime = wrapFieldsWithMeta(({ input }) => (
  <input type="datetime-local" {...input} value={input.value || ''}
    style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '6px' }} />
));

// Tina's "create" screen asks for what names the item before opening its live preview.
// Partners are published on creation, so their member deal is also needed.
const asked = ['title', 'start', 'name', 'issueNumber', 'question'];
const asksFor = (formId: string, field: string) =>
  (field === 'deal' && formId.includes('/partners/')) ||
  (asked.includes(field) && !(field === 'title' && formId.includes('/speakers/'))); // a speaker's job title

// Tina's empty panel talks to developers; say what to do instead.
const emptyPanel = `
  div:has(> p > a[href$="/visual-editing-setup"]) > p { display: none; }
  div:has(> p > a[href$="/visual-editing-setup"])::before {
    content: "This page cannot be edited here yet. Open the menu ☰ at the top and choose what to change.";
    white-space: pre-line; font-size: 16px; line-height: 1.5; max-width: 18rem;
  }`;
function showPageField(id: string, field: string) {
  const page = id.match(/(?:^|\/)pages\/([^/]+)\.md$/)?.[1];
  if (!page) return true;
  switch (field) {
    case 'title': return page !== 'volunteer-intro';
    case 'lede': return !['blog', 'faq', 'women', 'volunteer-intro'].includes(page);
    case 'image': return page === 'committee';
    case 'paragraphs': return page === 'women';
    case 'boldLine': return page === 'magazine';
    case 'emergencyHeading':
    case 'emergencyText':
    case 'emergencyLink':
    case 'serviceNote': return page === 'hotline';
    case 'cards': return page === 'get-involved';
    case 'body': return ['about', 'committee', 'contact', 'get-involved', 'sponsors-intro', 'volunteer-intro', 'womens-health'].includes(page);
    default: return true;
  }
}

const ready = new WeakSet<TinaCMS>();

export function setUpEditor(cms: TinaCMS) {
  if (ready.has(cms)) return cms; // React runs this twice in development
  ready.add(cms);

  if (/^(#\/?)?$/.test(window.location.hash)) window.location.hash = '#/~/';
  const style = document.createElement('style');
  style.textContent = emptyPanel + pageListStyles;
  document.head.append(style);

  cms.fields.add({ name: 'local-time', Component: LocalTime });
  cms.fields.add({ name: 'page-lists', Component: PageLists });
  const shorten = (plugin: any) => {
    const Original = plugin.Component;
    plugin.Component = (props: any) =>
      (props.tinaForm?.crudType === 'create' && !asksFor(props.tinaForm.id, props.field.name)) ||
      !showPageField(props.tinaForm?.id ?? '', props.field.name) ? null : <Original {...props} />;
    return plugin;
  };
  for (const plugin of cms.fields.all()) shorten(plugin);
  // The text editor field arrives later, once its code has loaded.
  const add = cms.fields.add.bind(cms.fields);
  cms.fields.add = (plugin: any) => add(shorten({ ...plugin }));

  // Uploading a second "poster.jpg" would replace the first one, on whichever event uses it.
  const persist = cms.media.persist.bind(cms.media);
  cms.media.persist = (uploads) => persist(uploads.map(({ directory, file }) => ({
    directory,
    file: new File([file], file.name.replace(/(\.[^.]+)$/, `-${Date.now().toString(36)}$1`), { type: file.type }),
  })));

  cms.events.subscribe('alerts:add', ({ alert }: any) => {
    const collection = window.location.hash.match(/^#\/collections\/new\/([^/]+)/)?.[1];
    if (!collection || alert.message !== 'Document created!') return;
    const form = cms.state.forms.find(({ tinaForm }: any) => tinaForm.id === cms.state.activeFormId);
    const filename = form?.tinaForm.values?.filename;
    // Tina goes back to the list 10 ms after this message; open the preview after that.
    if (filename) setTimeout(() => { window.location.hash = previewPath(collection, filename); }, 100);
  });
  return cms;
}
