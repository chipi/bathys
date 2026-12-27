import { spawnSync } from 'node:child_process';
import {
	cpSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	statSync,
	writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { all, CONTENT, first } from './body';

function build(contentDir: string, more: NodeJS.ProcessEnv = {}) {
	// Fault reports and the visit counter are off unless a test says so, whatever web/.env holds.
	const off = Object.fromEntries(
		['ERRORS', 'ENVIRONMENT', 'STATS_SITE', 'STATS_DOMAINS'].map((n) => [`PUBLIC_BATHYS_${n}`, ''])
	);
	const env: NodeJS.ProcessEnv = {
		...process.env,
		...off,
		BATHYS_CONTENT_DIR: contentDir,
		...more
	};
	// Vitest's own settings would make this a test build.
	delete env.NODE_ENV;
	delete env.VITEST;
	delete env.MODE;
	return spawnSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build'], {
		env,
		encoding: 'utf8'
	});
}

describe('production build', () => {
	it('fails on a file that breaks its schema', () => {
		const root = mkdtempSync(join(tmpdir(), 'bathys-content-'));
		try {
			cpSync(CONTENT, root, { recursive: true });
			const { id } = first('asset', all<{ id: string }>('asset'));
			const file = join(root, 'asset', `${id}.json`);
			const entry = JSON.parse(readFileSync(file, 'utf8'));
			writeFileSync(file, JSON.stringify({ ...entry, surprise: true }));

			const result = build(root);

			expect(result.status).not.toBe(0);
			expect(result.stderr).toContain(`asset/${id}.json: schema:`);
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	}, 180_000);

	it('puts nothing of an uncleared dataset of the snapshot into the built files', () => {
		const root = mkdtempSync(join(tmpdir(), 'bathys-snapshot-'));
		const entry = (name: string, show: string) => ({
			provider: `provider-${name}`,
			dataset_id: `id-${name}`,
			title: `title-${name}`,
			licence: `licence-${name}`,
			licence_url: null,
			credit_text: `credit-${name}`,
			landing_url: null,
			cadence: 'daily',
			show,
			show_basis: `basis-${name}`,
			show_decided_on: `decided-${name}`,
			retrieved_at: `retrieved-${name}`
		});
		const uncleared = ['zzunread', 'zzrefused', 'zzpending'];
		try {
			const file = join(root, 'datasets.json');
			writeFileSync(
				file,
				JSON.stringify([
					entry('zzcleared', 'yes'),
					entry(uncleared[0], 'to_verify'),
					entry(uncleared[1], 'no'),
					entry(uncleared[2], 'conditional')
				])
			);

			const result = build(CONTENT, { BATHYS_DATASETS: file });

			expect(result.status, result.stderr).toBe(0);
			const built = (readdirSync('build', { recursive: true }) as string[])
				.map((name) => join('build', name))
				.filter((path) => statSync(path).isFile())
				.map((path) => ({ path, text: readFileSync(path, 'utf8') }));
			const holding = (wanted: string) =>
				built.filter(({ text }) => text.includes(wanted)).map(({ path }) => path);
			for (const name of uncleared) {
				for (const field of ['id', 'title', 'basis', 'provider', 'licence', 'credit']) {
					expect(holding(`${field}-${name}`)).toEqual([]);
				}
			}
			// The Sources page prints a cleared dataset's citation; the rest of its record stays out.
			for (const field of ['basis', 'decided', 'retrieved']) {
				expect(holding(`${field}-zzcleared`)).toEqual([]);
			}
			// What /privacy says of the browser, held against every built file.
			expect(holding('document.cookie')).toEqual([]);
			expect(holding('localStorage')).toEqual([]);
			const page = readFileSync(join('build', 'data.html'), 'utf8');
			expect(page).toContain('title-zzcleared');
			expect(page).toContain('licence-zzcleared');
		} finally {
			rmSync(root, { recursive: true, force: true });
			// The output holds made-up rows: nothing may serve or publish it.
			rmSync('build', { recursive: true, force: true });
		}
	}, 180_000);

	it('holds the error report and the visit counter only when their settings are set', () => {
		const holding = (wanted: string) =>
			(readdirSync('build', { recursive: true }) as string[])
				.filter((name) => /\.(html|js|json)$/.test(name))
				.filter((name) => readFileSync(join('build', name), 'utf8').includes(wanted));
		const marks = [
			'/s/script.js',
			'errors.invalid',
			'sentry.javascript',
			'localStorage',
			'bathys-test-site'
		];
		try {
			expect(build(CONTENT).status).toBe(0);
			for (const mark of marks) expect(holding(mark), mark).toEqual([]);

			const on = build(CONTENT, {
				PUBLIC_BATHYS_ERRORS: '1',
				PUBLIC_BATHYS_STATS_SITE: 'bathys-test-site'
			});
			expect(on.status, on.stderr).toBe(0);
			for (const mark of marks) expect(holding(mark), mark).not.toEqual([]);
			// The tag is added in the browser, and the library is in no page's first chunks.
			const pages = holding('<html').filter((name) => name.endsWith('.html'));
			const first = new Set(
				pages.flatMap((name) =>
					[
						...readFileSync(join('build', name), 'utf8').matchAll(/_app\/immutable\/[^"']+\.js/g)
					].map(([file]) => file)
				)
			);
			expect(first.size).toBeGreaterThan(0);
			for (const file of holding('errors.invalid')) expect(first).not.toContain(file);
			expect(holding('<script defer="" src="/s/script.js"')).toEqual([]);
			// What the report's library would need to keep something in the browser.
			const library = holding('errors.invalid').map((name) =>
				readFileSync(join('build', name), 'utf8')
			);
			for (const code of library) {
				expect(code).not.toMatch(/localStorage|sessionStorage|document\.cookie|indexedDB/);
			}
		} finally {
			rmSync('build', { recursive: true, force: true });
		}
	}, 600_000);
});
