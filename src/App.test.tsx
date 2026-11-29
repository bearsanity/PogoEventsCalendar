import type { EventInput } from '@fullcalendar/core';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import type { RawEvent } from './lib/events';
import { sampleFeed } from './test/fixtures';
import { renderWithProviders } from './test/render';

// FullCalendar needs real layout, so stand in a simple list of the events it receives.
vi.mock('./components/EventCalendar', () => ({
  EventCalendar: ({
    events,
    onSelect,
  }: {
    events: EventInput[];
    onSelect: (event: RawEvent) => void;
  }) => (
    <ul aria-label="Calendar events">
      {events.map((event) => (
        <li key={String(event.id)}>
          <button type="button" onClick={() => onSelect(event.extendedProps?.raw as RawEvent)}>
            {event.title}
          </button>
        </li>
      ))}
    </ul>
  ),
}));

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const calendarTitles = () =>
  within(screen.getByRole('list', { name: 'Calendar events' }))
    .queryAllByRole('listitem')
    .map((li) => li.textContent);

afterEach(() => {
  vi.restoreAllMocks();
});

describe('App', () => {
  it('loads events and filters them by type', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(sampleFeed));
    renderWithProviders(<App />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading events…');
    await screen.findByRole('list', { name: 'Calendar events' });

    // 15 events, minus 1 with no dates, minus 5 of the default-off types.
    expect(calendarTitles()).toHaveLength(9);
    expect(calendarTitles()).toContain('December Community Day 2026');

    const sidebar = screen.getByRole('complementary', { name: 'Filters' });
    const chip = (label: string) =>
      within(sidebar).getByRole('button', { name: new RegExp(`^${label}\\s+\\d`) });
    await user.click(chip('Community Day'));
    expect(chip('Community Day')).toHaveAttribute('aria-pressed', 'false');
    expect(calendarTitles()).not.toContain('December Community Day 2026');
    expect(calendarTitles()).toHaveLength(8);

    await user.click(within(sidebar).getByRole('button', { name: 'Show all' }));
    expect(calendarTitles()).toHaveLength(14);

    await user.click(within(sidebar).getByRole('button', { name: 'Hide all' }));
    expect(calendarTitles()).toHaveLength(0);

    await user.click(within(sidebar).getByRole('button', { name: 'Reset' }));
    expect(calendarTitles()).toHaveLength(9);
  });

  it('remembers filter choices between visits', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(jsonResponse(sampleFeed)),
    );
    const { unmount } = renderWithProviders(<App />);
    await screen.findByRole('list', { name: 'Calendar events' });
    const sidebar = screen.getByRole('complementary', { name: 'Filters' });
    await user.click(within(sidebar).getByRole('button', { name: /^Community Day\s+\d/ }));
    expect(calendarTitles()).toHaveLength(8);
    unmount();

    renderWithProviders(<App />);
    await screen.findByRole('list', { name: 'Calendar events' });
    expect(calendarTitles()).toHaveLength(8);
  });

  it('searches events by name', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(sampleFeed));
    renderWithProviders(<App />);
    await screen.findByRole('list', { name: 'Calendar events' });

    await user.type(screen.getByRole('searchbox', { name: 'Search events by name' }), 'community');
    expect(calendarTitles()).toEqual(['December Community Day 2026']);
    expect(screen.getByText(/1 event shown matching “community”/)).toBeInTheDocument();
  });

  it('opens an event’s details with a link to Leek Duck', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(sampleFeed));
    renderWithProviders(<App />);
    const calendar = await screen.findByRole('list', { name: 'Calendar events' });

    await user.click(within(calendar).getByRole('button', { name: 'December Community Day 2026' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('Community Day')).toBeInTheDocument();
    expect(
      within(dialog).getByRole('heading', { name: 'December Community Day 2026' }),
    ).toBeInTheDocument();
    const link = within(dialog).getByRole('link', { name: /Full details on Leek Duck/ });
    expect(link).toHaveAttribute('href', expect.stringContaining('leekduck.com'));
    expect(link).toHaveAttribute('target', '_blank');

    await user.click(within(dialog).getByRole('button', { name: 'Close' }));
    // jsdom never finishes the exit animation, so check the state rather than removal.
    await waitFor(() => expect(dialog).toHaveAttribute('data-state', 'closed'));
  });

  it('shows an error with a working Retry button', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(jsonResponse(sampleFeed));
    renderWithProviders(<App />);

    // role="alert" so screen readers announce the failure (WCAG 4.1.3).
    expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t load the events.');
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByRole('list', { name: 'Calendar events' })).toBeInTheDocument();
  });

  it('renders the page landmarks, logo and footer details', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(sampleFeed));
    renderWithProviders(<App />);
    await screen.findByRole('list', { name: 'Calendar events' });

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(
      screen.getByAltText('White polar bear on all fours, facing left. Developer logo.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Discord: bear0826')).toBeInTheDocument();

    const github = screen.getByRole('link', { name: /GitHub/ });
    expect(github).toHaveAttribute('href', 'https://github.com/bearsanity');
    expect(github).toHaveAttribute('target', '_blank');
    expect(github).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
