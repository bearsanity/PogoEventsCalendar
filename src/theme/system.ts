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
          value: { base: 'rgba(255, 202, 40, 0.22)', _dark: 'rgba(255, 202, 40, 0.14)' },
        },
        'app.hover': {
          value: { base: 'rgba(26, 35, 126, 0.06)', _dark: 'rgba(255, 255, 255, 0.08)' },
        },
      },
    },
  },
  globalCss: {
    'html, body': {
      minHeight: '100%',
    },
    body: {
      color: 'app.fg',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      background: 'linear-gradient(135deg, #eef1fb 0%, #e3e8f8 50%, #d6def5 100%)',
      backgroundAttachment: 'fixed',
    },
    '.dark body': {
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
      backgroundAttachment: 'fixed',
    },
    // Keep focus visible everywhere, including FullCalendar's own links and buttons.
    ':focus-visible': {
      outline: '3px solid {colors.brand.accent}',
      outlineOffset: '2px',
    },
  },
});

export const system = createSystem(defaultConfig, config);
