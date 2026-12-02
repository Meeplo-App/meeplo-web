import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));

// Vive en meeplo.com.mx/pieza-perdida/ (GitHub Pages, sin paso de compilación en el
// servidor): `npm run build` escribe la página ya compilada en /pieza-perdida/ en la raíz
// del repositorio, y eso es lo que se sube. Multipágina: la experiencia (index.html) y el
// manual del meeplo (manual/index.html → /pieza-perdida/manual/). Animaciones con CSS.
export default defineConfig({
  base: '/pieza-perdida/',
  plugins: [preact()],
  build: {
    target: 'es2020',
    outDir: resolve(root, '../../pieza-perdida'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        manual: resolve(root, 'manual/index.html'),
      },
    },
  },
});
