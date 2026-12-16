import { getCollection, getEntry, render, type CollectionEntry } from 'astro:content';
import type { AstroComponentFactory } from 'astro/runtime/server/index.js';

export interface Body {
  Content: AstroComponentFactory;
  props?: Record<string, unknown>;
}

type Directory = 'committee' | 'faq' | 'hotlines' | 'plans' | 'speakers';
export type Edit<K extends Directory> = Body & { id: string; data: CollectionEntry<K>['data'] };

export async function blogPosts() {
  return (await getCollection('posts')).sort((a, b) => b.data.published.valueOf() - a.data.published.valueOf());
}

export const primaryJoinFor = (slug: string) => !['blog', 'magazine', 'membership'].includes(slug);

export async function pageContent(id: string) {
  const page = await getEntry('pages', id);
  if (!page) throw new Error(`Missing page: ${id}`);
  return { data: page.data, props: {}, Content: (await render(page)).Content };
}

export async function directory<K extends Directory>(collection: K, edited?: Edit<K>) {
  const entries: CollectionEntry<K>[] = await getCollection(collection);
  return entries.map(entry => entry.id === edited?.id ? edited : entry)
    .sort((a, b) => a.data.order - b.data.order);
}

export async function directoryBodies<K extends 'faq' | 'speakers'>(collection: K, edited?: Edit<K>) {
  const entries = await directory<K>(collection, edited);
  return Promise.all(entries.map(async entry => {
    if ('Content' in entry) return entry;
    return { ...entry, Content: (await render(entry)).Content, props: {} };
  }));
}

// Keep literal apostrophes in the former static paragraphs while escaping HTML in text nodes.
export const plainText = (value?: string) => (value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
