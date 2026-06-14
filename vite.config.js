import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Dev-only middleware: mount the same serverless handlers in api/ so
 * `npm run dev` serves /api/photos and /api/photo locally. In production
 * Vercel/Netlify run those files as real functions.
 */
function devApi() {
  return {
    name: 'dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) return next();
        const path = req.url.split('?')[0];
        try {
          if (path === '/api/photos') {
            const m = await server.ssrLoadModule('/api/photos.js');
            return void (await m.default(req, res));
          }
          if (path === '/api/photo') {
            const m = await server.ssrLoadModule('/api/photo.js');
            return void (await m.default(req, res));
          }
        } catch (e) {
          res.statusCode = 500;
          res.end(String(e?.stack || e));
          return;
        }
        next();
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), devApi()],
  build: {
    target: 'es2020',
    cssCodeSplit: true,
  },
});
