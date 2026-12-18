import { getCollection } from 'astro:content';
import { isComingUp } from '../lib/event-state';
import { siteNow } from '../lib/now';
import { visible } from '../lib/visible';

/** Events still to start, soonest first: the ones worth recommending. The site rebuilds hourly. */
export async function upcomingEvents(excludeId?: string) {
  const now = siteNow();
  return (await getCollection('events', visible))
    .filter(({ id, data }) => id !== excludeId && isComingUp(data, now))
    .sort((a, b) => a.data.start!.valueOf() - b.data.start!.valueOf());
}
