import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_FILTERS, setAllEnabled, setTypeEnabled, type FilterState } from '../lib/filters';
import { renderWithProviders } from '../test/render';
import { FilterPanel } from './FilterPanel';

const TYPES = ['community-day', 'go-pass', 'raid-hour', 'research'];
const COUNTS = { 'community-day': 2, 'go-pass': 1, 'raid-hour': 5, research: 3 };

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
      counts={COUNTS}
      state={state}
      onToggle={(type, enabled) => update(setTypeEnabled(state, type, enabled))}
      onSetAll={(enabled) => update(setAllEnabled(state, TYPES, enabled))}
      onReset={() => update(DEFAULT_FILTERS)}
    />
  );
}

const chip = (label: string) =>
  screen.getByRole('button', { name: new RegExp(`^${label}\\s+\\d`) });

describe('FilterPanel', () => {
  it('groups the types, with names, counts and defaults applied', () => {
    renderWithProviders(<StatefulPanel />);

    expect(screen.getByRole('heading', { name: 'Event types' })).toBeInTheDocument();
    expect(screen.getByText('Choose what to show. 2 of 4 shown.')).toBeInTheDocument();

    const raids = screen.getByRole('group', { name: 'Raids & battles' });
    expect(
      within(raids).getByRole('button', { name: /^Raid Hour\s+5 events$/ }),
    ).toBeInTheDocument();
    const research = screen.getByRole('group', { name: 'Research' });
    expect(
      within(research).getByRole('button', { name: /^Research\s+3 events$/ }),
    ).toBeInTheDocument();

    expect(chip('Community Day')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('Raid Hour')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('GO Pass')).toHaveAttribute('aria-pressed', 'false');
    expect(chip('Research')).toHaveAttribute('aria-pressed', 'false');
  });

  it('toggles a type when its chip is clicked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(<StatefulPanel onChange={onChange} />);

    await user.click(chip('Research'));
    expect(chip('Research')).toHaveAttribute('aria-pressed', 'true');
    expect(onChange).toHaveBeenLastCalledWith({ research: true });
  });

  it('is keyboard operable', async () => {
    const user = userEvent.setup();
    renderWithProviders(<StatefulPanel />);

    chip('Raid Hour').focus();
    await user.keyboard(' ');
    expect(chip('Raid Hour')).toHaveAttribute('aria-pressed', 'false');
    await user.keyboard('{Enter}');
    expect(chip('Raid Hour')).toHaveAttribute('aria-pressed', 'true');
  });

  it('Show all, Hide all and Reset', async () => {
    const user = userEvent.setup();
    renderWithProviders(<StatefulPanel />);
    const labels = ['Community Day', 'GO Pass', 'Raid Hour', 'Research'];

    await user.click(screen.getByRole('button', { name: 'Show all' }));
    for (const label of labels) expect(chip(label)).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('button', { name: 'Hide all' }));
    for (const label of labels) expect(chip(label)).toHaveAttribute('aria-pressed', 'false');

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(chip('Community Day')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('GO Pass')).toHaveAttribute('aria-pressed', 'false');
  });
});
