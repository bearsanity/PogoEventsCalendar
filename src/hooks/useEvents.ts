import { useCallback, useEffect, useState } from 'react';
import { EVENTS_URL, parseRawEvents, type RawEvent } from '../lib/events';

export type EventsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; events: RawEvent[] };

/** Fetches the ScrapedDuck event list. `retry` refetches after an error. */
export function useEvents(url: string = EVENTS_URL) {
  const [state, setState] = useState<EventsState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`The event server responded with ${response.status}.`);
        }
        const events = parseRawEvents(await response.json());
        setState({ status: 'success', events });
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error(err);
        setState({
          status: 'error',
          message: err instanceof Error ? err.message : 'Unknown error.',
        });
      }
    })();
    return () => controller.abort();
  }, [url, attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  return { state, retry };
}
