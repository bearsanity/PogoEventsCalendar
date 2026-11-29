import { describe, expect, it } from 'vitest';
import type { RawEvent } from './events';
import {
  eventStatus,
  formatDuration,
  formatRange,
  formatRelative,
  getGlance,
  toDate,
} from './time';

const event = (name: string, start: string | null, end: string | null): RawEvent => ({
  name,
  eventType: 'event',
  start,
  end,
});

const now = new Date('2026-12-01T12:00:00Z');

describe('toDate', () => {
  it('parses ISO dates and rejects empty or invalid ones', () => {
    expect(toDate('2026-12-01T12:00:00Z')?.toISOString()).toBe('2026-12-01T12:00:00.000Z');
    expect(toDate(null)).toBeNull();
    expect(toDate('nonsense')).toBeNull();
  });
});

describe('eventStatus', () => {
  it('knows upcoming, live and ended events', () => {
    expect(eventStatus(event('a', '2026-12-02T00:00:00Z', null), now)).toBe('upcoming');
    expect(eventStatus(event('b', '2026-11-30T00:00:00Z', '2026-12-03T00:00:00Z'), now)).toBe(
      'live',
    );
    expect(eventStatus(event('c', '2026-11-01T00:00:00Z', '2026-11-02T00:00:00Z'), now)).toBe(
      'ended',
    );
    expect(eventStatus(event('d', null, null), now)).toBeNull();
  });
});

describe('getGlance', () => {
  it('lists live events by end time and the next 7 days by start time', () => {
    const events = [
      event('ends later', '2026-11-30T00:00:00Z', '2026-12-05T00:00:00Z'),
      event('ends soon', '2026-11-30T00:00:00Z', '2026-12-01T13:00:00Z'),
      event('in 3 days', '2026-12-04T12:00:00Z', null),
      event('tomorrow', '2026-12-02T12:00:00Z', '2026-12-02T13:00:00Z'),
      event('in 2 weeks', '2026-12-15T12:00:00Z', null),
      event('over', '2026-11-01T00:00:00Z', '2026-11-02T00:00:00Z'),
    ];
    const glance = getGlance(events, now);
    expect(glance.live.map((e) => e.name)).toEqual(['ends soon', 'ends later']);
    expect(glance.upcoming.map((e) => e.name)).toEqual(['tomorrow', 'in 3 days']);
  });
});

describe('formatting', () => {
  it('formats a range in the given locale and time zone', () => {
    const start = new Date('2026-12-12T14:00:00Z');
    const end = new Date('2026-12-12T17:00:00Z');
    const options = { locale: 'en-US', timeZone: 'UTC' };
    expect(formatRange(start, end, options)).toMatch(/Sat, Dec 12, 2:00\s?–\s?5:00\sPM/);
    expect(formatRange(start, null, options)).toMatch(/Sat, Dec 12, 2:00\sPM/);
  });

  it('formats durations', () => {
    expect(formatDuration(45 * 60_000)).toBe('45 minutes');
    expect(formatDuration(3 * 3_600_000)).toBe('3 hours');
    expect(formatDuration(90 * 60_000)).toBe('1 hour, 30 minutes');
    expect(formatDuration(2 * 86_400_000 + 4 * 3_600_000)).toBe('2 days, 4 hours');
  });

  it('formats relative times with sensible units', () => {
    const at = (ms: number) => new Date(now.getTime() + ms);
    expect(formatRelative(at(20 * 60_000), now, 'en')).toBe('in 20 minutes');
    expect(formatRelative(at(5 * 3_600_000), now, 'en')).toBe('in 5 hours');
    expect(formatRelative(at(3 * 86_400_000), now, 'en')).toBe('in 3 days');
    expect(formatRelative(at(-2 * 3_600_000), now, 'en')).toBe('2 hours ago');
  });
});
