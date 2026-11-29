import { Box, Button, CloseButton, Dialog, HStack, Portal, Stack, Text } from '@chakra-ui/react';
import { useState } from 'react';
import { LuCalendarClock, LuExternalLink, LuTimer } from 'react-icons/lu';
import { colorForType, safeHttpUrl, type RawEvent } from '../lib/events';
import { labelForType } from '../lib/eventTypes';
import { eventStatus, formatDuration, formatRange, formatRelative, toDate } from '../lib/time';
import { ExternalLink } from './ExternalLink';
import { StatusBadge } from './StatusBadge';

interface EventDetailsDialogProps {
  event: RawEvent | null;
  now: Date;
  onClose: () => void;
}

function whenText(event: RawEvent, now: Date): string | null {
  const start = toDate(event.start);
  const end = toDate(event.end);
  const status = eventStatus(event, now);
  if (!start || !status) return null;
  if (status === 'upcoming') return `Starts ${formatRelative(start, now)}`;
  if (status === 'live') return end ? `Ends ${formatRelative(end, now)}` : 'Happening now';
  return `Ended ${formatRelative(end ?? start, now)}`;
}

export function EventDetailsDialog({ event, now, onClose }: EventDetailsDialogProps) {
  // Keep showing the last event while the dialog animates closed.
  const [shown, setShown] = useState(event);
  if (event && event !== shown) setShown(event);
  return (
    <Dialog.Root
      open={event !== null}
      onOpenChange={(e) => !e.open && onClose()}
      placement="center"
      size="md"
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content bg="app.panel" color="app.fg" borderRadius="2xl" mx={3} overflow="hidden">
            {shown && <DetailsBody event={shown} now={now} />}
            <Dialog.CloseTrigger asChild>
              <CloseButton
                size="sm"
                color="black"
                bg="whiteAlpha.800"
                _hover={{ bg: 'white' }}
                aria-label="Close details"
              />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

function DetailsBody({ event, now }: { event: RawEvent; now: Date }) {
  const start = toDate(event.start);
  const end = toDate(event.end);
  const status = eventStatus(event, now);
  const link = safeHttpUrl(event.link);
  const relative = whenText(event, now);

  return (
    <>
      {/* The event's colour, with its type written on it so colour isn't the only cue. */}
      <Box bg={colorForType(event.eventType)} color="black" px={6} pt={5} pb={4} pe={14}>
        <Text fontSize="sm" fontWeight="bold" textTransform="uppercase" letterSpacing="wider">
          {labelForType(event.eventType)}
        </Text>
      </Box>
      <Dialog.Header pt={5} pb={2}>
        <Stack gap={2}>
          {status && <StatusBadge status={status} />}
          <Dialog.Title fontSize="xl" lineHeight="1.3">
            {event.name}
          </Dialog.Title>
        </Stack>
      </Dialog.Header>
      <Dialog.Body>
        <Stack gap={3}>
          {start && (
            <HStack align="flex-start" gap={3}>
              <Box color="app.accentText" pt={0.5} aria-hidden="true">
                <LuCalendarClock />
              </Box>
              <Box>
                <Text fontWeight="semibold">{formatRange(start, end)}</Text>
                {relative && <Text color="app.muted">{relative}</Text>}
              </Box>
            </HStack>
          )}
          {start && end && end > start && (
            <HStack align="flex-start" gap={3}>
              <Box color="app.accentText" pt={0.5} aria-hidden="true">
                <LuTimer />
              </Box>
              <Text>Lasts {formatDuration(end.getTime() - start.getTime())}</Text>
            </HStack>
          )}
          <Text fontSize="sm" color="app.muted">
            Times are in your time zone.
          </Text>
        </Stack>
      </Dialog.Body>
      <Dialog.Footer flexDirection={{ base: 'column-reverse', sm: 'row' }} gap={2}>
        <Dialog.ActionTrigger asChild>
          <Button
            variant="outline"
            borderWidth="2px"
            borderColor="app.controlBorder"
            color="app.fg"
            borderRadius="full"
            w={{ base: 'full', sm: 'auto' }}
            _hover={{ bg: 'app.hover' }}
          >
            Close
          </Button>
        </Dialog.ActionTrigger>
        {link && (
          <Button
            asChild
            bg="app.primary"
            color="app.onPrimary"
            borderRadius="full"
            fontWeight="bold"
            w={{ base: 'full', sm: 'auto' }}
            _hover={{ bg: 'app.primaryHover' }}
          >
            <ExternalLink href={link} textDecoration="none">
              Full details on Leek Duck <LuExternalLink aria-hidden="true" />
            </ExternalLink>
          </Button>
        )}
      </Dialog.Footer>
    </>
  );
}
