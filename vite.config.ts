import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { BASE_PATH } from './site.config.ts';

export default defineConfig({
  base: BASE_PATH,
  plugins: [react()],
  build: {
    // React + Chakra UI v3 + Emotion make up the main chunk (~170 kB gzipped);
    // FullCalendar is split into its own lazily loaded chunk.
    chunkSizeWarningLimit: 650,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
});
