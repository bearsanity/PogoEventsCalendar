import { Box, useBreakpointValue } from '@chakra-ui/react';
import type { EventClickArg, EventInput, EventMountArg } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import listPlugin from '@fullcalendar/list';
import FullCalendar from '@fullcalendar/react';
import { useEffect, useRef } from 'react';

const plugins = [dayGridPlugin, listPlugin];

function openEventLink(info: EventClickArg) {
  info.jsEvent.preventDefault();
  const url = info.event.url;
  if (url) window.open(url, '_blank', 'noopener,noreferrer');
}

/** Makes FullCalendar's event links open in a new tab safely (incl. middle-click). */
function markLinksExternal(info: EventMountArg) {
  const links =
    info.el instanceof HTMLAnchorElement
      ? [info.el]
      : Array.from(info.el.querySelectorAll<HTMLAnchorElement>('a[href]'));
  for (const link of links) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
}

export function EventCalendar({ events }: { events: EventInput[] }) {
  const calendarRef = useRef<FullCalendar>(null);
  // A month grid is unreadable on a phone held upright, so narrow screens default to a
  // one-week list. (A month list repeats every multi-day event on every day it spans.)
  const view = useBreakpointValue({ base: 'listWeek', md: 'dayGridMonth' }) ?? 'dayGridMonth';
  // On phones show only start times, so the list's time column stays narrow.
  const showEventEnd = useBreakpointValue({ base: false, md: true }) ?? true;

  useEffect(() => {
    calendarRef.current?.getApi().changeView(view);
  }, [view]);

  return (
    <Box
      className="event-calendar"
      bg="app.panel"
      borderWidth="1px"
      borderColor="app.panelBorder"
      borderRadius="2xl"
      boxShadow="lg"
      p={{ base: 3, md: 5 }}
      css={calendarStyles}
    >
      <FullCalendar
        ref={calendarRef}
        plugins={plugins}
        initialView={view}
        events={events}
        height="auto"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,listWeek',
        }}
        buttonText={{ today: 'Today', dayGridMonth: 'Month', listWeek: 'Week list' }}
        eventTimeFormat={{ hour: 'numeric', minute: '2-digit', meridiem: 'short' }}
        eventDisplay="block"
        displayEventEnd={showEventEnd}
        noEventsContent="No events match the selected filters in this range."
        eventClick={openEventLink}
        eventDidMount={markLinksExternal}
      />
    </Box>
  );
}

// FullCalendar v6 injects its own CSS; we only override its variables and a few details.
const calendarStyles = {
  '--fc-border-color': '{colors.app.calendarGrid}',
  '--fc-page-bg-color': '{colors.app.panel}',
  '--fc-neutral-bg-color': '{colors.app.hover}',
  '--fc-list-event-hover-bg-color': '{colors.app.hover}',
  '--fc-today-bg-color': '{colors.app.today}',
  '--fc-button-bg-color': '{colors.brand.navy}',
  '--fc-button-border-color': '{colors.brand.navy}',
  '--fc-button-hover-bg-color': '#283593',
  '--fc-button-hover-border-color': '#283593',
  '--fc-button-active-bg-color': '{colors.brand.accent}',
  '--fc-button-active-border-color': '{colors.brand.accent}',
  '--fc-button-text-color': '#ffffff',
  '& .fc .fc-button-primary:not(:disabled).fc-button-active, & .fc .fc-button-primary:not(:disabled):active':
    { color: '{colors.brand.ink}' },
  '& .fc .fc-button:focus-visible': {
    outline: '3px solid {colors.brand.accent}',
    outlineOffset: '2px',
    boxShadow: 'none',
  },
  '& .fc .fc-toolbar': { flexWrap: 'wrap', gap: '0.5rem' },
  '& .fc .fc-toolbar-title': {
    fontSize: { base: '1.15rem', md: '1.5rem' },
    fontWeight: 'bold',
    color: 'app.accentText',
  },
  '& .fc .fc-col-header-cell-cushion, & .fc .fc-daygrid-day-number, & .fc .fc-list-day-cushion a': {
    color: 'app.fg',
    textDecoration: 'none',
  },
  '& .fc .fc-list-day-cushion': { bg: 'app.hover' },
  '& .fc .fc-daygrid-event': { whiteSpace: 'normal', cursor: 'pointer' },
  // Let the time and title wrap onto separate lines instead of breaking words.
  '& .fc .fc-daygrid-block-event .fc-event-main-frame': { flexWrap: 'wrap', columnGap: '0.25rem' },
  '& .fc .fc-event-title': { wordBreak: 'normal', overflowWrap: 'break-word' },
  '& .fc .fc-daygrid-day.fc-day-today': {
    boxShadow: 'inset 0 0 0 2px {colors.brand.accent}',
  },
  '& .fc .fc-day-today .fc-daygrid-day-number': { color: 'app.accentText', fontWeight: 'bold' },
  '& .fc .fc-daygrid-event .fc-event-title': { fontWeight: 600 },
  '& .fc .fc-daygrid-dot-event': { color: 'app.fg' },
  '& .fc .fc-list-event': { cursor: 'pointer' },
  '& .fc .fc-list-event-time, & .fc .fc-list-event-graphic': {
    width: '1%',
    whiteSpace: 'nowrap',
  },
  '& .fc .fc-list-table td': { px: { base: 2, md: 3.5 } },
  '& .fc .fc-list-event-title a, & .fc .fc-list-event-time': { color: 'app.fg' },
  '& .fc .fc-list-empty': { bg: 'transparent', color: 'app.muted' },
} as const;
