import { afterEach, describe, expect, it, vi } from 'vitest';

async function flag(value: string | undefined): Promise<boolean> {
	vi.stubEnv('BATHYS_RELEASE', value);
	vi.resetModules();
	return (await import('./release')).release;
}

afterEach(() => vi.unstubAllEnvs());

describe('the release flag', () => {
	it('is set by BATHYS_RELEASE=1 and by nothing else', async () => {
		expect(await flag('1')).toBe(true);
		for (const other of [undefined, '', '0', 'true']) expect(await flag(other)).toBe(false);
	});
});
