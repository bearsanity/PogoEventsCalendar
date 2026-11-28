import { Container } from '@chakra-ui/react';
import { useMemo } from 'react';
import { EventCalendar } from './components/EventCalendar';
import { ErrorView, LoadingView } from './components/StatusViews';
import { useEvents } from './hooks/useEvents';
import { mapToCalendarEvents } from './lib/events';

export function App() {
  const { state, retry } = useEvents();
  const events = useMemo(
    () => (state.status === 'success' ? mapToCalendarEvents(state.events) : []),
    [state],
  );

  return (
    <Container maxW="1400px" py={8}>
      {state.status === 'loading' && <LoadingView />}
      {state.status === 'error' && <ErrorView message={state.message} onRetry={retry} />}
      {state.status === 'success' && <EventCalendar events={events} />}
    </Container>
  );
}
