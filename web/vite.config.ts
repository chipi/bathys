/// <reference types="vitest/config" />
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { createReadStream } from 'node:fs';
import { join, normalize, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { partsListWanted } from './scripts/model-settings.mjs';
import { reportSettings } from './scripts/report-settings.mjs';
import { contentDir, releaseRefusal, reportRoots } from './scripts/roots.mjs';
import { siteSettings } from './scripts/site-settings.mjs';

reportRoots();

// `npm run dev` only: the Globe's base map from the directory `make serve` mounts at /tiles.
const tiles = resolve(process.env.BATHYS_TILES ?? '../prototypes/01-explorer/data/tiles');
const devTiles: Plugin = {
	name: 'bathys-dev-tiles',
	apply: 'serve',
	configureServer(server) {
		server.middlewares.use('/tiles', (request, response) => {
			const file = join(tiles, normalize(decodeURIComponent(request.url!.split('?')[0])));
			const type = file.endsWith('.webp') ? 'image/webp' : 'application/json';
			createReadStream(file)
				.on('open', () => response.setHeader('Content-Type', type))
				.on('error', () => {
					response.statusCode = 404;
					response.end();
				})
				.pipe(response);
		});
	}
};

// `make release-build` asks the same before anything runs; this holds for `npm run build` alone.
const releaseGuard: Plugin = {
	name: 'bathys-release-guard',
	apply: 'build',
	configResolved() {
		const why = process.env.BATHYS_RELEASE === '1' ? releaseRefusal() : null;
		if (why) throw new Error(`release: refused: ${why}`);
	}
};

export default defineConfig({
	define: {
		__BATHYS_RELEASE__: JSON.stringify(process.env.BATHYS_RELEASE === '1'),
		__BATHYS_MODEL_PARTS__: JSON.stringify(partsListWanted(process.env)),
		...reportSettings(),
		...siteSettings()
	},
	server: { proxy: { '/api': 'http://127.0.0.1:18770' } },
	// A pattern of `import.meta.glob` cannot read a setting; an alias can.
	resolve: { alias: { '@content': contentDir() } },
	plugins: [
		releaseGuard,
		devTiles,
		sveltekit({
			preprocess: vitePreprocess(),
			adapter: adapter({
				pages: 'build',
				assets: 'build',
				fallback: '404.html',
				precompress: true,
				strict: true
			}),
			paths: {
				// Relative asset paths break on a locale landing with a trailing slash (RFC-015 §1, locales later).
				relative: false
			},
			// No hourly poll for a new deployment (SvelteKit 3's default); it still checks on tab focus.
			version: { pollInterval: 0 }
		})
	],
	test: {
		include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
		globalSetup: ['tests/outlines-first.ts']
	}
});
