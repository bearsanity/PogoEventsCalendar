import { describe, expect, it } from 'vitest';
import { sampleFeed } from '../test/fixtures';
import { parseRawEvents } from './events';
import {
  areAllEnabled,
  DEFAULT_OFF_TYPES,
  countByType,
  filterEventsByName,
  filterEventsByType,
  getUniqueEventTypes,
  isTypeEnabled,
  loadFilters,
  saveFilters,
  setAllEnabled,
  setTypeEnabled,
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

describe('setAllEnabled', () => {
  it('turns every type on', () => {
    expect(areAllEnabled({}, types)).toBe(false);
    expect(areAllEnabled(setAllEnabled({}, types, true), types)).toBe(true);
  });

  it('turns every type off', () => {
    const next = setAllEnabled({ event: true }, types, false);
    expect(types.every((t) => next[t] === false)).toBe(true);
  });

  it('does not mutate the input state', () => {
    const state = { event: false };
    setAllEnabled(state, types, true);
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

describe('countByType', () => {
  it('counts events per type', () => {
    const counts = countByType(events);
    expect(counts['community-day']).toBe(1);
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(events.length);
  });
});

describe('filterEventsByName', () => {
  const named = (name: string) => ({ name, eventType: 'event', start: null, end: null });
  const list = [named('Pokémon GO Tour'), named('Raid Hour'), named('Community Day')];

  it('matches part of the name, ignoring case and accents', () => {
    expect(filterEventsByName(list, 'pokemon').map((e) => e.name)).toEqual(['Pokémon GO Tour']);
    expect(filterEventsByName(list, '  RAID ').map((e) => e.name)).toEqual(['Raid Hour']);
  });

  it('returns everything for an empty query', () => {
    expect(filterEventsByName(list, '   ')).toHaveLength(3);
  });
});

describe('saved filters', () => {
  it('round-trips through localStorage', () => {
    saveFilters({ research: true, event: false });
    expect(loadFilters()).toEqual({ research: true, event: false });
  });

  it('ignores missing or malformed data', () => {
    expect(loadFilters()).toEqual({});
    localStorage.setItem('pogo-calendar:filters', 'not json');
    expect(loadFilters()).toEqual({});
    localStorage.setItem('pogo-calendar:filters', '{"event": "yes", "research": true}');
    expect(loadFilters()).toEqual({ research: true });
  });
});
