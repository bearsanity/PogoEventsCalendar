import { Badge, Button, CloseButton, Drawer, Portal } from '@chakra-ui/react';
import { useState } from 'react';
import { LuSlidersHorizontal } from 'react-icons/lu';
import { isTypeEnabled } from '../lib/filters';
import { FilterPanel, type FilterPanelProps } from './FilterPanel';

type FilterDrawerProps = Omit<FilterPanelProps, 'showHeading'>;

/** The filter panel in a slide-in drawer, for screens too narrow for a sidebar. */
export function FilterDrawer(props: FilterDrawerProps) {
  const [open, setOpen] = useState(false);
  const enabled = props.types.filter((type) => isTypeEnabled(props.state, type)).length;
  return (
    <Drawer.Root open={open} onOpenChange={(e) => setOpen(e.open)} placement="bottom">
      <Drawer.Trigger asChild>
        <Button
          variant="outline"
          borderWidth="2px"
          borderColor="app.controlBorder"
          color="app.fg"
          bg="app.panel"
          h="44px"
          flexShrink={0}
          _hover={{ bg: 'app.hover' }}
        >
          <LuSlidersHorizontal aria-hidden="true" /> Filters
          <Badge bg="app.primary" color="app.onPrimary" borderRadius="full" px={2}>
            {enabled}/{props.types.length}
            <span className="visually-hidden"> event types shown</span>
          </Badge>
        </Button>
      </Drawer.Trigger>
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content bg="app.panel" color="app.fg" borderTopRadius="2xl" maxH="85dvh">
            <Drawer.Header>
              <Drawer.Title color="app.accentText">Event types</Drawer.Title>
            </Drawer.Header>
            <Drawer.Body pb={2}>
              <FilterPanel {...props} showHeading={false} />
            </Drawer.Body>
            <Drawer.Footer>
              <Drawer.ActionTrigger asChild>
                <Button
                  w="full"
                  bg="app.primary"
                  color="app.onPrimary"
                  borderRadius="full"
                  fontWeight="bold"
                  _hover={{ bg: 'app.primaryHover' }}
                >
                  Done
                </Button>
              </Drawer.ActionTrigger>
            </Drawer.Footer>
            <Drawer.CloseTrigger asChild>
              <CloseButton size="sm" color="app.fg" aria-label="Close filters" />
            </Drawer.CloseTrigger>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
}
