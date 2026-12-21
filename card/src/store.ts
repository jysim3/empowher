import { isExpiryDate, sydneyDate } from './dates';

export const plans = { bronze: 'Bronze', silver: 'Silver', 'gold-biz': 'Gold Biz' } as const;
// Matches the plan benefits on the site: only these plans include merchant list offers.
export const offerPlans: ReadonlySet<string> = new Set(['silver', 'gold-biz']);
export const offersLabel = (plan: string) => offerPlans.has(plan) ? 'Included' : 'Not included';
export const memberNameLimit = 60;
export const cardId = /^[A-Za-z0-9_-]{22}$/;

interface CardFields {
  name: string;
  plan: keyof typeof plans;
  expires: string;
}

export interface Card extends CardFields {
  id: string;
  issuedAt: string;
  cancelled: boolean;
}

type CardRecord = Omit<Card, 'cancelled'>;
type StoredCard = CardRecord & { cancelled?: boolean };

export function randomId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

export function cardStatus(card: Pick<Card, 'cancelled' | 'expires'>, now: Date) {
  if (card.cancelled) return 'cancelled';
  return sydneyDate(now) > card.expires ? 'expired' : 'valid';
}

export function cardFields(form: FormData): CardFields | null {
  const rawName = form.get('name');
  const name = typeof rawName === 'string' ? rawName.trim() : '';
  const plan = form.get('plan');
  const expires = form.get('expires');
  if (!name || name.length > memberNameLimit || typeof plan !== 'string' ||
      !Object.hasOwn(plans, plan) || !isExpiryDate(expires)) return null;
  return { name, plan: plan as keyof typeof plans, expires };
}

async function withCancellation(kv: KVNamespace, card: StoredCard): Promise<Card> {
  const cancelledAt = await kv.get(`cancelled:${card.id}`);
  return { ...card, cancelled: cancelledAt !== null || card.cancelled === true };
}

export async function getCard(kv: KVNamespace, id: string): Promise<Card | null> {
  const card = await kv.get<StoredCard>(`card:${id}`, 'json');
  return card ? withCancellation(kv, card) : null;
}

async function cancelledIds(kv: KVNamespace): Promise<Set<string>> {
  const ids = new Set<string>();
  let cursor: string | undefined;
  do {
    const page = await kv.list({ prefix: 'cancelled:', cursor });
    for (const key of page.keys) ids.add(key.name.slice('cancelled:'.length));
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return ids;
}

// Two KV calls per 100 cards plus one per 1,000 cancellations, to stay far below the
// Workers Free limit of 50 subrequests per request.
export async function listCards(kv: KVNamespace): Promise<Card[]> {
  const cancelled = await cancelledIds(kv);
  const cards: Card[] = [];
  let cursor: string | undefined;
  do {
    const page = await kv.list({ prefix: 'card:', limit: 100, cursor });
    if (page.keys.length) {
      const members = await kv.get<StoredCard>(page.keys.map(key => key.name), 'json');
      for (const member of members.values()) {
        if (member) cards.push({ ...member, cancelled: cancelled.has(member.id) || member.cancelled === true });
      }
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return cards.sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));
}

export function saveCard(kv: KVNamespace, { id, name, plan, expires, issuedAt }: CardRecord) {
  return kv.put(`card:${id}`, JSON.stringify({ id, name, plan, expires, issuedAt }));
}

// Undo for a cancellation: drops the marker and rewrites the record without a legacy flag.
export async function restoreCard(kv: KVNamespace, card: Card) {
  await kv.delete(`cancelled:${card.id}`);
  await saveCard(kv, card);
}

export function cancelCard(kv: KVNamespace, id: string, now: Date) {
  return kv.put(`cancelled:${id}`, now.toISOString());
}
