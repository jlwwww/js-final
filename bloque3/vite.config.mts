import { defineConfig } from 'vite';

export default defineConfig({
  publicDir: '../compartido/imagenes',
  build: { outDir: '../dist/portal', emptyOutDir: true },
});
