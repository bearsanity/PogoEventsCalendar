import { Box, Container, Flex } from '@chakra-ui/react';
import { useCallback, useMemo, useState } from 'react';
import { EventCalendar } from './components/EventCalendar';
import { FilterDrawer } from './components/FilterDrawer';
import { FilterPanel } from './components/FilterPanel';
import { ErrorView, LoadingView } from './components/StatusViews';
import { useEvents } from './hooks/useEvents';
import { mapToCalendarEvents, type RawEvent } from './lib/events';
import {
  filterEventsByType,
  getUniqueEventTypes,
  setTypeEnabled,
  toggleAll,
  type FilterState,
} from './lib/filters';

const NO_EVENTS: RawEvent[] = [];

export function App() {
  const { state, retry } = useEvents();
  const [filters, setFilters] = useState<FilterState>({});

  const rawEvents = state.status === 'success' ? state.events : NO_EVENTS;
  const types = useMemo(() => getUniqueEventTypes(rawEvents), [rawEvents]);
  const calendarEvents = useMemo(
    () => mapToCalendarEvents(filterEventsByType(rawEvents, filters)),
    [rawEvents, filters],
  );

  const handleToggle = useCallback((eventType: string, enabled: boolean) => {
    setFilters((prev) => setTypeEnabled(prev, eventType, enabled));
  }, []);
  const handleToggleAll = useCallback(() => {
    setFilters((prev) => toggleAll(prev, types));
  }, [types]);

  const filterProps = {
    types,
    state: filters,
    onToggle: handleToggle,
    onToggleAll: handleToggleAll,
  };

  return (
    <Container maxW="1400px" py={8}>
      {state.status === 'loading' && <LoadingView />}
      {state.status === 'error' && <ErrorView message={state.message} onRetry={retry} />}
      {state.status === 'success' && (
        <Flex gap={8} align="flex-start" direction={{ base: 'column', lg: 'row' }}>
          <Box
            as="aside"
            hideBelow="lg"
            flexShrink={0}
            w="260px"
            position="sticky"
            top={4}
            bg="app.panel"
            borderWidth="1px"
            borderColor="app.panelBorder"
            borderRadius="2xl"
            boxShadow="lg"
            p={5}
          >
            <FilterPanel {...filterProps} />
          </Box>
          <Box hideFrom="lg">
            <FilterDrawer {...filterProps} />
          </Box>
          <Box flex="1" minW={0} w="full">
            <EventCalendar events={calendarEvents} />
          </Box>
        </Flex>
      )}
    </Container>
  );
}
