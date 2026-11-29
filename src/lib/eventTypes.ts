/** Display names for ScrapedDuck event types. Unknown types get a generated label. */
const TYPE_LABELS: Readonly<Record<string, string>> = {
  'choose-your-path': 'Choose Your Path',
  'city-safari': 'City Safari',
  'community-day': 'Community Day',
  event: 'Event',
  'go-battle-league': 'GO Battle League',
  'go-pass': 'GO Pass',
  'max-battles': 'Max Battles',
  'max-mondays': 'Max Mondays',
  'pokemon-go-tour': 'Pokémon GO Tour',
  'pokemon-spotlight-hour': 'Spotlight Hour',
  'raid-battles': 'Raid Battles',
  'raid-day': 'Raid Day',
  'raid-hour': 'Raid Hour',
  research: 'Research',
  'research-day': 'Research Day',
  season: 'Season',
  'timed-research': 'Timed Research',
};

const WORD_LABELS: Readonly<Record<string, string>> = { go: 'GO', pokemon: 'Pokémon' };

/** "community-day" -> "Community Day"; "some-new-go-thing" -> "Some New GO Thing". */
export function labelForType(eventType: string): string {
  const known = TYPE_LABELS[eventType];
  if (known) return known;
  return eventType
    .split('-')
    .filter(Boolean)
    .map((word) => WORD_LABELS[word] ?? word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export interface TypeGroup {
  id: string;
  label: string;
  types: string[];
}

const GROUPS: readonly { id: string; label: string; types: readonly string[] }[] = [
  {
    id: 'raids',
    label: 'Raids & battles',
    types: [
      'raid-hour',
      'raid-day',
      'raid-battles',
      'max-battles',
      'max-mondays',
      'go-battle-league',
    ],
  },
  {
    id: 'community',
    label: 'Community & events',
    types: [
      'community-day',
      'pokemon-spotlight-hour',
      'event',
      'choose-your-path',
      'city-safari',
      'pokemon-go-tour',
    ],
  },
  { id: 'research', label: 'Research', types: ['research', 'research-day', 'timed-research'] },
  { id: 'season', label: 'Seasons & passes', types: ['season', 'go-pass'] },
];

/**
 * Sorts the types present in the feed into groups, keeping each group's order.
 * Types we don't know yet go into an "Other" group. Empty groups are left out.
 */
export function groupTypes(types: readonly string[]): TypeGroup[] {
  const present = new Set(types);
  const placed = new Set<string>();
  const groups: TypeGroup[] = [];
  for (const group of GROUPS) {
    const groupTypes = group.types.filter((type) => present.has(type));
    groupTypes.forEach((type) => placed.add(type));
    if (groupTypes.length > 0) groups.push({ id: group.id, label: group.label, types: groupTypes });
  }
  const other = types.filter((type) => !placed.has(type));
  if (other.length > 0) groups.push({ id: 'other', label: 'Other', types: other });
  return groups;
}
