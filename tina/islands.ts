import { requestWithMetadata } from '@tinacms/astro/data';
import type { IslandRegistry } from '@tinacms/astro/experimental';
import client from './__generated__/client';
import EventPreview from './EventPreview.astro';

export const getEvent = (slug: string) =>
  requestWithMetadata(client.queries.events({ relativePath: `${slug}.md` }), { priority: 'primary' });

export const islands: IslandRegistry = {
  event: {
    fetch: (_request, params) => getEvent(params.get('slug') ?? ''),
    component: EventPreview,
    wrapper: { tag: 'article' },
    propsFromData: (result) => ({ event: (result as { data: { events: unknown } }).data.events }),
  },
};
