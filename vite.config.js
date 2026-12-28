import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Runs the /api functions during `npm run dev`; Vercel runs them in production.
const localApi = () => ({
  name: 'local-api',
  configureServer(server) {
    server.middlewares.use('/api', async (req, res) => {
      const url = new URL(req.url, 'http://local');
      const name = url.pathname.slice(1);
      res.status = (c) => { res.statusCode = c; return res; };
      res.json = (d) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(d)); };
      if (!['data', 'create-order'].includes(name)) return res.status(404).json({});
      try {
        let raw = '';
        for await (const chunk of req) raw += chunk;
        req.query = Object.fromEntries(url.searchParams);
        req.body = raw ? JSON.parse(raw) : {};
        await (await server.ssrLoadModule(`/api/${name}.js`)).default(req, res);
      } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
    });
  },
});

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''));
  return { plugins: [react(), localApi()], envPrefix: 'REACT_APP_' };
});
