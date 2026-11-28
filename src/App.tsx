import { Box, Container, Flex, Link } from '@chakra-ui/react';
import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { FilterDrawer } from './components/FilterDrawer';
import { FilterPanel } from './components/FilterPanel';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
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

// FullCalendar is the largest dependency. Start downloading it straight away, in
// parallel with the events request, but keep it out of the initial bundle.
const calendarModule = import('./components/EventCalendar');
const EventCalendar = lazy(() =>
  calendarModule.then((module) => ({ default: module.EventCalendar })),
);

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
    <Flex id="top" direction="column" minH="100dvh">
      <Link
        href="#main"
        position="absolute"
        left={2}
        top={2}
        zIndex="skipLink"
        bg="brand.accent"
        color="brand.ink"
        px={4}
        py={2}
        borderRadius="md"
        fontWeight="bold"
        transform="translateY(-200%)"
        _focusVisible={{ transform: 'translateY(0)' }}
      >
        Skip to calendar
      </Link>
      <Header />
      <Container
        as="main"
        id="main"
        tabIndex={-1}
        maxW="1400px"
        py={8}
        px={{ base: 4, md: 8 }}
        flex="1"
      >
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
              <Suspense fallback={<LoadingView />}>
                <EventCalendar events={calendarEvents} />
              </Suspense>
            </Box>
          </Flex>
        )}
      </Container>
      <Footer />
    </Flex>
  );
}
