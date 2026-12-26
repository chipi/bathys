import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

describe("the engine's files", () => {
	it('are copied under the version of the engine that loads them', () => {
		const { version } = JSON.parse(readFileSync('node_modules/cesium/package.json', 'utf8'));
		const to = mkdtempSync(join(tmpdir(), 'engine-'));
		try {
			execFileSync(process.execPath, ['scripts/cesium-assets.mjs', to]);

			for (const file of ['Workers', 'ThirdParty', 'Assets/approximateTerrainHeights.json']) {
				expect(existsSync(join(to, version, file)), file).toBe(true);
			}
			expect(existsSync(join(to, 'Assets'))).toBe(false);
		} finally {
			rmSync(to, { recursive: true, force: true });
		}
	}, 30_000);
});
