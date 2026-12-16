import type { IslandRegistry } from '@tinacms/astro/experimental';
import MagazineIssues from '../src/components/MagazineIssues.astro';
import SponsorGrid from '../src/components/SponsorGrid.astro';
import { getEvent, getMagazine, getSponsors } from './data';
import EventPreview from './EventPreview.astro';

const slugOf = (params: URLSearchParams) => params.get('slug') ?? '';
const section = { tag: 'section', className: 'section' };

export const islands = {
  event: {
    fetch: (_request, params) => getEvent(slugOf(params)),
    component: EventPreview,
    wrapper: { tag: 'article' },
    propsFromData: (result) => ({ event: (result as Awaited<ReturnType<typeof getEvent>>).data.events }),
  },
  sponsors: {
    fetch: (_request, params) => getSponsors(slugOf(params)),
    component: SponsorGrid,
    wrapper: section,
    propsFromData: (sponsors) => ({ sponsors }),
  },
  magazine: {
    fetch: (_request, params) => getMagazine(slugOf(params)),
    component: MagazineIssues,
    wrapper: section,
    propsFromData: (magazine) => magazine as Record<string, unknown>,
  },
} satisfies IslandRegistry;
