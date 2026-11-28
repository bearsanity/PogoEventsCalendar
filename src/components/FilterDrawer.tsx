import { Button, CloseButton, Drawer, Portal } from '@chakra-ui/react';
import { useState, type ComponentProps } from 'react';
import { LuSlidersHorizontal } from 'react-icons/lu';
import { FilterPanel } from './FilterPanel';

type FilterDrawerProps = Omit<ComponentProps<typeof FilterPanel>, 'showHeading'>;

/** The filter panel in a slide-in drawer, for screens too narrow for a sidebar. */
export function FilterDrawer(props: FilterDrawerProps) {
  const [open, setOpen] = useState(false);
  return (
    <Drawer.Root open={open} onOpenChange={(e) => setOpen(e.open)} placement="start">
      <Drawer.Trigger asChild>
        <Button
          variant="outline"
          borderColor="app.panelBorder"
          color="app.fg"
          bg="app.panel"
          _hover={{ bg: 'app.hover' }}
        >
          <LuSlidersHorizontal aria-hidden="true" /> Filter events
        </Button>
      </Drawer.Trigger>
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content bg="app.panel" color="app.fg">
            <Drawer.Header>
              <Drawer.Title color="app.accentText">Choose which events to display</Drawer.Title>
            </Drawer.Header>
            <Drawer.Body>
              <FilterPanel {...props} showHeading={false} />
            </Drawer.Body>
            <Drawer.CloseTrigger asChild>
              <CloseButton size="sm" color="app.fg" aria-label="Close filters" />
            </Drawer.CloseTrigger>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
}
