import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const mounts = {
  '/tiles/': path.resolve(here, '../data/tiles'),
  '/cesium/': path.resolve(here, 'node_modules/cesium/Build/Cesium'),
};
const types = { '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.xml': 'text/xml', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };

// Serves generated tiles and Cesium's runtime assets in dev/preview; copies the
// Cesium assets into dist (the generated tiles are not copied: they are not committed).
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
    closeBundle() {
      const src = mounts['/cesium/'];
      for (const d of ['Workers', 'ThirdParty', 'Assets', 'Widgets']) fs.cpSync(path.join(src, d), path.resolve(here, 'dist/cesium', d), { recursive: true });
    },
  };
}

// day.html reads the running extension through this: one origin, as the product has, and the platform sends no CORS headers.
const proxy = { '/api': process.env.OCEAN_SERVER || 'http://127.0.0.1:18770' };

export default defineConfig({ plugins: [mountsPlugin()], server: { host: true, fs: { allow: ['..'] }, proxy }, preview: { host: true, proxy }, build: { target: 'esnext', chunkSizeWarningLimit: 6000 } });
