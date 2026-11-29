import type { RawEvent } from './events';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * Parses a ScrapedDuck date. Times without an offset are local "game time" and
 * parse as local, like FullCalendar does; times with a trailing Z are UTC.
 */
export function toDate(value: string | null): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export type EventStatus = 'live' | 'upcoming' | 'ended';

export function eventStatus(event: RawEvent, now: Date): EventStatus | null {
  const start = toDate(event.start);
  if (!start) return null;
  const end = toDate(event.end) ?? start;
  if (now < start) return 'upcoming';
  if (now < end) return 'live';
  return 'ended';
}

export interface Glance {
  live: RawEvent[];
  upcoming: RawEvent[];
}

/**
 * What's on right now (soonest to end first) and what starts within `withinDays`
 * (soonest first).
 */
export function getGlance(events: readonly RawEvent[], now: Date, withinDays = 7): Glance {
  const horizon = now.getTime() + withinDays * DAY;
  const time = (value: string | null) => toDate(value)?.getTime() ?? Infinity;
  const live = events
    .filter((event) => eventStatus(event, now) === 'live')
    .sort((a, b) => time(a.end) - time(b.end));
  const upcoming = events
    .filter((event) => eventStatus(event, now) === 'upcoming' && time(event.start) <= horizon)
    .sort((a, b) => time(a.start) - time(b.start));
  return { live, upcoming };
}

export interface FormatOptions {
  locale?: string;
  timeZone?: string;
}

/** "Sat, Dec 12, 2:00 – 5:00 PM", or one date if there's no end. */
export function formatRange(start: Date, end: Date | null, options: FormatOptions = {}): string {
  const format = new Intl.DateTimeFormat(options.locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: options.timeZone,
  });
  if (!end || end.getTime() === start.getTime()) return format.format(start);
  return format.formatRange(start, end);
}

/** "45 minutes", "3 hours", "2 days, 4 hours". */
export function formatDuration(ms: number): string {
  const days = Math.floor(ms / DAY);
  const hours = Math.floor((ms % DAY) / HOUR);
  const minutes = Math.round((ms % HOUR) / MINUTE);
  const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;
  if (days > 0)
    return hours > 0 ? `${plural(days, 'day')}, ${plural(hours, 'hour')}` : plural(days, 'day');
  if (hours > 0)
    return minutes > 0
      ? `${plural(hours, 'hour')}, ${plural(minutes, 'minute')}`
      : plural(hours, 'hour');
  return plural(Math.max(minutes, 1), 'minute');
}

/** "in 20 minutes", "in 5 hours", "in 3 days", "2 hours ago". */
export function formatRelative(target: Date, now: Date, locale?: string): string {
  const diff = target.getTime() - now.getTime();
  const abs = Math.abs(diff);
  const format = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  if (abs < HOUR) return format.format(Math.round(diff / MINUTE), 'minute');
  if (abs < 2 * DAY) return format.format(Math.round(diff / HOUR), 'hour');
  return format.format(Math.round(diff / DAY), 'day');
}

/** The user's time zone, e.g. "Europe/London", for the "times are local" note. */
export function localTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
