export type EventTimeZone = 'Asia/Hong_Kong' | 'Australia/Sydney';

/** Events run on Sydney time unless they are held in Hong Kong. */
export function eventTimeZone(locality: string): EventTimeZone {
  return locality.trim().toLowerCase() === 'hong kong' ? 'Asia/Hong_Kong' : 'Australia/Sydney';
}

/** Turn a local time such as "2026-02-26T10:00" into the exact moment it names in that time zone. */
export function localTimeToDate(local: string, timeZone: EventTimeZone): Date {
  const wall = Date.parse(`${local}Z`);
  const format = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' });
  const offsetAt = (moment: number) => {
    const name = format.formatToParts(moment).find((part) => part.type === 'timeZoneName')?.value ?? '';
    const [, sign, hours, minutes] = /GMT([+-])(\d{2}):(\d{2})/.exec(name) ?? [];
    return (sign === '-' ? -1 : 1) * (Number(hours) * 60 + Number(minutes)) * 60_000;
  };
  // The second pass corrects times close to a daylight-saving change.
  return new Date(wall - offsetAt(wall - offsetAt(wall)));
}

/** When an event is over. With no end time, or one before the start (a rescheduled event), a day after it starts. */
export function eventFinish(start: Date, end?: Date): Date {
  return end && end > start ? end : new Date(start.valueOf() + 864e5);
}
