import { describe, expect, it } from 'vitest';
import { player } from './play';

function driven(steps: number) {
	let next: ((time: number) => void) | undefined;
	const moved: number[] = [];
	const said: boolean[] = [];
	const made = player(
		(seconds) => {
			moved.push(seconds);
			return moved.length < steps;
		},
		(playing) => said.push(playing),
		{
			request: (run) => {
				next = run;
				return 1;
			},
			cancel: () => (next = undefined)
		}
	);
	const frame = (time: number) => next?.(time);
	return { made, moved, said, frame };
}

describe('the play of a figure', () => {
	it('is off at rest and stops at the end', () => {
		const { made, moved, said, frame } = driven(3);
		expect(made.playing).toBe(false);

		made.start();
		for (const time of [0, 50, 100, 150, 200]) frame(time);

		expect(moved).toEqual([0, 0.05, 0.05]);
		expect(said).toEqual([true, false]);
		expect(made.playing).toBe(false);
	});

	it('moves no further after a long frame than after a short one, and stops when told', () => {
		const { made, moved, said, frame } = driven(10);
		made.start();
		made.start();
		frame(0);
		frame(60_000);
		made.stop();
		made.stop();
		frame(60_100);

		expect(moved).toEqual([0, 0.1]);
		expect(said).toEqual([true, false]);
	});
});
