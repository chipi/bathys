/// <reference types="vitest/config" />
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			preprocess: vitePreprocess(),
			adapter: adapter({
				pages: 'build',
				assets: 'build',
				fallback: '404.html',
				precompress: false,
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
		include: ['src/**/*.test.ts', 'tests/**/*.test.ts']
	}
});
