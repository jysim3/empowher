// Every rule about where an event stands in time lives here, so the site and
// scripts/event-state.test.ts use the same code. No imports: Node runs the test directly.

export interface EventTiming {
  start?: Date;
  end?: Date;
  status?: string;
  registrationUrl?: string;
}

export type BookingState = 'Cancelled' | 'Ended' | 'Sold out' | 'Registration closed'
  | 'Open for registration' | 'Registration link to come';

/** When an event is over. With no end time, or one before the start (a rescheduled event), a day after it starts. */
export function eventFinish(start: Date, end?: Date): Date {
  return end && end > start ? end : new Date(start.valueOf() + 864e5);
}

/** Over: moves to the past-events archive and shows Ended. */
export function hasEnded({ start, end }: EventTiming, now: Date): boolean {
  return Boolean(start && eventFinish(start, end) < now);
}

/** Started, not over and not cancelled: listed as happening now on /events. */
export function isOnNow(event: EventTiming, now: Date): boolean {
  return Boolean(event.start && event.start < now && !hasEnded(event, now) && event.status !== 'cancelled');
}

/** Still to start and not cancelled: worth recommending on the cover and under "More to come". */
export function isComingUp({ start, status }: EventTiming, now: Date): boolean {
  return Boolean(start && start >= now && status !== 'cancelled');
}

/** The host a registration link leads to, or '' when the link cannot be read (the editor preview redraws while it is half typed). */
export function bookingHost(url = ''): string {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
}

export function bookingState(event: EventTiming, now: Date): BookingState {
  const { start, status } = event;
  const open = isComingUp(event, now) && (!status || status === 'scheduled');
  return status === 'cancelled' ? 'Cancelled'
    : hasEnded(event, now) ? 'Ended'
    : status === 'sold-out' ? 'Sold out'
    : status === 'closed' || !start ? 'Registration closed'
    : open && bookingHost(event.registrationUrl) ? 'Open for registration'
    : open ? 'Registration link to come'
    : 'Registration closed';
}
