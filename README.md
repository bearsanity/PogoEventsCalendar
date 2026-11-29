# PoGo Events Calendar

An interactive calendar of upcoming Pokémon GO events. Pick which event types to show (Community Days, Raid Hours, Spotlight Hours, GO Battle League and more) and click any event to open its Leek Duck page.

**Live site:** https://bearsanity.github.io/PogoEventsCalendar/

It's a remake of my earlier [PoGo Event Calendar](https://github.com/bearsanity/Pokemon-Go-Event-Calendar) (HTML, jQuery, Bootstrap and Bulma) built with React, TypeScript and Chakra UI. The weather forecast from the original is gone.

## Features

- **Happening now** and **Coming up this week** lists at the top, with "ends in" and "starts in" times that update every minute.
- Month grid on desktop, with a one-week list view (the default on phones).
- Click or tap any event for its details: type, dates, how long it lasts, whether it's live, and a link to its Leek Duck page.
- Event-type filters as grouped chips (Raids & battles, Community & events, Research, Seasons & passes), each with its event count. **Show all**, **Hide all** and **Reset** buttons. Research, GO Pass, GO Battle League, Season, Pokémon GO Tour and City Safari are hidden by default. Your choices are remembered on your device.
- Search events by name.
- Each event type has its own colour, and its name is always shown too, so colour isn't the only cue.
- Pokémon GO-inspired teal, red and yellow theme. Dark mode by default, with a light-mode toggle.
- Built to WCAG 2.2 AA: keyboard operable, screen-reader labelled, sufficient contrast in both modes, and no animation when reduced motion is on.
- Fully static: no backend, no API keys. Event data is fetched in the browser from [ScrapedDuck](https://github.com/bigfoott/ScrapedDuck).

Event times come from Leek Duck. Most Pokémon GO events run at the same local time everywhere, so they're shown in your own time zone.

## Tech stack

- [Vite](https://vite.dev/) + [React](https://react.dev/) + TypeScript (strict)
- [Chakra UI v3](https://chakra-ui.com/)
- [FullCalendar](https://fullcalendar.io/) v6 (`@fullcalendar/react`, day grid and list views)
- [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/), ESLint, Prettier

## Running locally

Requires Node.js 22 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open the URL Vite prints (http://localhost:5173/PogoEventsCalendar/).

Other scripts:

| Command | What it does |
| --- | --- |
| `npm test` | Run the unit and component tests |
| `npm run lint` | ESLint and a Prettier format check |
| `npm run format` | Format everything with Prettier |
| `npm run build` | Type-check and build the static site into `dist/` |
| `npm run preview` | Serve the built `dist/` locally |

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`. It installs dependencies, runs lint, tests and the build, then publishes `dist/` to GitHub Pages. Pull requests run the same checks without deploying.

One-time setup: in the repository's **Settings → Pages**, set **Source** to **GitHub Actions**.

The site is served from `/PogoEventsCalendar/`. If you rename the repository, update `BASE_PATH` in `site.config.ts`.

## Project layout

```
src/
  App.tsx                 page layout, filter state
  components/             Header, AtAGlance, FilterPanel, EventCalendar, EventDetailsDialog, …
  hooks/useEvents.ts      fetches the ScrapedDuck feed (loading / error / retry)
  lib/events.ts           feed validation, colours, mapping to FullCalendar events
  lib/eventTypes.ts       type names and filter groups
  lib/filters.ts          filter logic (defaults, show/hide all, search, saved choices)
  lib/time.ts             live/upcoming status and date formatting
  theme/                  Chakra system (colours, global styles) and colour mode
  test/                   test setup, helpers and a sample of the real feed
```

## Credits

- Event information from [Leek Duck](https://leekduck.com/).
- Event data scraped by [ScrapedDuck](https://github.com/bigfoott/ScrapedDuck) (@bigfoott).
- Event colour palette by @pixelator on [Lospec](https://lospec.com/).
- Calendar by [FullCalendar](https://fullcalendar.io/).

This website is not officially affiliated with Pokémon GO and is intended to fall under Fair Use doctrine, similar to any other informational site such as a wiki. Pokémon and its trademarks are ©1995-2025 Nintendo, Creatures, and GAMEFREAK. All images and names owned and trademarked by Nintendo, Niantic, The Pokémon Company, and GAMEFREAK are property of their respective owners.

## License

[MIT](LICENSE) © 2025 James Sweeney
