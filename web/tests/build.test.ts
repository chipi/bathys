import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

function build(contentDir: string) {
	const env: NodeJS.ProcessEnv = { ...process.env, BATHYS_CONTENT_DIR: contentDir };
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
			cpSync('../content', root, { recursive: true });
			const file = join(root, 'asset', 'alvin.json');
			const entry = JSON.parse(readFileSync(file, 'utf8'));
			writeFileSync(file, JSON.stringify({ ...entry, surprise: true }));

			const result = build(root);

			expect(result.status).not.toBe(0);
			expect(result.stderr).toContain('asset/alvin.json: schema:');
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	}, 180_000);
});
