import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { setTypeEnabled, toggleAll, type FilterState } from '../lib/filters';
import { renderWithProviders } from '../test/render';
import { FilterPanel } from './FilterPanel';

const TYPES = ['community-day', 'go-pass', 'raid-hour', 'research'];

/** FilterPanel wired to real state, like App does. */
function StatefulPanel({ onChange }: { onChange?: (state: FilterState) => void }) {
  const [state, setState] = useState<FilterState>({});
  const update = (next: FilterState) => {
    setState(next);
    onChange?.(next);
  };
  return (
    <FilterPanel
      types={TYPES}
      state={state}
      onToggle={(type, enabled) => update(setTypeEnabled(state, type, enabled))}
      onToggleAll={() => update(toggleAll(state, TYPES))}
    />
  );
}

const getSwitch = (name: string) => screen.getByRole('switch', { name });

describe('FilterPanel', () => {
  it('renders a labelled switch per type in the given order, with defaults applied', () => {
    renderWithProviders(<StatefulPanel />);

    expect(
      screen.getByRole('heading', { name: 'Choose which events to display' }),
    ).toBeInTheDocument();
    const switches = within(screen.getByRole('list')).getAllByRole('switch');
    expect(switches.map((s) => s.closest('li')?.textContent)).toEqual([
      'community day',
      'go pass',
      'raid hour',
      'research',
    ]);

    expect(getSwitch('community day')).toBeChecked();
    expect(getSwitch('raid hour')).toBeChecked();
    expect(getSwitch('go pass')).not.toBeChecked();
    expect(getSwitch('research')).not.toBeChecked();
  });

  it('toggles a type when its switch or label is clicked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(<StatefulPanel onChange={onChange} />);

    await user.click(getSwitch('research'));
    expect(getSwitch('research')).toBeChecked();
    expect(onChange).toHaveBeenLastCalledWith({ research: true });

    await user.click(screen.getByText('community day'));
    expect(getSwitch('community day')).not.toBeChecked();
  });

  it('is keyboard operable', async () => {
    const user = userEvent.setup();
    renderWithProviders(<StatefulPanel />);

    getSwitch('raid hour').focus();
    await user.keyboard(' ');
    expect(getSwitch('raid hour')).not.toBeChecked();
  });

  it('Toggle All turns everything on, then everything off', async () => {
    const user = userEvent.setup();
    renderWithProviders(<StatefulPanel />);
    const toggleAllButton = screen.getByRole('button', { name: 'Toggle All' });

    await user.click(toggleAllButton);
    for (const type of ['community day', 'go pass', 'raid hour', 'research']) {
      expect(getSwitch(type)).toBeChecked();
    }

    await user.click(toggleAllButton);
    for (const type of ['community day', 'go pass', 'raid hour', 'research']) {
      expect(getSwitch(type)).not.toBeChecked();
    }
  });
});
