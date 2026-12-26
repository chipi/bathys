import { describe, expect, it, vi } from 'vitest';
import { startGlobe } from './start.ts';

describe('starting the globe', () => {
	it('gives what was made', async () => {
		await expect(
			startGlobe(
				() => true,
				async () => 'globe'
			)
		).resolves.toEqual({ made: 'globe' });
	});

	it('does not try without 3D graphics', async () => {
		const make = vi.fn();

		await expect(startGlobe(() => false, make)).resolves.toEqual({ problem: 'noWebgl' });
		expect(make).not.toHaveBeenCalled();
	});

	it('says that the engine failed, however it fails', async () => {
		vi.spyOn(console, 'warn').mockImplementation(() => {});

		for (const make of [
			() => Promise.reject(new Error('chunk not loaded')),
			() => {
				throw new Error('no context');
			}
		]) {
			await expect(startGlobe(() => true, make)).resolves.toEqual({ problem: 'failed' });
		}
		await expect(
			startGlobe(
				() => {
					throw new Error();
				},
				async () => 1
			)
		).resolves.toEqual({ problem: 'noWebgl' });
		vi.restoreAllMocks();
	});
});
