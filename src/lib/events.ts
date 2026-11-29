import type { EventInput } from '@fullcalendar/core';

/** Event data scraped from Leek Duck by ScrapedDuck. */
export const EVENTS_URL =
  'https://raw.githubusercontent.com/bigfoott/ScrapedDuck/data/events.min.json';

/** The fields we use from a ScrapedDuck event. Other fields are ignored. */
export interface RawEvent {
  eventID?: string;
  name: string;
  eventType: string;
  link?: string;
  /** ISO-8601. Usually local "game time" with no offset; some carry a trailing Z. */
  start: string | null;
  end: string | null;
}

/** Colour palette per event type (from @pixelator on Lospec, as in the original app). */
export const EVENT_COLORS: Readonly<Record<string, string>> = {
  'city-safari': '#f0c297',
  'community-day': '#11d6b2',
  event: '#78d7ff',
  'go-battle-league': '#3a7be3', // was #1e64d5; lightened to 5.1:1 contrast with black text
  'go-pass': '#928fb8',
  'max-battles': '#8c80c0',
  'max-mondays': '#c6d831',
  'pokemon-go-tour': '#77b02a',
  'pokemon-spotlight-hour': '#429058',
  'raid-battles': '#f5a15d',
  'raid-day': '#d46453',
  'raid-hour': '#d66078',
  research: '#ff7a7d',
  'research-day': '#ff417d',
  season: '#e42595', // was #d61a88; lightened to 5.0:1 contrast with black text
};

/** Used for event types that are not in the palette (new types appear over time). */
export const FALLBACK_COLOR = '#b0b7c3';

export const EVENT_TEXT_COLOR = '#000000';

export function colorForType(eventType: string): string {
  return EVENT_COLORS[eventType] ?? FALLBACK_COLOR;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value !== '' ? value : undefined;
}

/**
 * Validates the JSON from ScrapedDuck. Throws if it isn't an array; drops
 * entries without a name or event type rather than failing the whole feed.
 */
export function parseRawEvents(data: unknown): RawEvent[] {
  if (!Array.isArray(data)) {
    throw new Error('Unexpected event data format');
  }
  const events: RawEvent[] = [];
  for (const item of data) {
    if (!isRecord(item)) continue;
    const name = optionalString(item.name);
    const eventType = optionalString(item.eventType);
    if (!name || !eventType) continue;
    events.push({
      eventID: optionalString(item.eventID),
      name,
      eventType,
      link: optionalString(item.link),
      start: optionalString(item.start) ?? null,
      end: optionalString(item.end) ?? null,
    });
  }
  return events;
}

/** Only http(s) links are allowed; anything else is dropped. */
export function safeHttpUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Maps ScrapedDuck events to FullCalendar events. Events with no start date are skipped.
 * There's no `url`: clicking an event opens its details, which link to Leek Duck. The
 * original event rides along in `extendedProps.raw` for that.
 */
export function mapToCalendarEvents(rawEvents: readonly RawEvent[]): EventInput[] {
  return rawEvents.flatMap((event, index) => {
    if (!event.start) return [];
    const color = colorForType(event.eventType);
    return [
      {
        id: event.eventID ?? `event-${index}`,
        title: event.name,
        start: event.start,
        end: event.end ?? undefined,
        backgroundColor: color,
        borderColor: color,
        textColor: EVENT_TEXT_COLOR,
        extendedProps: { eventType: event.eventType, raw: event },
      },
    ];
  });
}
