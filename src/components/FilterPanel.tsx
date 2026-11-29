import { Box, Button, Heading, Stack, Switch } from '@chakra-ui/react';
import { colorForType } from '../lib/events';
import { formatTypeLabel, isTypeEnabled, type FilterState } from '../lib/filters';

interface FilterPanelProps {
  types: readonly string[];
  state: FilterState;
  onToggle: (eventType: string, enabled: boolean) => void;
  onToggleAll: () => void;
  /** Hide the heading when the panel sits inside a drawer that has its own title. */
  showHeading?: boolean;
}

export function FilterPanel({
  types,
  state,
  onToggle,
  onToggleAll,
  showHeading = true,
}: FilterPanelProps) {
  return (
    <Box as="section" aria-labelledby={showHeading ? 'filter-heading' : undefined}>
      {showHeading && (
        <Heading
          as="h2"
          id="filter-heading"
          size="md"
          color="app.accentText"
          textAlign="center"
          mb={4}
        >
          Choose which events to display
        </Heading>
      )}
      <Stack as="ul" gap={1} listStyleType="none" m={0} p={0}>
        {types.map((type) => (
          <Box as="li" key={type}>
            <Switch.Root
              checked={isTypeEnabled(state, type)}
              onCheckedChange={(details) => onToggle(type, details.checked)}
              colorPalette="yellow"
              display="flex"
              justifyContent="space-between"
              width="full"
              px={2}
              py={1.5}
              borderRadius="md"
              _hover={{ bg: 'app.hover' }}
            >
              <Switch.HiddenInput role="switch" />
              <Switch.Label
                display="flex"
                alignItems="center"
                gap={2}
                textTransform="capitalize"
                color="app.fg"
                fontSize="sm"
              >
                <Box
                  as="span"
                  aria-hidden="true"
                  boxSize="3"
                  borderRadius="full"
                  flexShrink={0}
                  bg={colorForType(type)}
                />
                {formatTypeLabel(type)}
              </Switch.Label>
              <Switch.Control
                bg="app.switchOff"
                borderWidth="2px"
                borderColor="app.switchBorder"
                _checked={{ bg: 'brand.accent' }}
              >
                <Switch.Thumb bg="white" _checked={{ bg: 'brand.ink' }} />
              </Switch.Control>
            </Switch.Root>
          </Box>
        ))}
      </Stack>
      <Button
        onClick={onToggleAll}
        width="full"
        mt={4}
        bg="brand.accent"
        color="brand.ink"
        fontWeight="bold"
        borderRadius="full"
        _hover={{ bg: 'brand.accentDeep' }}
      >
        Toggle All
      </Button>
    </Box>
  );
}
