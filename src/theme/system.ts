import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';

/**
 * Pokémon GO-inspired palette: the game's teal menus, Poké Ball red and Pokémon yellow.
 * Every text pairing below is at least 4.5:1, and every non-text indicator (focus ring,
 * borders of controls, today marker) at least 3:1 (WCAG 1.4.3 / 1.4.11).
 * The event colours live in lib/events.ts and are deliberately unchanged.
 */
const config = defineConfig({
  theme: {
    tokens: {
      colors: {
        go: {
          teal: { value: '#0a6f68' }, // white text 6.0:1
          tealDeep: { value: '#0a6560' }, // white text 6.9:1
          tealNight: { value: '#062e33' },
          mint: { value: '#5ce1d2' },
          blue: { value: '#12507f' }, // white text 8.5:1
          red: { value: '#c8231b' }, // Poké Ball red, white text 5.7:1
          yellow: { value: '#ffcb05' }, // Pokémon yellow
          ink: { value: '#0d2b30' },
        },
      },
    },
    semanticTokens: {
      colors: {
        'app.panel': { value: { base: '#ffffff', _dark: '#0b3440' } },
        'app.panelBorder': {
          value: { base: 'rgba(10, 101, 96, 0.18)', _dark: 'rgba(92, 225, 210, 0.2)' },
        },
        'app.subtle': { value: { base: '#eef8f6', _dark: '#0e3d4a' } },
        'app.fg': { value: { base: '{colors.go.ink}', _dark: '#f2fbfa' } },
        // 6.7:1 on white, 8.4:1 on the dark panel.
        'app.muted': { value: { base: '#44606a', _dark: '#b5d3d6' } },
        // Headings and links on panels: 6.9:1 / 8.3:1.
        'app.accentText': { value: { base: '{colors.go.tealDeep}', _dark: '{colors.go.mint}' } },
        // Primary buttons: teal with white text in light mode, mint with dark text in dark mode.
        'app.primary': { value: { base: '{colors.go.teal}', _dark: '{colors.go.mint}' } },
        'app.primaryHover': { value: { base: '{colors.go.tealNight}', _dark: '#8eeee3' } },
        'app.onPrimary': { value: { base: '#ffffff', _dark: '{colors.go.tealNight}' } },
        // Borders of controls (inputs, toggle chips): 3:1 or more against the panel.
        'app.controlBorder': { value: { base: '#6b8a91', _dark: '#7fa3ab' } },
        'app.calendarGrid': {
          value: { base: 'rgba(10, 101, 96, 0.16)', _dark: 'rgba(255, 255, 255, 0.14)' },
        },
        'app.today': {
          value: { base: 'rgba(92, 225, 210, 0.16)', _dark: 'rgba(255, 203, 5, 0.08)' },
        },
        // Ring round today's cell: 3.9:1 on white (teal) and 8.7:1 on the dark panel (yellow).
        'app.todayRing': { value: { base: '#0f8f87', _dark: '{colors.go.yellow}' } },
        // Day numbers of the neighbouring months: dimmer than normal text but still 4.5:1.
        'app.dimText': { value: { base: '#5a7279', _dark: '#8fb3b8' } },
        // Focus indicator: 14:1 on light surfaces, 8.7:1+ on dark ones.
        'app.focusRing': { value: { base: '{colors.go.tealNight}', _dark: '{colors.go.yellow}' } },
        'app.hover': {
          value: { base: 'rgba(10, 101, 96, 0.07)', _dark: 'rgba(255, 255, 255, 0.07)' },
        },
      },
    },
  },
  globalCss: {
    html: {
      minHeight: '100%',
      backgroundColor: '#e8f8f5',
      background: 'linear-gradient(160deg, #e8f8f5 0%, #e9f3fb 60%, #e6effa 100%)',
    },
    'html.dark': {
      backgroundColor: '#04222a',
      background: 'linear-gradient(160deg, #04222a 0%, #072f3b 55%, #0b2a4a 100%)',
    },
    body: {
      background: 'transparent',
      color: 'app.fg',
      fontFamily:
        "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
      lineHeight: 1.5,
    },
    '.visually-hidden': {
      position: 'absolute',
      width: '1px',
      height: '1px',
      padding: 0,
      margin: '-1px',
      overflow: 'hidden',
      clip: 'rect(0, 0, 0, 0)',
      whiteSpace: 'nowrap',
      border: 0,
    },
    // One focus indicator for everything, including Chakra components and FullCalendar's
    // links and buttons. !important beats the component recipes' own (low-contrast) rings.
    ':focus-visible': {
      outline: '3px solid {colors.app.focusRing} !important',
      outlineOffset: '2px !important',
      boxShadow: 'none !important',
    },
    // The header and footer are teal/blue in both modes, so their focus ring is always yellow.
    'header :focus-visible, footer :focus-visible': {
      outlineColor: '{colors.go.yellow} !important',
    },
    // Respect the user's reduced-motion setting (drawer, dialog and hover animations).
    '*, *::before, *::after': {
      _motionReduce: {
        animationDuration: '0.01ms !important',
        animationIterationCount: '1 !important',
        transitionDuration: '0.01ms !important',
        scrollBehavior: 'auto !important',
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
