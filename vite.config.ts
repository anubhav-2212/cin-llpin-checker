import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // A portable, single-page static build: works at / and /<repository>/.
  // Vite also resolves the validation worker relative to the bundled module.
  base: './',
  plugins: [react()],
});
