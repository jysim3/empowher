// Run: node --test scripts/event-state.test.mjs (part of npm run validate).
// Each case is a timing bug found in review rounds 1-19 of issue #24.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bookingState, hasEnded, isComingUp, isOnNow } from '../src/lib/event-state.ts';

const at = (time) => new Date(`2027-03-06T${time}:00+11:00`);
const link = 'https://www.empowhersydney.com/event-details/x';
const coffee = { start: at('09:00'), end: at('11:00'), registrationUrl: link };
const expo = { start: at('10:00'), end: at('16:00'), registrationUrl: link };
const noEnd = { start: at('09:00'), registrationUrl: link };
const where = (event, now) =>
  ({ state: bookingState(event, now), comingUp: isComingUp(event, now), onNow: isOnNow(event, now), archived: hasEnded(event, now) });

test('before the start: open, recommended, not archived', () => {
  assert.deepEqual(where(coffee, at('08:00')), { state: 'Open for registration', comingUp: true, onNow: false, archived: false });
});

test('after the start, before the end: closed, no longer recommended, not archived (rounds 7, 18, 19, 20)', () => {
  assert.deepEqual(where(expo, at('11:00')), { state: 'Registration closed', comingUp: false, onNow: true, archived: false });
});

test('after the end: Ended and archived (round 1)', () => {
  assert.deepEqual(where(coffee, at('11:30')), { state: 'Ended', comingUp: false, onNow: false, archived: true });
});

test('no end time: over a day after the start (round 7)', () => {
  const nextDay = new Date(at('09:00').valueOf() + 864e5);
  assert.equal(bookingState(noEnd, at('20:00')), 'Registration closed');
  assert.equal(hasEnded(noEnd, at('20:00')), false);
  assert.equal(isOnNow(noEnd, at('20:00')), true);
  assert.equal(bookingState(noEnd, new Date(nextDay.valueOf() + 1)), 'Ended');
});

test('end before the start (rescheduled): a day after the start', () => {
  const moved = { start: at('09:00'), end: new Date('2027-03-01T11:00:00+11:00'), registrationUrl: link };
  assert.equal(bookingState(moved, at('12:00')), 'Registration closed');
});

test('sold out or closed booking still turns to Ended (rounds 8, 15)', () => {
  assert.equal(bookingState({ ...coffee, status: 'sold-out' }, at('08:00')), 'Sold out');
  assert.equal(bookingState({ ...coffee, status: 'sold-out' }, at('12:00')), 'Ended');
  assert.equal(bookingState({ ...coffee, status: 'closed' }, at('12:00')), 'Ended');
});

test('cancelled: never recommended, always Cancelled', () => {
  const off = { ...coffee, status: 'cancelled' };
  assert.deepEqual(where(off, at('08:00')), { state: 'Cancelled', comingUp: false, onNow: false, archived: false });
  assert.equal(bookingState(off, at('12:00')), 'Cancelled');
  assert.equal(isOnNow(off, at('10:00')), false, 'not happening now during its old time slot (round 21)');
});

test('missing or half-typed link: link to come, never Register (round 13)', () => {
  assert.equal(bookingState({ ...coffee, registrationUrl: '' }, at('08:00')), 'Registration link to come');
  assert.equal(bookingState({ ...coffee, registrationUrl: 'https://' }, at('08:00')), 'Registration link to come');
});

test('no date: closed, not recommended, not archived', () => {
  assert.deepEqual(where({ registrationUrl: link }, at('08:00')), { state: 'Registration closed', comingUp: false, onNow: false, archived: false });
});
