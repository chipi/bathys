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
	const env: NodeJS.ProcessEnv = { ...process.env, BATHYS_CONTENT_DIR: contentDir, ...more };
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
			for (const field of ['credit', 'basis', 'decided', 'retrieved']) {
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
});
