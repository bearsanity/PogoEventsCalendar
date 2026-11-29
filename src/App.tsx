import { Box, Container, Flex, Grid, Input, InputGroup, Link, Stack, Text } from '@chakra-ui/react';
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { LuSearch } from 'react-icons/lu';
import { AtAGlance } from './components/AtAGlance';
import { EventDetailsDialog } from './components/EventDetailsDialog';
import { FilterDrawer } from './components/FilterDrawer';
import { FilterPanel } from './components/FilterPanel';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ErrorView, LoadingView } from './components/StatusViews';
import { useEvents } from './hooks/useEvents';
import { useNow } from './hooks/useNow';
import { mapToCalendarEvents, type RawEvent } from './lib/events';
import {
  countByType,
  DEFAULT_FILTERS,
  filterEventsByName,
  filterEventsByType,
  getUniqueEventTypes,
  loadFilters,
  saveFilters,
  setAllEnabled,
  setTypeEnabled,
  type FilterState,
} from './lib/filters';
import { localTimeZone } from './lib/time';

const NO_EVENTS: RawEvent[] = [];

// FullCalendar is the largest dependency. Start downloading it straight away, in
// parallel with the events request, but keep it out of the initial bundle.
const calendarModule = import('./components/EventCalendar');
const EventCalendar = lazy(() =>
  calendarModule.then((module) => ({ default: module.EventCalendar })),
);

const panelStyles = {
  bg: 'app.panel',
  borderWidth: '1px',
  borderColor: 'app.panelBorder',
  borderRadius: '2xl',
  boxShadow: 'sm',
} as const;

export function App() {
  const { state, retry } = useEvents();
  const now = useNow();
  const [filters, setFilters] = useState<FilterState>(loadFilters);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<RawEvent | null>(null);

  useEffect(() => saveFilters(filters), [filters]);

  const rawEvents = state.status === 'success' ? state.events : NO_EVENTS;
  const types = useMemo(() => getUniqueEventTypes(rawEvents), [rawEvents]);
  const counts = useMemo(() => countByType(rawEvents), [rawEvents]);
  const visibleEvents = useMemo(
    () => filterEventsByName(filterEventsByType(rawEvents, filters), query),
    [rawEvents, filters, query],
  );
  const calendarEvents = useMemo(() => mapToCalendarEvents(visibleEvents), [visibleEvents]);

  const handleToggle = useCallback((eventType: string, enabled: boolean) => {
    setFilters((prev) => setTypeEnabled(prev, eventType, enabled));
  }, []);
  const handleSetAll = useCallback(
    (enabled: boolean) => setFilters((prev) => setAllEnabled(prev, types, enabled)),
    [types],
  );
  const handleReset = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const filterProps = {
    types,
    counts,
    state: filters,
    onToggle: handleToggle,
    onSetAll: handleSetAll,
    onReset: handleReset,
  };

  return (
    <Flex id="top" direction="column" minH="100dvh">
      <Link
        href="#main"
        position="absolute"
        left={2}
        top={2}
        zIndex="skipLink"
        bg="go.yellow"
        color="go.ink"
        px={4}
        py={2}
        borderRadius="md"
        fontWeight="bold"
        transform="translateY(-200%)"
        _focusVisible={{ transform: 'translateY(0)' }}
      >
        Skip to main content
      </Link>
      <Header />
      <Container
        as="main"
        id="main"
        tabIndex={-1}
        maxW="1400px"
        py={{ base: 5, md: 8 }}
        px={{ base: 3, sm: 4, md: 8 }}
        flex="1"
      >
        {state.status === 'loading' && <LoadingView />}
        {state.status === 'error' && <ErrorView message={state.message} onRetry={retry} />}
        {state.status === 'success' && (
          <Grid
            templateColumns={{ base: 'minmax(0, 1fr)', lg: '300px minmax(0, 1fr)' }}
            gap={{ base: 5, lg: 8 }}
            alignItems="start"
          >
            <Box
              as="aside"
              aria-label="Filters"
              hideBelow="lg"
              position="sticky"
              top={4}
              maxH="calc(100dvh - 2rem)"
              overflowY="auto"
              p={5}
              {...panelStyles}
            >
              <FilterPanel {...filterProps} />
            </Box>

            <Stack gap={{ base: 5, md: 6 }} minW={0}>
              <Box p={{ base: 4, md: 5 }} {...panelStyles}>
                <AtAGlance events={visibleEvents} now={now} onSelect={setSelected} />
              </Box>

              <Box as="section" aria-label="Event calendar" p={{ base: 3, md: 5 }} {...panelStyles}>
                <Flex gap={2} mb={4} align="center" wrap="wrap">
                  <InputGroup flex="1" minW="200px" startElement={<LuSearch aria-hidden="true" />}>
                    <Input
                      type="search"
                      aria-label="Search events by name"
                      placeholder="Search events, e.g. Dynamax or Charmander"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      h="44px"
                      borderWidth="2px"
                      borderColor="app.controlBorder"
                      borderRadius="full"
                      bg="app.panel"
                      color="app.fg"
                      _placeholder={{ color: 'app.muted' }}
                    />
                  </InputGroup>
                  <Box hideFrom="lg">
                    <FilterDrawer {...filterProps} />
                  </Box>
                </Flex>
                <Text role="status" fontSize="sm" color="app.muted" mb={3}>
                  {calendarEvents.length} {calendarEvents.length === 1 ? 'event' : 'events'} shown
                  {query.trim() && ` matching “${query.trim()}”`}. Times are in your time zone (
                  {localTimeZone()}).
                </Text>
                <Suspense fallback={<LoadingView />}>
                  <EventCalendar events={calendarEvents} onSelect={setSelected} />
                </Suspense>
              </Box>
            </Stack>
          </Grid>
        )}
      </Container>
      <Footer />
      <EventDetailsDialog event={selected} now={now} onClose={() => setSelected(null)} />
    </Flex>
  );
}
