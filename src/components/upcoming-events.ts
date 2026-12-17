import { getCollection } from 'astro:content';
import { visible } from '../lib/visible';

/** Events still to start, soonest first: the ones worth recommending. The site rebuilds hourly. */
export async function upcomingEvents(excludeId?: string) {
  const now = new Date();
  return (await getCollection('events', visible))
    .filter(({ id, data }) => id !== excludeId && data.start && data.start >= now && data.status !== 'cancelled')
    .sort((a, b) => a.data.start!.valueOf() - b.data.start!.valueOf());
}
