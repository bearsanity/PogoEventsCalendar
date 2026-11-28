import { describe, expect, it } from 'vitest';
import { sampleFeed } from '../test/fixtures';
import {
  colorForType,
  EVENT_COLORS,
  EVENT_TEXT_COLOR,
  FALLBACK_COLOR,
  mapToCalendarEvents,
  parseRawEvents,
  safeHttpUrl,
  type RawEvent,
} from './events';

const raw = (overrides: Partial<RawEvent> = {}): RawEvent => ({
  eventID: 'id-1',
  name: 'Community Day',
  eventType: 'community-day',
  link: 'https://leekduck.com/events/cd/',
  start: '2026-12-12T14:00:00.000',
  end: '2026-12-12T17:00:00.000',
  ...overrides,
});

describe('parseRawEvents', () => {
  it('parses the real feed sample', () => {
    const events = parseRawEvents(sampleFeed);
    expect(events).toHaveLength(15);
    expect(events[0]).toEqual({
      eventID: 'raidhour20261125',
      name: 'Deoxys (Normal, Defense, Attack, and Speed Formes) Raid Hour',
      eventType: 'raid-hour',
      link: 'https://leekduck.com/events/raidhour20261125/',
      start: null,
      end: null,
    });
  });

  it('throws when the payload is not an array', () => {
    expect(() => parseRawEvents({ events: [] })).toThrow('Unexpected event data format');
    expect(() => parseRawEvents(null)).toThrow();
  });

  it('drops entries without a name or event type instead of failing', () => {
    const events = parseRawEvents([
      null,
      'nope',
      { name: 'No type' },
      { eventType: 'event' },
      { name: '', eventType: 'event' },
      { name: 'Good', eventType: 'event', start: '2026-01-01T00:00:00.000', end: 42 },
    ]);
    expect(events).toEqual([
      {
        eventID: undefined,
        name: 'Good',
        eventType: 'event',
        link: undefined,
        start: '2026-01-01T00:00:00.000',
        end: null,
      },
    ]);
  });
});

describe('colorForType', () => {
  it('uses the palette for known types', () => {
    expect(colorForType('community-day')).toBe('#11d6b2');
    expect(colorForType('season')).toBe('#d61a88');
    expect(Object.keys(EVENT_COLORS)).toHaveLength(15);
  });

  it('falls back to grey for unknown types', () => {
    expect(colorForType('timed-research')).toBe(FALLBACK_COLOR);
  });
});

describe('safeHttpUrl', () => {
  it.each([
    ['https://leekduck.com/events/x/', 'https://leekduck.com/events/x/'],
    ['http://example.com', 'http://example.com/'],
  ])('keeps %s', (input, expected) => {
    expect(safeHttpUrl(input)).toBe(expected);
  });

  it.each([undefined, '', 'javascript:alert(1)', 'data:text/html,hi', '/relative', 'not a url'])(
    'rejects %s',
    (input) => {
      expect(safeHttpUrl(input)).toBeUndefined();
    },
  );
});

describe('mapToCalendarEvents', () => {
  it('maps a ScrapedDuck event to a FullCalendar event', () => {
    expect(mapToCalendarEvents([raw()])).toEqual([
      {
        id: 'id-1',
        title: 'Community Day',
        start: '2026-12-12T14:00:00.000',
        end: '2026-12-12T17:00:00.000',
        url: 'https://leekduck.com/events/cd/',
        backgroundColor: '#11d6b2',
        borderColor: '#11d6b2',
        textColor: EVENT_TEXT_COLOR,
        extendedProps: { eventType: 'community-day' },
      },
    ]);
  });

  it('skips events with no start date', () => {
    const events = mapToCalendarEvents(parseRawEvents(sampleFeed));
    expect(events).toHaveLength(14);
    expect(events.some((e) => e.id === 'raidhour20261125')).toBe(false);
  });

  it('keeps events with a start but no end', () => {
    const [event] = mapToCalendarEvents([raw({ end: null })]);
    expect(event?.end).toBeUndefined();
  });

  it('keeps UTC ("Z") timestamps as-is for FullCalendar to convert', () => {
    const [event] = mapToCalendarEvents([raw({ start: '2026-12-01T21:00:00.000Z' })]);
    expect(event?.start).toBe('2026-12-01T21:00:00.000Z');
  });

  it('drops non-http links and generates an id when missing', () => {
    const [event] = mapToCalendarEvents([raw({ eventID: undefined, link: 'javascript:alert(1)' })]);
    expect(event?.url).toBeUndefined();
    expect(event?.id).toBe('event-0');
  });

  it('colours unknown types grey', () => {
    const [event] = mapToCalendarEvents([raw({ eventType: 'brand-new-type' })]);
    expect(event?.backgroundColor).toBe(FALLBACK_COLOR);
  });
});
