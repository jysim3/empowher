export const SYDNEY = 'Australia/Sydney';

const calendar = new Intl.DateTimeFormat('en-CA', { timeZone: SYDNEY, dateStyle: 'short' });
const display = new Intl.DateTimeFormat('en-AU', {
  timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric',
});
const offset = new Intl.DateTimeFormat('en-AU', {
  timeZone: SYDNEY, timeZoneName: 'longOffset',
});

export function sydneyDate(now: Date): string {
  return calendar.format(now);
}

export function expiryLabel(expires: string): string {
  return display.format(new Date(`${expires}T00:00:00Z`));
}

export function isExpiryDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.valueOf()) && date.toISOString().startsWith(value);
}

export function defaultExpiry(now: Date): string {
  const date = new Date(`${sydneyDate(now)}T00:00:00Z`);
  const month = date.getUTCMonth();
  date.setUTCFullYear(date.getUTCFullYear() + 1);
  if (date.getUTCMonth() !== month) date.setUTCDate(0);
  return date.toISOString().slice(0, 10);
}

export function expiryEnd(expires: string): string {
  // Noon UTC is 22:00 or 23:00 in Sydney, after any DST transition that day.
  const evening = new Date(`${expires}T12:00:00Z`);
  const zone = offset.formatToParts(evening).find(part => part.type === 'timeZoneName')!.value;
  return new Date(`${expires}T23:59:59.999${zone.slice(3)}`).toISOString();
}
