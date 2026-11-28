import { describe, expect, it } from 'vitest';
import { sampleFeed } from '../test/fixtures';
import { parseRawEvents } from './events';
import {
  areAllEnabled,
  DEFAULT_OFF_TYPES,
  filterEventsByType,
  formatTypeLabel,
  getUniqueEventTypes,
  isTypeEnabled,
  setTypeEnabled,
  toggleAll,
} from './filters';

const events = parseRawEvents(sampleFeed);
const types = getUniqueEventTypes(events);

describe('getUniqueEventTypes', () => {
  it('returns each type once, sorted alphabetically', () => {
    const withDupes = [...events, ...events];
    expect(getUniqueEventTypes(withDupes)).toEqual([
      'choose-your-path',
      'community-day',
      'event',
      'go-battle-league',
      'go-pass',
      'max-battles',
      'max-mondays',
      'pokemon-go-tour',
      'pokemon-spotlight-hour',
      'raid-battles',
      'raid-day',
      'raid-hour',
      'research',
      'season',
      'timed-research',
    ]);
  });

  it('returns an empty list for no events', () => {
    expect(getUniqueEventTypes([])).toEqual([]);
  });
});

describe('default-off filters', () => {
  it('matches the original app', () => {
    expect([...DEFAULT_OFF_TYPES].sort()).toEqual([
      'city-safari',
      'go-battle-league',
      'go-pass',
      'pokemon-go-tour',
      'research',
      'season',
    ]);
  });

  it.each(DEFAULT_OFF_TYPES)('%s is off with no user choice', (type) => {
    expect(isTypeEnabled({}, type)).toBe(false);
  });

  it.each(['community-day', 'raid-hour', 'event', 'a-type-added-later'])(
    '%s is on with no user choice',
    (type) => {
      expect(isTypeEnabled({}, type)).toBe(true);
    },
  );

  it('respects an explicit choice over the default', () => {
    expect(isTypeEnabled({ research: true }, 'research')).toBe(true);
    expect(isTypeEnabled({ event: false }, 'event')).toBe(false);
  });
});

describe('setTypeEnabled', () => {
  it('returns a new state without mutating the old one', () => {
    const before = { event: true };
    const after = setTypeEnabled(before, 'event', false);
    expect(after).toEqual({ event: false });
    expect(before).toEqual({ event: true });
  });
});

describe('toggleAll', () => {
  it('turns everything on when some are off (the default state)', () => {
    expect(areAllEnabled({}, types)).toBe(false);
    const next = toggleAll({}, types);
    expect(types.every((t) => next[t] === true)).toBe(true);
    expect(areAllEnabled(next, types)).toBe(true);
  });

  it('turns everything off when all are on', () => {
    const allOn = toggleAll({}, types);
    const next = toggleAll(allOn, types);
    expect(types.every((t) => next[t] === false)).toBe(true);
  });

  it('turns everything on when all are off', () => {
    const allOff = toggleAll(toggleAll({}, types), types);
    expect(areAllEnabled(toggleAll(allOff, types), types)).toBe(true);
  });

  it('does not mutate the input state', () => {
    const state = { event: false };
    toggleAll(state, types);
    expect(state).toEqual({ event: false });
  });
});

describe('filterEventsByType', () => {
  it('hides default-off types initially', () => {
    const visible = filterEventsByType(events, {});
    expect(visible.map((e) => e.eventType)).not.toEqual(
      expect.arrayContaining(['research', 'go-pass', 'go-battle-league', 'season']),
    );
    expect(visible).toHaveLength(events.length - 5);
  });

  it('follows explicit choices', () => {
    const visible = filterEventsByType(events, { research: true, 'community-day': false });
    const visibleTypes = visible.map((e) => e.eventType);
    expect(visibleTypes).toContain('research');
    expect(visibleTypes).not.toContain('community-day');
  });
});

describe('formatTypeLabel', () => {
  it('replaces hyphens with spaces', () => {
    expect(formatTypeLabel('pokemon-spotlight-hour')).toBe('pokemon spotlight hour');
    expect(formatTypeLabel('event')).toBe('event');
  });
});
