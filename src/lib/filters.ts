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

/** "Toggle All": if every type is on, turn them all off; otherwise turn them all on. */
export function toggleAll(state: FilterState, types: readonly string[]): FilterState {
  const enable = !areAllEnabled(state, types);
  const next: Record<string, boolean> = { ...state };
  for (const type of types) next[type] = enable;
  return next;
}

/** Unique event types, sorted alphabetically. */
export function getUniqueEventTypes(events: readonly RawEvent[]): string[] {
  return [...new Set(events.map((event) => event.eventType))].sort();
}

/** "pokemon-spotlight-hour" -> "pokemon spotlight hour" */
export function formatTypeLabel(eventType: string): string {
  return eventType.replaceAll('-', ' ');
}

export function filterEventsByType(events: readonly RawEvent[], state: FilterState): RawEvent[] {
  return events.filter((event) => isTypeEnabled(state, event.eventType));
}
