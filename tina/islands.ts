import type { IslandRegistry } from '@tinacms/astro/experimental';
import Preview from './Preview.astro';
import { getEvent, getPreview } from './data';
import EventPreview from './EventPreview.astro';

const slugOf = (params: URLSearchParams) => params.get('slug') ?? '';

export const islands = {
  event: {
    fetch: (_request, params) => getEvent(slugOf(params)),
    component: EventPreview,
    wrapper: { tag: 'article' },
    propsFromData: (result) => ({ event: (result as Awaited<ReturnType<typeof getEvent>>).data.events }),
  },
  page: {
    fetch: (_request, params) => getPreview(params.get('collection') ?? '', slugOf(params)),
    component: Preview,
    wrapper: { tag: 'main' },
    propsFromData: (preview) => ({ preview }),
  },
} satisfies IslandRegistry;
