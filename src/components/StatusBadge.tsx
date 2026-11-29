import { Badge } from '@chakra-ui/react';
import type { EventStatus } from '../lib/time';

const STYLES: Record<EventStatus, { label: string; bg: string; color: string }> = {
  // Poké Ball red, 5.7:1 with white text.
  live: { label: 'Live now', bg: 'go.red', color: 'white' },
  upcoming: { label: 'Upcoming', bg: 'app.primary', color: 'app.onPrimary' },
  ended: { label: 'Ended', bg: 'app.subtle', color: 'app.muted' },
};

export function StatusBadge({ status }: { status: EventStatus }) {
  const style = STYLES[status];
  return (
    <Badge
      alignSelf="flex-start"
      bg={style.bg}
      color={style.color}
      borderRadius="full"
      px={2.5}
      py={0.5}
      fontWeight="bold"
      textTransform="uppercase"
      letterSpacing="wide"
      fontSize="xs"
    >
      {style.label}
    </Badge>
  );
}
