import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';

const config = defineConfig({
  theme: {
    tokens: {
      colors: {
        brand: {
          accent: { value: '#ffca28' },
          accentDeep: { value: '#ff9800' },
          navy: { value: '#1a237e' },
          navyDeep: { value: '#0d1b4a' },
          ink: { value: '#1a1a2e' },
        },
      },
    },
    semanticTokens: {
      colors: {
        // Panels (header, sidebar, calendar card)
        'app.panel': { value: { base: '#ffffff', _dark: '{colors.brand.navyDeep}' } },
        'app.panelBorder': {
          value: { base: 'rgba(26, 35, 126, 0.15)', _dark: 'rgba(255, 202, 40, 0.18)' },
        },
        'app.header': { value: { base: '{colors.brand.navy}', _dark: '{colors.brand.navy}' } },
        'app.fg': { value: { base: '{colors.brand.ink}', _dark: '#ffffff' } },
        'app.muted': { value: { base: '#4a5068', _dark: 'rgba(255, 255, 255, 0.78)' } },
        // The yellow accent is too light for text on white, so light mode uses a deep amber.
        'app.accentText': { value: { base: '#8a5a00', _dark: '{colors.brand.accent}' } },
        'app.calendarGrid': {
          value: { base: 'rgba(26, 35, 126, 0.15)', _dark: 'rgba(255, 255, 255, 0.14)' },
        },
        'app.today': {
          value: { base: 'rgba(255, 202, 40, 0.18)', _dark: 'rgba(255, 202, 40, 0.08)' },
        },
        // Switch track when off: 3:1 against the panel and against the white thumb (WCAG 1.4.11).
        'app.switchOff': { value: '#6f7aa3' },
        // The yellow "on" track is only 1.3:1 against a white panel, so light mode outlines it.
        'app.switchBorder': { value: { base: '#6f7aa3', _dark: 'transparent' } },
        // Day numbers of the neighbouring months: dimmer than normal text but still 4.5:1.
        'app.dimText': { value: { base: '#5f6680', _dark: '#9aa3c7' } },
        // Focus indicator: 3:1 against light surfaces (navy) and dark ones (yellow). WCAG 1.4.11.
        'app.focusRing': { value: { base: '{colors.brand.navy}', _dark: '{colors.brand.accent}' } },
        'app.hover': {
          value: { base: 'rgba(26, 35, 126, 0.06)', _dark: 'rgba(255, 255, 255, 0.08)' },
        },
      },
    },
  },
  globalCss: {
    html: {
      minHeight: '100%',
      background: 'linear-gradient(135deg, #eef1fb 0%, #e3e8f8 50%, #d6def5 100%)',
    },
    'html.dark': {
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    },
    body: {
      background: 'transparent',
      color: 'app.fg',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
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
    ':focus-visible, .chakra-switch__control[data-focus-visible]': {
      outline: '3px solid {colors.app.focusRing} !important',
      outlineOffset: '2px !important',
      boxShadow: 'none !important',
    },
    // The header and footer are navy in both modes, so their focus ring is always yellow.
    'header :focus-visible, footer :focus-visible': {
      outlineColor: '{colors.brand.accent} !important',
    },
    // Respect the user's reduced-motion setting (drawer, menu and switch animations).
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
