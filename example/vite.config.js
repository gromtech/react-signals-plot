import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Demo app: `npm run dev` serves it, `npm run build-example` builds it into example/dist.
export default defineConfig({
  root: import.meta.dirname,
  base: './',
  plugins: [react()],
  server: { port: 9001 },
  // MUI makes the demo bundle larger than Vite's default warning limit; the library itself is small.
  build: { outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 1000 },
});
