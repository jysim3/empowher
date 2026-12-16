import React from 'react';
import { defineConfig, wrapFieldsWithMeta } from 'tinacms';

// The browser's own date and time picker, which keeps plain local time (no time zone).
const LocalTime = wrapFieldsWithMeta(({ input }) => (
  <input type="datetime-local" {...input} value={input.value || ''}
    style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '6px' }} />
));
const fileName = (value: unknown) => (typeof value === 'string' ? value.split('/').pop() : '');
const hidden = { component: () => null };

export default defineConfig({
  branch: 'local', clientId: '', token: '', // local trial: no TinaCloud account
  build: { publicFolder: 'public', outputFolder: 'admin' },
  media: { tina: { publicFolder: 'src', mediaRoot: 'assets/events' } },
  schema: {
    collections: [{
      name: 'events', label: 'Events', path: 'src/content/events', format: 'md',
      ui: {
        router: ({ document }) => `/preview/events/${document._sys.filename}/`,
        allowedActions: { delete: false },
      },
      fields: [
        { name: 'title', label: 'Event name', type: 'string', isTitle: true, required: true },
        { name: 'status', label: 'Status', type: 'string', options: [
          { value: 'scheduled', label: 'Open for registration' }, { value: 'sold-out', label: 'Sold out' },
          { value: 'closed', label: 'Registration closed' }, { value: 'cancelled', label: 'Cancelled' }] },
        { name: 'start', label: 'Starts', type: 'string', ui: { component: LocalTime } },
        { name: 'end', label: 'Ends', type: 'string', ui: { component: LocalTime } },
        { name: 'venue', label: 'Venue', type: 'string', required: true },
        { name: 'locality', label: 'Suburb', type: 'string', required: true },
        { name: 'address', label: 'Full address', type: 'string', required: true },
        { name: 'summary', label: 'Short summary', type: 'string', required: true, ui: { component: 'textarea' } },
        { name: 'registrationUrl', label: 'Registration link', type: 'string', required: true },
        { name: 'image', label: 'Photo or poster', type: 'image', ui: {
          parse: (value: unknown) => (fileName(value) ? `../../assets/events/${fileName(value)}` : ''),
          format: (value: unknown) => (fileName(value) ? `/assets/events/${fileName(value)}` : '') } as never },
        { name: 'imageAlt', label: 'Photo description', type: 'string' },
        { name: 'sourceImage', type: 'string', ui: hidden as never },
        { name: 'body', label: 'Full description', type: 'rich-text', isBody: true },
      ],
    }],
  },
});
