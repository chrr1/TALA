import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/**
 * Nama repositori GitHub untuk GitHub Pages (project site).
 * Saat `npm run build` dan `npm run preview`, aset dan rute disajikan dari
 * `/thinktrail/` agar cocok dengan https://<pengguna>.github.io/thinktrail/.
 * Saat `npm run dev`, aplikasi tetap berjalan di akar `/`.
 */
const GITHUB_PAGES_BASE = '/thinktrail/';

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? GITHUB_PAGES_BASE : '/',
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
