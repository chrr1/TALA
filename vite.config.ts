import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/**
 * Dengan custom domain (`tala.wecloud.my.id`) atau dev lokal, aplikasi
 * disajikan dari akar `/`. Bila perlu subpath lain, set `VITE_BASE_PATH`.
 */
const BASE_PATH = process.env.VITE_BASE_PATH || '/';

export default defineConfig(() => ({
  base: BASE_PATH,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
}));
