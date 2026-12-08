import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import pkg from './package.json' with { type: 'json' };

// Dependencies and peer dependencies stay external: consumers install and dedupe them.
const externals = [...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies)];
const isExternal = (id) => externals.some((dep) => id === dep || id.startsWith(`${dep}/`));

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: true,
    // Consumers minify in their own builds; readable output is easier to debug.
    minify: false,
    lib: {
      entry: 'src/index.js',
      formats: ['es'],
      fileName: 'react-signals-plot',
    },
    rolldownOptions: {
      external: isExternal,
    },
  },
  test: {
    environment: 'jsdom',
    include: ['test/**/*.test.{js,jsx}'],
  },
});
