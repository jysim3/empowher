import { eventGalleryOptions } from '../src/data/site';
import { defineConfig } from 'tinacms';
import { needed, link, photo, keep, order, positive, slugify, hidden } from './fields';
import { home, pages, directories } from './collections';
import { setUpEditor } from './editor';

export default defineConfig({
  branch: 'local', clientId: '', token: '', // runs on this computer: no TinaCloud account yet
  build: { publicFolder: 'public', outputFolder: 'admin' },
  media: { tina: { publicFolder: 'src', mediaRoot: 'assets' } },
  cmsCallback: setUpEditor,
  schema: {
    // Tina's field types reject shared field builders, so the list is checked by Tina's own build instead.
    collections: [
      home, pages,
      {
        name: 'events', label: 'Events', path: 'src/content/events', format: 'md',
        defaultItem: () => ({ status: 'scheduled', hidden: true }),
        ui: {
          router: ({ document }) => `/preview/events/${document._sys.filename}/`,
          // Posts link to events, and a deleted one would stop the site publishing.
          allowedActions: { delete: false, createFolder: false, createNestedFolder: false },
          filename: { readonly: true, slugify: (v) => slugify(`${v?.title ?? ''} ${(v?.start ?? '').slice(0, 10)}`) },
        },
        fields: [
          { name: 'title', label: 'Event name', type: 'string', isTitle: true, required: true },
          hidden,
          { name: 'status', label: 'Status', type: 'string', options: [
            { value: 'scheduled', label: 'Open for registration' }, { value: 'sold-out', label: 'Sold out' },
            { value: 'closed', label: 'Registration closed' }, { value: 'cancelled', label: 'Cancelled' }] },
          { name: 'start', label: 'Starts', type: 'string', description: 'Leave empty if the date is not decided.', ui: { component: 'local-time' } },
          { name: 'end', label: 'Ends', type: 'string', ui: { component: 'local-time',
            validate: (end, all) => (end && all?.start && end <= all.start ? 'The end must be after the start' : undefined) } },
          { name: 'venue', label: 'Venue', type: 'string', ui: { validate: needed } },
          { name: 'locality', label: 'Suburb', type: 'string', description: 'For events in Hong Kong write Hong Kong, so the time is right.', ui: { validate: needed } },
          { name: 'address', label: 'Full address', type: 'string', ui: { validate: needed } },
          { name: 'summary', label: 'Short summary', type: 'string', ui: { component: 'textarea', validate: needed } },
          { name: 'registrationUrl', label: 'Registration link', type: 'string', ui: { validate: link } },
          {
            name: 'gallery', label: 'Photos from', type: 'string',
            description: 'Photos for the top of the page. Leave empty to use the Coffee Meetup photo.',
            options: [{ value: '', label: 'Use the default photo' }, ...eventGalleryOptions],
          },
          photo('image', 'Photo or poster', 'events'),
          { name: 'imageAlt', label: 'Photo description', type: 'string', description: 'Read aloud to people who cannot see the photo.' },
          keep('sourceImage'),
          { name: 'body', label: 'Full description', type: 'rich-text', isBody: true },
        ],
      },
      {
        name: 'sponsors', label: 'Sponsors', path: 'src/content/sponsors', format: 'md',
        defaultItem: () => ({ hidden: true, order: 99 }),
        ui: {
          router: ({ document }) => `/preview/sponsors/${document._sys.filename}/`,
          allowedActions: { createFolder: false, createNestedFolder: false },
          filename: { readonly: true, slugify: (v) => slugify(v?.name) },
        },
        fields: [
          { name: 'name', label: 'Sponsor name', type: 'string', isTitle: true, required: true },
          hidden,
          photo('logo', 'Logo', 'org/sponsors'),
          order,
          keep('tier'), keep('link'), keep('sourceImage'),
        ],
      },
      {
        name: 'partners', label: 'Partners', path: 'src/content/partners', format: 'md',
        ui: {
          router: ({ document }) => `/preview/partners/${document._sys.filename}/`,
          allowedActions: { createFolder: false, createNestedFolder: false },
          filename: { readonly: true, slugify: (v) => slugify(v?.name) },
        },
        fields: [
          { name: 'name', label: 'Partner name', type: 'string', isTitle: true, required: true },
          { name: 'deal', label: 'Member deal', type: 'string', required: true, ui: {
            validate: (value) => value?.trim() ? undefined : 'Write the deal, for example 10% off',
          } },
          { name: 'details', label: 'Deal details', type: 'string', ui: { component: 'textarea' } },
          { name: 'locality', label: 'Location', type: 'string' },
          photo('logo', 'Logo', 'org/partners'),
          { name: 'link', label: 'Website link', type: 'string', ui: {
            validate: (value) => value && (!/^https:\/\/[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z][A-Za-z0-9-]*([\/?#]\S*)?$/.test(value) || !URL.canParse(value))
              ? 'Paste the full link, starting with https://' : undefined,
          } },
          { ...order, required: false, ui: {
            validate: (value) => value == null || value === '' ? undefined : order.ui.validate(value),
          } },
        ],
      },
      {
        name: 'issues', label: 'Magazine issues', path: 'src/content/issues', format: 'json',
        defaultItem: () => ({ hidden: true, title: 'EmpowHER Magazine cover' }),
        ui: {
          router: ({ document }) => `/preview/magazine/${document._sys.filename}/`,
          allowedActions: { createFolder: false, createNestedFolder: false },
          filename: { readonly: true, slugify: (v) => `issue-${v?.issueNumber ?? ''}` },
        },
        fields: [
          { name: 'title', label: 'Cover description', type: 'string', isTitle: true, required: true, description: 'For example: EmpowHER Magazine issue 4 cover' },
          hidden,
          positive('issueNumber', 'Issue number'),
          { name: 'date', label: 'Month published', type: 'string', description: 'Year and month, for example 2026-11',
            ui: { validate: (v) => (v && !/^\d{4}-(0[1-9]|1[0-2])$/.test(v) ? 'Write the year and month like 2026-11' : undefined) } },
          photo('cover', 'Cover picture', 'magazine', needed),
          { name: 'issuuUrl', label: 'Reading link', type: 'string', ui: { validate: link } },
        ],
      },
      {
        name: 'notice', label: 'Magazine: coming soon line', path: 'src/data', format: 'json', match: { include: 'magazine' },
        ui: { router: () => '/preview/magazine/', allowedActions: { create: false, delete: false, createFolder: false, createNestedFolder: false } },
        fields: [{ name: 'comingSoon', label: 'Coming soon line', type: 'string', description: 'Leave empty to hide it.' }],
      },
      ...directories,
    ] as never,
  },
});
