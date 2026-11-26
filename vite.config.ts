import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Serves the Vercel functions in /api during `npm run dev`, so the whole app
 * (feed pipeline, chat, search) runs locally with one command. In production
 * Vercel runs the same files as serverless functions.
 */
function devApi(): Plugin {
  return {
    name: 'researchtea-dev-api',
    apply: 'serve',
    configureServer(server) {
      // Server-side secrets from .env.local. They are never exposed to the browser bundle.
      const env = loadEnv('development', process.cwd(), '');
      for (const [key, value] of Object.entries(env)) if (key.startsWith('GEMINI_')) process.env[key] ??= value;

      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
        const route = /^\/api\/([\w-]+)$/.exec(url.pathname)?.[1];
        if (!route) return next();
        try {
          const mod = await server.ssrLoadModule(`/api/${route}.ts`);
          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(chunk as Buffer);
          const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
          const response: Response = await mod.default.fetch(
            new Request(url, {
              method: req.method,
              headers: req.headers as Record<string, string>,
              body: hasBody ? Buffer.concat(chunks) : undefined,
            }),
          );
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          if (response.body) {
            const reader = response.body.getReader();
            for (;;) {
              const { done, value } = await reader.read();
              if (done) break;
              res.write(value);
            }
          }
          res.end();
        } catch (e) {
          server.ssrFixStacktrace(e as Error);
          console.error(e);
          res.statusCode = 500;
          res.setHeader('content-type', 'application/json');
          res.end(JSON.stringify({ error: 'The local API failed. See the terminal.' }));
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), devApi()],
});
