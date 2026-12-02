import { Box, useBreakpointValue } from '@chakra-ui/react';
import type { DayCellMountArg, EventClickArg, EventInput, EventMountArg } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import listPlugin from '@fullcalendar/list';
import FullCalendar from '@fullcalendar/react';
import { useEffect, useRef } from 'react';
import type { RawEvent } from '../lib/events';
import { labelForType } from '../lib/eventTypes';

const plugins = [dayGridPlugin, listPlugin];

/**
 * Each event opens its details dialog, so it's announced as a button that opens a
 * dialog. The event type is added as text (visually hidden in the month grid, shown
 * in the list) so the type isn't conveyed by colour alone (WCAG 1.4.1).
 */
function describeEvent(info: EventMountArg) {
  const type = labelForType(String(info.event.extendedProps.eventType ?? ''));
  const target =
    info.el.getAttribute('tabindex') !== null
      ? info.el
      : info.el.querySelector<HTMLElement>('[tabindex]');
  info.el.title = `${info.event.title} (${type})`;
  if (target && !target.querySelector('.event-type')) {
    target.setAttribute('role', 'button');
    target.setAttribute('aria-haspopup', 'dialog');
    const note = document.createElement('span');
    note.className = info.view.type.startsWith('list')
      ? 'event-type'
      : 'event-type visually-hidden';
    note.textContent = info.view.type.startsWith('list') ? type : `, ${type}`;
    target.append(note);
  }
}

/**
 * Day cells are labelled by their date number only, which hides the events inside
 * from their accessible name (WCAG 2.5.3). The date link inside still reads out the
 * full date, so the label isn't needed.
 */
function unlabelDayCell(info: DayCellMountArg) {
  info.el.removeAttribute('aria-labelledby');
}

/**
 * Patches FullCalendar v6 markup that fails WCAG checks:
 * - prev/next buttons are icon-only, named only by `title`, and contain an
 *   unlabelled role="img" icon (WCAG 1.1.1 / 4.1.2);
 * - the view wrapper is a plain div with aria-labelledby, which ARIA doesn't allow.
 * FullCalendar's renderer only re-applies attributes it changes, so these stick.
 */
function patchCalendarMarkup(root: HTMLElement | null) {
  if (!root) return;
  for (const icon of root.querySelectorAll('.fc-button .fc-icon')) {
    icon.removeAttribute('role');
    icon.setAttribute('aria-hidden', 'true');
  }
  for (const button of root.querySelectorAll<HTMLButtonElement>('.fc-button[title]')) {
    if (!button.textContent?.trim()) button.setAttribute('aria-label', button.title);
  }
  for (const harness of root.querySelectorAll('.fc-view-harness[aria-labelledby]')) {
    harness.removeAttribute('aria-labelledby');
  }
}

interface EventCalendarProps {
  events: EventInput[];
  onSelect: (event: RawEvent) => void;
}

export function EventCalendar({ events, onSelect }: EventCalendarProps) {
  const calendarRef = useRef<FullCalendar>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const patchMarkup = () => patchCalendarMarkup(wrapperRef.current);
  const handleClick = (info: EventClickArg) => {
    info.jsEvent.preventDefault();
    const raw = info.event.extendedProps.raw as RawEvent | undefined;
    if (raw) onSelect(raw);
  };
  // A month grid is unreadable on a phone held upright, so narrow screens default to a
  // one-week list. (A month list repeats every multi-day event on every day it spans.)
  const view = useBreakpointValue({ base: 'listWeek', md: 'dayGridMonth' }) ?? 'dayGridMonth';
  // On phones show only start times, so the list's time column stays narrow.
  const showEventEnd = useBreakpointValue({ base: false, md: true }) ?? true;

  useEffect(() => {
    calendarRef.current?.getApi().changeView(view);
  }, [view]);

  return (
    <Box ref={wrapperRef} className="event-calendar" css={calendarStyles}>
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
        buttonText={{ today: 'Today', dayGridMonth: 'Month', listWeek: 'List' }}
        eventTimeFormat={{ hour: 'numeric', minute: '2-digit', meridiem: 'short' }}
        eventDisplay="block"
        displayEventEnd={showEventEnd}
        noEventsContent="No events match your filters this week. Try another week, or show more event types."
        eventClick={handleClick}
        eventDidMount={describeEvent}
        dayCellDidMount={unlabelDayCell}
        viewDidMount={patchMarkup}
        datesSet={patchMarkup}
      />
    </Box>
  );
}

// FullCalendar v6 injects its own CSS; we only override its variables and a few details.
const calendarStyles = {
  '--fc-border-color': '{colors.app.calendarGrid}',
  '--fc-page-bg-color': '{colors.app.panel}',
  '--fc-neutral-bg-color': '{colors.app.subtle}',
  '--fc-list-event-hover-bg-color': '{colors.app.hover}',
  '--fc-today-bg-color': '{colors.app.today}',
  '--fc-button-bg-color': 'transparent',
  '--fc-button-border-color': '{colors.app.controlBorder}',
  '--fc-button-hover-bg-color': '{colors.app.hover}',
  '--fc-button-hover-border-color': '{colors.app.controlBorder}',
  '--fc-button-active-bg-color': '{colors.app.primary}',
  '--fc-button-active-border-color': '{colors.app.primary}',
  '--fc-button-text-color': '{colors.app.fg}',
  '& .fc .fc-button': {
    borderWidth: '2px',
    borderRadius: '999px !important',
    fontWeight: 600,
    padding: '0.35em 0.9em',
    minHeight: '40px',
    minWidth: '40px',
  },
  '& .fc .fc-button-primary:disabled': { opacity: 0.55 },
  '& .fc .fc-button-primary:not(:disabled).fc-button-active, & .fc .fc-button-primary:not(:disabled):active':
    { color: '{colors.app.onPrimary}' },
  // FullCalendar draws its own faint focus shadow; the global focus ring replaces it.
  '& .fc .fc-button:focus, & .fc .fc-button-primary:not(:disabled):focus': { boxShadow: 'none' },
  // Separate grouped buttons so a focused button's ring is visible on all sides, and keep
  // it above its neighbours. (!important: FullCalendar's CSS is unlayered, so it beats
  // Chakra's layered styles regardless of specificity.)
  '& .fc .fc-button-group': { gap: '6px' },
  '& .fc .fc-button-group > .fc-button': { marginLeft: '0 !important' },
  '& .fc .fc-button-group > .fc-button:focus-visible': { zIndex: '2 !important' },
  '& .fc .fc-today-button': { marginLeft: '6px !important' },
  // FullCalendar darkens a focused event with a black overlay, which drops the black
  // text below 4.5:1 on darker event colours. The focus ring already shows focus.
  '& .fc .fc-event:focus::after': { display: 'none' },
  '& .fc .fc-toolbar': { flexWrap: 'wrap', gap: '0.75rem' },
  '& .fc .fc-toolbar-title': {
    fontSize: { base: '1.2rem', md: '1.5rem' },
    fontWeight: 'bold',
    color: 'app.fg',
  },
  '& .fc .fc-col-header-cell': { bg: 'app.subtle' },
  '& .fc .fc-col-header-cell-cushion': {
    color: 'app.muted',
    fontSize: 'sm',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 'wide',
    py: 2,
  },
  '& .fc .fc-daygrid-day-number, & .fc .fc-list-day-cushion a': {
    color: 'app.fg',
    textDecoration: 'none',
  },
  '& .fc .fc-list-day-cushion': { bg: 'app.subtle' },
  '& .fc .fc-daygrid-event': {
    whiteSpace: 'normal',
    cursor: 'pointer',
    borderRadius: '6px',
    padding: '1px 3px',
    marginBottom: '3px',
  },
  '& .fc .fc-daygrid-event:hover': { filter: 'brightness(1.06)' },
  // Let the time and title wrap onto separate lines instead of breaking words.
  '& .fc .fc-daygrid-block-event .fc-event-main-frame': { flexWrap: 'wrap', columnGap: '0.25rem' },
  '& .fc .fc-event-title': { wordBreak: 'normal', overflowWrap: 'break-word' },
  '& .fc .fc-daygrid-day.fc-day-today': {
    boxShadow: 'inset 0 0 0 2px {colors.app.todayRing}',
  },
  // FullCalendar fades other months' days with opacity 0.3, which fails contrast.
  '& .fc .fc-daygrid-day.fc-day-other .fc-daygrid-day-top': { opacity: 1 },
  '& .fc .fc-day-other .fc-daygrid-day-number': { color: 'app.dimText' },
  // Every date number gets the same box, so all date headers in a week are the same
  // height. FullCalendar lines up multi-day bars assuming they are; a taller header in
  // one cell (e.g. today's circle) shifts that cell's events down into its neighbours'.
  '& .fc .fc-daygrid-day-number': {
    boxSizing: 'border-box',
    minW: '1.9em',
    height: '1.9em',
    lineHeight: '1.9em',
    textAlign: 'center',
    m: 1,
    p: '0 0.45em',
    borderRadius: 'full',
  },
  // Today's date number sits in a filled circle, so "today" isn't shown by colour alone.
  '& .fc .fc-day-today .fc-daygrid-day-number': {
    bg: 'app.primary',
    color: 'app.onPrimary',
    fontWeight: 'bold',
  },
  '& .fc .fc-daygrid-event .fc-event-title': { fontWeight: 600 },
  '& .fc .fc-daygrid-dot-event': { color: 'app.fg' },
  '& .fc .fc-list-event': { cursor: 'pointer' },
  '& .fc .fc-list-event-time, & .fc .fc-list-event-graphic': {
    width: '1%',
    whiteSpace: 'nowrap',
  },
  '& .fc .fc-list-event-dot': { borderWidth: '6px' },
  '& .fc .fc-list-table td': { px: { base: 2, md: 3.5 }, py: 2.5 },
  '& .fc .fc-list-event-title a, & .fc .fc-list-event-time': { color: 'app.fg' },
  '& .fc .fc-list-event-title a': { fontWeight: 600, textDecoration: 'none' },
  '& .fc .fc-list-event-title .event-type': {
    display: 'block',
    fontSize: 'xs',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 'wide',
    color: 'app.muted',
  },
  '& .fc .fc-list-empty': { bg: 'transparent', color: 'app.muted' },
} as const;
