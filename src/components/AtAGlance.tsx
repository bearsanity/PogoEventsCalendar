import { Box, chakra, Grid, Heading, Stack, Text } from '@chakra-ui/react';
import { useId, useState } from 'react';
import { colorForType, type RawEvent } from '../lib/events';
import { labelForType } from '../lib/eventTypes';
import { formatRange, formatRelative, getGlance, toDate } from '../lib/time';

const VISIBLE = 4;

interface AtAGlanceProps {
  events: readonly RawEvent[];
  now: Date;
  onSelect: (event: RawEvent) => void;
}

function EventCard({
  event,
  detail,
  onSelect,
}: {
  event: RawEvent;
  detail: string;
  onSelect: (event: RawEvent) => void;
}) {
  return (
    <chakra.button
      type="button"
      aria-haspopup="dialog"
      onClick={() => onSelect(event)}
      display="flex"
      w="full"
      textAlign="start"
      bg="app.panel"
      borderWidth="1px"
      borderColor="app.panelBorder"
      borderRadius="xl"
      overflow="hidden"
      cursor="pointer"
      transition="transform 0.15s, box-shadow 0.15s"
      _hover={{ boxShadow: 'md', transform: 'translateY(-1px)' }}
    >
      <Box aria-hidden="true" w="6px" flexShrink={0} bg={colorForType(event.eventType)} />
      <Stack gap={0.5} px={3} py={2.5} minW={0}>
        <Text
          fontSize="xs"
          fontWeight="bold"
          color="app.muted"
          textTransform="uppercase"
          letterSpacing="wide"
        >
          {labelForType(event.eventType)}
        </Text>
        <Text fontWeight="semibold" color="app.fg" lineHeight="1.3">
          {event.name}
        </Text>
        <Text fontSize="sm" color="app.muted">
          {detail}
        </Text>
      </Stack>
    </chakra.button>
  );
}

function GlanceList({
  title,
  empty,
  events,
  detail,
  onSelect,
  live = false,
}: {
  title: string;
  empty: string;
  events: RawEvent[];
  detail: (event: RawEvent) => string;
  onSelect: (event: RawEvent) => void;
  live?: boolean;
}) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? events : events.slice(0, VISIBLE);
  const hidden = events.length - shown.length;

  return (
    <Box as="section" aria-labelledby={id} minW={0}>
      <Heading
        as="h2"
        id={id}
        size="md"
        color="app.fg"
        mb={3}
        display="flex"
        alignItems="center"
        gap={2}
      >
        {live && (
          <Box
            as="span"
            aria-hidden="true"
            boxSize="2.5"
            borderRadius="full"
            bg="go.red"
            boxShadow="0 0 0 3px rgba(200, 35, 27, 0.25)"
          />
        )}
        {title}
        <Text as="span" fontSize="sm" fontWeight="normal" color="app.muted">
          ({events.length})
        </Text>
      </Heading>
      {events.length === 0 ? (
        <Text color="app.muted" fontSize="sm">
          {empty}
        </Text>
      ) : (
        <Stack as="ul" gap={2} listStyleType="none" m={0} p={0}>
          {shown.map((event, index) => (
            <li key={event.eventID ?? `${event.name}-${index}`}>
              <EventCard event={event} detail={detail(event)} onSelect={onSelect} />
            </li>
          ))}
        </Stack>
      )}
      {events.length > VISIBLE && (
        <chakra.button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
          mt={2}
          px={2}
          py={1}
          borderRadius="md"
          fontSize="sm"
          fontWeight="semibold"
          color="app.accentText"
          textDecoration="underline"
          textUnderlineOffset="3px"
          _hover={{ bg: 'app.hover' }}
        >
          {expanded ? 'Show fewer' : `Show ${hidden} more`}
        </chakra.button>
      )}
    </Box>
  );
}

/** "Happening now" and "Coming up this week", above the calendar. */
export function AtAGlance({ events, now, onSelect }: AtAGlanceProps) {
  const { live, upcoming } = getGlance(events, now);

  const liveDetail = (event: RawEvent) => {
    const end = toDate(event.end);
    return end ? `Ends ${formatRelative(end, now)}` : 'Happening now';
  };
  const upcomingDetail = (event: RawEvent) => {
    const start = toDate(event.start);
    return start ? `${formatRange(start, null)} · ${formatRelative(start, now)}` : '';
  };

  return (
    <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={{ base: 6, md: 6 }}>
      <GlanceList
        title="Happening now"
        empty="Nothing that matches your filters is live right now."
        events={live}
        detail={liveDetail}
        onSelect={onSelect}
        live
      />
      <GlanceList
        title="Coming up this week"
        empty="Nothing that matches your filters starts in the next 7 days."
        events={upcoming}
        detail={upcomingDetail}
        onSelect={onSelect}
      />
    </Grid>
  );
}
