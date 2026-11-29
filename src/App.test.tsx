import type { EventInput } from '@fullcalendar/core';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { sampleFeed } from './test/fixtures';
import { renderWithProviders } from './test/render';

// FullCalendar needs real layout, so stand in a simple list of the events it receives.
vi.mock('./components/EventCalendar', () => ({
  EventCalendar: ({ events }: { events: EventInput[] }) => (
    <ul aria-label="Calendar events">
      {events.map((event) => (
        <li key={String(event.id)}>{event.title}</li>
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

    const sidebar = screen.getByRole('complementary');
    await user.click(within(sidebar).getByRole('switch', { name: 'community day' }));
    expect(calendarTitles()).not.toContain('December Community Day 2026');
    expect(calendarTitles()).toHaveLength(8);

    await user.click(within(sidebar).getByRole('button', { name: 'Toggle All' }));
    expect(calendarTitles()).toHaveLength(14);

    await user.click(within(sidebar).getByRole('button', { name: 'Toggle All' }));
    expect(calendarTitles()).toHaveLength(0);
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
