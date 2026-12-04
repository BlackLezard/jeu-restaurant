import { defineConfig } from 'vite';

// base './' : les chemins restent relatifs, ce qui marche sur GitHub Pages
// et plus tard dans l'app Android/iOS (Capacitor).
export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 2000 }, // Phaser est gros, c'est normal
});
