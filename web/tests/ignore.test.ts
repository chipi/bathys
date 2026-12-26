import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

describe('the dataset snapshot', () => {
	it('cannot be committed by accident', () => {
		const ignored = spawnSync('git', ['check-ignore', '-q', 'src/lib/data/datasets.json']);

		expect(ignored.status).toBe(0);
	});
});
