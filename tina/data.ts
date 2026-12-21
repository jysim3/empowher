import { requestWithMetadata } from '@tinacms/astro/data';
import client from './__generated__/client';
import { photoUrl } from './photo';

const primary = { priority: 'primary' } as const;
const all = { first: 1000 };

/** Everything saved, with the item being edited swapped for what is in the form right now. */
function withEdited<T extends { hidden?: boolean | null; _sys: { filename: string } }>(
  edges: ({ node?: T | null } | null)[] | null | undefined, slug: string, edited: Partial<T> | null,
) {
  return (edges ?? [])
    .flatMap((edge) => (edge?.node ? [edge.node] : []))
    .map((item) => (item._sys.filename === slug ? { ...item, ...edited, hidden: false } : item))
    .filter((item) => !item.hidden);
}

export const getEvent = (slug: string) =>
  requestWithMetadata(client.queries.events({ relativePath: `${slug}.md` }), primary);

export async function getSponsors(slug: string) {
  const edited = await requestWithMetadata(client.queries.sponsors({ relativePath: `${slug}.md` }), primary);
  const { data } = await client.queries.sponsorsConnection(all);
  return withEdited(data.sponsorsConnection.edges, slug, edited.data.sponsors)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map(({ name, logo, _sys }) => ({ name: name ?? '', logo: photoUrl(logo), edited: _sys.filename === slug }));
}

export async function getPartners(slug: string) {
  const edited = await requestWithMetadata(client.queries.partners({ relativePath: `${slug}.md` }), primary);
  const { data } = await client.queries.partnersConnection(all);
  return withEdited(data.partnersConnection.edges, slug, edited.data.partners)
    .map(({ name, deal, details, locality, logo, link, order, _sys }) => ({
      name: name ?? '', deal: deal ?? '', details: details || undefined, locality: locality || undefined,
      logo: photoUrl(logo), link: /^https?:\/\//i.test(link ?? '') ? link : undefined, order: order ?? undefined,
      edited: _sys.filename === slug,
    }));
}

/** With a slug the issue is being edited; without one, the coming-soon line is. */
export async function getMagazine(slug: string) {
  const noticeQuery = client.queries.notice({ relativePath: 'magazine.json' });
  const notice = slug ? (await noticeQuery).data : (await requestWithMetadata(noticeQuery, primary)).data;
  const edited = slug
    ? (await requestWithMetadata(client.queries.issues({ relativePath: `${slug}.json` }), primary)).data.issues
    : null;
  const { data } = await client.queries.issuesConnection(all);
  const issues = withEdited(data.issuesConnection.edges, slug, edited)
    .sort((a, b) => (b.issueNumber ?? 0) - (a.issueNumber ?? 0))
    .map((issue) => ({
      title: issue.title ?? '', issueNumber: issue.issueNumber ?? 0, issuuUrl: issue.issuuUrl ?? '',
      cover: photoUrl(issue.cover),
      // Half-typed months are left out until they are complete.
      date: /^\d{4}-(0[1-9]|1[0-2])$/.test(issue.date ?? '') ? issue.date! : undefined,
    }));
  return { issues, comingSoon: notice.notice?.comingSoon ?? undefined };
}

const collections = ['home', 'pages', 'programs', 'members', 'posts', 'faq', 'plans', 'committee', 'speakers', 'hotlines'] as const;
type Collection = typeof collections[number];

export async function getPreview(collection: string, slug: string) {
  if (collection === 'magazine') return { slug: 'magazine', ...await getMagazine(slug) };
  if (collection === 'sponsors') return { slug: 'sponsors-intro', sponsors: await getSponsors(slug) };
  if (collection === 'partners' && slug) return { slug: 'partners', partners: await getPartners(slug) };
  if (!collections.includes(collection as Collection) || !slug) return;
  const extension = collection === 'home' || collection === 'plans' ? 'json' : 'md';
  const query = client.queries[collection as Collection]({ relativePath: `${slug}.${extension}` });
  const { data } = await requestWithMetadata<Record<string, unknown>>(query, primary);
  const item = data[collection];
  if (item) return { collection, slug, item };
}
