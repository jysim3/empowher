/** Hidden items may be unfinished. The website's own check (src/content.config.ts) has the same rule. */
export const needed = (value: unknown, all?: { hidden?: boolean }): string | undefined =>
  !value && !all?.hidden ? 'Fill this in, or hide it from the website' : undefined;
export const link = (value?: string, all?: { hidden?: boolean }): string | undefined =>
  value && (!URL.canParse(value) || !/^https:\/\/[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+([/?#]\S*)?$/.test(value))
    ? 'Paste the full link, starting with https://' : needed(value, all);

/** Photos are stored as "../../assets/<folder>/x.jpg"; the picker works with "/assets/<folder>/x.jpg". */
export const photo = (name: string, label: string, folder: string, validate?: typeof needed) => ({
  name, label, type: 'image' as const,
  accept: ['jpg', 'jpeg', 'png', 'webp'],
  uploadDir: () => folder,
  ui: {
    validate,
    parse: (value: unknown) => (typeof value === 'string' && value ? value.replace(/^.*?assets\//, '../../assets/') : ''),
    format: (value: unknown) => (typeof value === 'string' && value ? value.replace(/^.*?assets\//, '/assets/') : ''),
  },
});
export const keep = (name: string) => ({ name, type: 'string', ui: { component: () => null } });

export const positive = (name: string, label: string) => ({
  name, label, type: 'number', required: true,
  ui: { validate: (v: unknown) => Number.isSafeInteger(Number(v)) && Number(v) > 0 ? undefined : 'Use a whole number, 1 or more' },
});
export const order = { ...positive('order', 'Position on the page'), description: '1 is shown first.' };

export const slugify = (text = '') =>
  text.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export const hidden = {
  name: 'hidden', label: 'Hide from the website', type: 'boolean',
  description: 'Turn this off when it is ready for everyone to see.',
};
