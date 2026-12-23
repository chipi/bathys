import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const mounts = {
  '/tiles/': path.resolve(here, '../data/tiles'),
};
const types = { '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.xml': 'text/xml', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };

// Serves the generated tiles (not committed) in dev/preview.
function mountsPlugin() {
  const mw = (req, res, next) => {
    const url = decodeURIComponent((req.url || '').split('?')[0]);
    for (const [prefix, dir] of Object.entries(mounts)) {
      if (url.startsWith(prefix)) {
        const file = path.join(dir, url.slice(prefix.length));
        if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; return res.end(); }
        res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
        return fs.createReadStream(file).pipe(res);
      }
    }
    next();
  };
  return {
    name: 'proto-mounts',
    configureServer(s) { s.middlewares.use(mw); },
    configurePreviewServer(s) { s.middlewares.use(mw); },
  };
}

export default defineConfig({ plugins: [mountsPlugin()], server: { host: true, allowedHosts: ['.ts.net'], fs: { allow: ['..'] } }, preview: { host: true, allowedHosts: ['.ts.net'] }, build: { target: 'esnext', chunkSizeWarningLimit: 6000 } });
