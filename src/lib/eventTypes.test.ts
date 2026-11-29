import { describe, expect, it } from 'vitest';
import { groupTypes, labelForType } from './eventTypes';

describe('labelForType', () => {
  it('uses the proper names for known types', () => {
    expect(labelForType('go-battle-league')).toBe('GO Battle League');
    expect(labelForType('pokemon-spotlight-hour')).toBe('Spotlight Hour');
  });

  it('builds a readable label for new types', () => {
    expect(labelForType('pokemon-go-fest-thing')).toBe('Pokémon GO Fest Thing');
    expect(labelForType('mystery')).toBe('Mystery');
  });
});

describe('groupTypes', () => {
  it('groups known types, drops empty groups and puts unknown types last', () => {
    expect(groupTypes(['season', 'raid-hour', 'community-day', 'brand-new', 'raid-day'])).toEqual([
      { id: 'raids', label: 'Raids & battles', types: ['raid-hour', 'raid-day'] },
      { id: 'community', label: 'Community & events', types: ['community-day'] },
      { id: 'season', label: 'Seasons & passes', types: ['season'] },
      { id: 'other', label: 'Other', types: ['brand-new'] },
    ]);
  });
});
