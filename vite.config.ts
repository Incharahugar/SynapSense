import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, Plugin } from 'vite';

// In-memory clinical dataset for Vite Dev Server API middleware
function devApiPlugin(): Plugin {
  return {
    name: 'snapsense-dev-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api/')) {
          return next();
        }

        res.setHeader('Content-Type', 'application/json');

        // /api/health
        if (req.url === '/api/health') {
          res.statusCode = 200;
          return res.end(JSON.stringify({
            status: 'healthy',
            mode: 'embedded-vite-dev',
            timestamp: new Date().toISOString(),
          }));
        }

        // Return empty or pass through for client mock handlers
        next();
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), devApiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
