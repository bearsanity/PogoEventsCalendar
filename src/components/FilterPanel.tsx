import { Box, Button, Flex, Heading, HStack, Stack, Text, VisuallyHidden } from '@chakra-ui/react';
import { useId } from 'react';
import { LuCheck } from 'react-icons/lu';
import { colorForType } from '../lib/events';
import { groupTypes, labelForType } from '../lib/eventTypes';
import { isTypeEnabled, type FilterState } from '../lib/filters';

export interface FilterPanelProps {
  types: readonly string[];
  /** Number of events of each type, shown on its chip. */
  counts: Readonly<Record<string, number>>;
  state: FilterState;
  onToggle: (eventType: string, enabled: boolean) => void;
  onSetAll: (enabled: boolean) => void;
  onReset: () => void;
  /** Hide the heading when the panel sits inside a drawer that has its own title. */
  showHeading?: boolean;
}

function TypeChip({
  type,
  count,
  enabled,
  onToggle,
}: {
  type: string;
  count: number;
  enabled: boolean;
  onToggle: (eventType: string, enabled: boolean) => void;
}) {
  const color = colorForType(type);
  return (
    <Button
      type="button"
      aria-pressed={enabled}
      onClick={() => onToggle(type, !enabled)}
      size="sm"
      variant="outline"
      borderRadius="full"
      borderWidth="2px"
      // On and off differ by the check mark, the fill and solid vs dashed border, never by colour alone.
      borderStyle={enabled ? 'solid' : 'dashed'}
      borderColor={enabled ? 'app.fg' : 'app.controlBorder'}
      bg={enabled ? 'app.subtle' : 'transparent'}
      color={enabled ? 'app.fg' : 'app.muted'}
      fontWeight={enabled ? 'semibold' : 'normal'}
      gap={2}
      px={3}
      h="auto"
      minH="36px"
      py={1}
      whiteSpace="normal"
      textAlign="start"
      _hover={{ bg: 'app.hover' }}
    >
      <Box
        as="span"
        aria-hidden="true"
        boxSize="3"
        borderRadius="full"
        flexShrink={0}
        bg={enabled ? color : 'transparent'}
        borderWidth="3px"
        borderColor={color}
      />
      {labelForType(type)}
      {/* The name reads "Raid Hour 5 events": the visible text plus a hidden unit. */}
      <Text as="span" fontSize="xs" color="app.muted" fontWeight="normal">
        {' '}
        {count}
        <VisuallyHidden> {count === 1 ? 'event' : 'events'}</VisuallyHidden>
      </Text>
      {enabled && <LuCheck aria-hidden="true" />}
    </Button>
  );
}

const actionStyles = {
  size: 'xs',
  variant: 'ghost',
  color: 'app.accentText',
  fontWeight: 'semibold',
  textDecoration: 'underline',
  textUnderlineOffset: '3px',
  px: 2,
  _hover: { bg: 'app.hover' },
} as const;

export function FilterPanel({
  types,
  counts,
  state,
  onToggle,
  onSetAll,
  onReset,
  showHeading = true,
}: FilterPanelProps) {
  const id = useId();
  const groups = groupTypes(types);
  const enabledCount = types.filter((type) => isTypeEnabled(state, type)).length;

  return (
    <Box as="section" aria-labelledby={showHeading ? `${id}-heading` : undefined}>
      {showHeading && (
        <Heading as="h2" id={`${id}-heading`} size="md" color="app.accentText" mb={1}>
          Event types
        </Heading>
      )}
      <Text fontSize="sm" color="app.muted" mb={3}>
        Choose what to show. {enabledCount} of {types.length} shown.
      </Text>
      <HStack gap={1} mb={4} flexWrap="wrap">
        <Button {...actionStyles} onClick={() => onSetAll(true)}>
          Show all
        </Button>
        <Button {...actionStyles} onClick={() => onSetAll(false)}>
          Hide all
        </Button>
        <Button {...actionStyles} onClick={onReset}>
          Reset
        </Button>
      </HStack>
      <Stack gap={5}>
        {groups.map((group) => (
          <Box key={group.id} role="group" aria-labelledby={`${id}-${group.id}`}>
            <Heading
              as="h3"
              id={`${id}-${group.id}`}
              fontSize="xs"
              fontWeight="bold"
              textTransform="uppercase"
              letterSpacing="wider"
              color="app.muted"
              mb={2}
            >
              {group.label}
            </Heading>
            <Flex as="ul" gap={2} flexWrap="wrap" listStyleType="none" m={0} p={0}>
              {group.types.map((type) => (
                <li key={type}>
                  <TypeChip
                    type={type}
                    count={counts[type] ?? 0}
                    enabled={isTypeEnabled(state, type)}
                    onToggle={onToggle}
                  />
                </li>
              ))}
            </Flex>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}
