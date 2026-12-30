import { expect, it } from 'vitest';
import { viewAddress } from './address.ts';

it('gives each view of Pulse its own address, for the links of an article or a story', () => {
	expect(['pulse', 'pulse-ice', 'pulse-reefs', 'pulse-slow-changes'].map(viewAddress)).toEqual([
		'/pulse',
		'/pulse/ice',
		'/pulse/reefs',
		'/pulse/slow-changes'
	]);
});
