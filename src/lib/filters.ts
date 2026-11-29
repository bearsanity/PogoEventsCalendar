import type { RawEvent } from './events';

/** Event types hidden until the user switches them on (same as the original app). */
export const DEFAULT_OFF_TYPES: readonly string[] = [
  'research',
  'go-pass',
  'go-battle-league',
  'season',
  'pokemon-go-tour',
  'city-safari',
];

/**
 * The user's explicit on/off choices, keyed by event type. Types missing from
 * the map fall back to their default, so new types from the feed just work.
 */
export type FilterState = Readonly<Record<string, boolean>>;

export function isDefaultEnabled(eventType: string): boolean {
  return !DEFAULT_OFF_TYPES.includes(eventType);
}

export function isTypeEnabled(state: FilterState, eventType: string): boolean {
  return state[eventType] ?? isDefaultEnabled(eventType);
}

export function setTypeEnabled(
  state: FilterState,
  eventType: string,
  enabled: boolean,
): FilterState {
  return { ...state, [eventType]: enabled };
}

export function areAllEnabled(state: FilterState, types: readonly string[]): boolean {
  return types.every((type) => isTypeEnabled(state, type));
}

/** Turns every given type on (`true`) or off (`false`). */
export function setAllEnabled(
  state: FilterState,
  types: readonly string[],
  enabled: boolean,
): FilterState {
  const next: Record<string, boolean> = { ...state };
  for (const type of types) next[type] = enabled;
  return next;
}

/** Forgets the user's choices, so every type is back to its default. */
export const DEFAULT_FILTERS: FilterState = {};

/** Unique event types, sorted alphabetically. */
export function getUniqueEventTypes(events: readonly RawEvent[]): string[] {
  return [...new Set(events.map((event) => event.eventType))].sort();
}

/** How many events there are of each type. */
export function countByType(events: readonly RawEvent[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const event of events) counts[event.eventType] = (counts[event.eventType] ?? 0) + 1;
  return counts;
}

export function filterEventsByType(events: readonly RawEvent[], state: FilterState): RawEvent[] {
  return events.filter((event) => isTypeEnabled(state, event.eventType));
}

/** Case- and accent-insensitive match on the event name. An empty query matches everything. */
export function filterEventsByName(events: readonly RawEvent[], query: string): RawEvent[] {
  const normalise = (text: string) =>
    text
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase();
  const needle = normalise(query.trim());
  if (!needle) return [...events];
  return events.filter((event) => normalise(event.name).includes(needle));
}

const STORAGE_KEY = 'pogo-calendar:filters';

/** The filter choices saved on this device, or none if there are none (or storage is blocked). */
export function loadFilters(): FilterState {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed).filter(
        (entry): entry is [string, boolean] => typeof entry[1] === 'boolean',
      ),
    );
  } catch {
    return {};
  }
}

export function saveFilters(state: FilterState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be full or blocked (private browsing); the filters just won't persist.
  }
}
