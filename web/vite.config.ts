import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // O front consome /shared direto do fonte, sem passo de build.
      // (A API usa o mesmo pacote pelo `dist`, gerado por `npm run build -w shared`.)
      '@padaria/shared': fileURLToPath(new URL('../shared/src/index.ts', import.meta.url)),
    },
  },
});
