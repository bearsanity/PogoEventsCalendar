import sample from './fixtures/events.sample.json';

/**
 * A trimmed copy of the real ScrapedDuck feed: one event per type, including
 * an event with null dates and events whose times carry a trailing "Z".
 */
export const sampleFeed: unknown = sample;
