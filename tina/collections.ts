import { email } from 'zod/mini';
import { categoryNames } from '../src/data/categories';
import { keep, link, order, photo } from './fields';

const required = (value: unknown) => value ? undefined : 'Fill this in';
const text = (name: string, label: string, required = true) => ({ name, label, type: 'string', required });
const title = (name: string, label: string) => ({ ...text(name, label), isTitle: true });
const paragraph = (name: string, label: string, required = true) =>
  ({ ...text(name, label, required), ui: { component: 'textarea' } });
const body = (label: string) => ({ name: 'body', label, type: 'rich-text', isBody: true });
// A collapsed group has no mounted inputs, so check its fields on the group too.
type GroupField = {
  name: string;
  label: string;
  required?: boolean;
  ui?: { validate?: (value: any, values: any, meta: any) => string | undefined };
};
type Row = Record<string, string>;
function checkFields(fields: GroupField[], row: Row, initial?: Row) {
  for (const field of fields) {
    const value = row?.[field.name];
    const error = field.ui?.validate?.(value, row, { initial: initial?.[field.name] })
      ?? (field.required ? required(value) : undefined);
    if (error) return `${field.label} – ${error}`;
  }
}
const group = (name: string, label: string, fields: GroupField[]) => ({
  name, label, type: 'object', fields, ui: { validate: (value: Row) => checkFields(fields, value) },
});
const rows = (name: string, label: string, key: string, fields: GroupField[], check?: (items: Row[]) => string | undefined) => ({
  name, label, type: 'object', fields, list: true,
  ui: {
    itemProps: (item: Row) => ({ label: item?.[key] || label }),
    validate: (items: Row[], _: unknown, meta: { initial?: Row[] }) => {
      const error = check?.(items);
      if (error) return error;
      for (const [index, row] of (items ?? []).entries()) {
        const problem = checkFields(fields, row, meta?.initial?.[index]);
        if (problem) return `${row?.[key] || index + 1} – ${problem}`;
      }
    },
  },
});
const nonEmpty = (items?: unknown[]) => items?.length && items.every(Boolean) ? undefined : 'Add at least one entry';
const lines = (name: string, label: string) => ({
  ...text(name, label), list: true, ui: { validate: nonEmpty },
});
const destination = { ...text('href', 'Link'), description: 'Start with / for a page here or https:// for another website.',
  ui: { validate: (v: string) => /^\/(?![\/\\])\S*$/.test(v) ? undefined : v ? link(v) : required(v) } };
const website = (name: string, label: string, mandatory = false) => ({
  ...text(name, label, mandatory),
  ui: { validate: (value: string, _: unknown, meta: { initial?: string }) =>
    (!mandatory && !value) || (value === meta?.initial && value?.startsWith('http://')) ? undefined : value ? link(value) : required(value) },
});
const collection = (name: string, label: string, fields: unknown[], format = 'md') => ({
  name, label, fields, format, path: `src/content/${name}`,
  ui: {
    router: ({ document }: { document: { _sys: { filename: string } } }) => `/preview/${name}/${document._sys.filename}/`,
    allowedActions: { create: false, delete: false, createFolder: false, createNestedFolder: false },
  },
});

const homePhoto = [photo('photo', 'Photo', '', required), text('alt', 'Photo description')];
export const home = collection('home', 'Home', [
  group('hero', 'Welcome', [
    text('eyebrow', 'Small heading'), text('headline', 'Headline'),
    text('headlineEmphasis', 'Headline in italics'), paragraph('lede', 'Introduction'),
  ]),
  rows('highlights', 'Highlights', 'title', [
    text('title', 'Heading'), text('text', 'Text'), destination,
  ], items => items?.length === 3 ? undefined : 'Keep three highlights'),
  group('cover', 'Cover', [
    ...homePhoto, text('tag', 'Top line'), text('pill', 'Badge'), text('line', 'Heading'), text('credit', 'Credit'),
  ]),
  group('events', 'Events', [...homePhoto, text('caption', 'Caption')]),
  text('womenLine', 'Small heading beside EmpowHER Women'),
  paragraph('magazineText', 'Magazine introduction'),
  text('membershipHeading', 'Membership heading'), text('membershipLine', 'Small membership heading'),
  group('quote', 'Quote', [paragraph('text', 'Quote'), text('attribution', 'Quoted person')]),
], 'json');

export const pages = collection('pages', 'Pages', [
  title('title', 'Page heading'), text('label', 'Small heading'), paragraph('lede', 'Introduction', false),
  photo('image', 'Group photo', 'org/pages'),
  { ...text('paragraphs', 'Introduction paragraphs', false), list: true },
  text('boldLine', 'Line in bold', false),
  text('emergencyHeading', 'Emergency heading', false), text('emergencyText', 'Text before the phone number', false),
  text('emergencyLink', 'Phone link text', false), paragraph('serviceNote', 'Service information', false),
  body('Page text'),
  rows('cards', 'Ways to get involved', 'title', [
    text('title', 'Heading'), paragraph('text', 'Text'), text('linkLabel', 'Link text'), destination,
  ]),
  keep('sourceUrl'), keep('sourceImage'),
]);

export const directories = [
  collection('programs', 'Programmes', [
    title('title', 'Programme name'), text('label', 'Small heading'), paragraph('lede', 'Introduction'), order,
    rows('details', 'Event details', 'label', [
      text('label', 'Heading'), text('value', 'Details'), website('url', 'Link'),
    ]),
    body('Programme text'),
    rows('structuredSections', 'Sections', 'title', [
      text('title', 'Heading'),
      rows('items', 'Entries', 'name', [
        text('name', 'Name'), paragraph('description', 'Description'), website('url', 'Link'),
      ], nonEmpty),
    ]),
    rows('schedule', 'Event schedule', 'time', [text('time', 'Time'), paragraph('description', 'Description')]),
    { ...keep('sourceUrls'), list: true }, keep('hero'), keep('gallery'), { ...keep('relatedEvents'), list: true },
  ]),
  collection('members', 'EmpowHER Women', [
    title('name', 'Name'), text('role', 'Role in the directory'), text('profileTitle', 'Role on the profile', false),
    photo('portrait', 'Portrait', 'members'), text('portraitAlt', 'Portrait description'),
    body('Profile'), text('businessName', 'Business', false),
    { ...text('email', 'Email', false), ui: { validate: (v: string) => v && !email().safeParse(v).success ? 'Enter a valid email address' : undefined } },
    text('phone', 'Phone', false), text('address', 'Address', false), text('languages', 'Languages', false),
    rows('links', 'Links', 'label', [text('label', 'Link text'), website('url', 'Website', true)]),
    photo('banner', 'Banner', 'members'), text('bannerAlt', 'Banner description', false),
    { name: 'featuredOnHome', label: 'Show on the home page', type: 'boolean', required: true }, order,
    keep('sourceUrl'), keep('sourcePortrait'), keep('sourceBanner'),
  ]),
  collection('posts', 'Blog posts', [
    title('title', 'Heading'), paragraph('excerpt', 'Introduction'), photo('coverImage', 'Cover photo', 'blog'),
    text('imageAlt', 'Photo description', false), body('Story'),
    { ...text('categories', 'Categories', false), list: true, options: Object.entries(categoryNames).map(([value, label]) => ({ value, label })) },
    { ...text('tags', 'Tags', false), list: true },
    keep('author'), keep('published'), keep('updated'), keep('sourceImage'), keep('sourceUrl'),
  ]),
  collection('faq', 'Frequently asked questions', [
    title('question', 'Question'), text('category', 'Category'), body('Answer'), order,
  ]),
  collection('plans', 'Membership plans', [
    title('name', 'Plan name'),
    { name: 'yearlyPrice', label: 'Yearly price in dollars', type: 'number', required: true,
      ui: { validate: (v: number) => typeof v === 'number' && Number.isFinite(v) && v >= 0 ? undefined : 'Enter a price of zero or more' } },
    paragraph('description', 'Description'), lines('benefits', 'Benefits'),
    text('summary', 'Home page summary'), lines('summaryBenefits', 'Home page benefits'),
    keep('checkoutUrl'), order,
  ], 'json'),
  collection('committee', 'Committee', [
    title('name', 'Name'), text('role', 'Role'), order, keep('photo'), keep('photoAlt'), keep('sourceImage'),
  ]),
  collection('speakers', 'Speakers', [
    title('name', 'Name'), text('title', 'Title'), text('location', 'Location', false),
    photo('photo', 'Photo', 'org/speakers'), text('photoAlt', 'Photo description', false),
    body('Biography'), order, keep('sourceImage'),
  ]),
  collection('hotlines', 'Help hotlines', [
    title('name', 'Service name'), lines('phoneNumbers', 'Phone numbers'), text('hours', 'Opening hours', false),
    paragraph('description', 'Description', false), website('link', 'Website'), order,
  ]),
];
