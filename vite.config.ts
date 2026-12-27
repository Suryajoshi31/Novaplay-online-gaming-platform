import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api/free-games-feed': {
        target: 'https://gamemonetize.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/free-games-feed/, '/feed.php'),
      },
    },
  },
});
