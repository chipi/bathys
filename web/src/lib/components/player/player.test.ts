import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import Player from './Player.svelte';

const names = {
	time: 'Time of the dive',
	valueText: '08:33, 91 metres',
	previous: 'Previous stop',
	next: 'Next stop',
	play: 'Play the day',
	pause: 'Pause',
	replay: 'Play again'
};

const drawn = (props: Record<string, unknown> = {}) =>
	render(Player, {
		props: {
			skin: 'sea',
			time: 10,
			length: 100,
			stops: [0, 10, 100],
			playing: false,
			live: true,
			names,
			onstep: () => {},
			onseek: () => {},
			ontoggle: () => {},
			...props
		}
	}).body;

describe('the player', () => {
	it('names every control in words and shows none in a box', () => {
		const html = drawn();

		for (const name of [names.previous, names.play, names.next]) {
			expect(html).toContain(`aria-label="${name}"`);
		}
		expect(html).toContain('type="range"');
		expect(html).toContain(`aria-valuetext="${names.valueText}"`);
		expect(html.match(/<i class="dl-stop[ "]/g)).toHaveLength(3);
	});

	it('offers no play where none is given, only the steps', () => {
		const html = drawn({ playing: null });

		expect(html).not.toContain(`aria-label="${names.play}"`);
		expect(html).toContain(`aria-label="${names.previous}"`);
		expect(html).toContain(`aria-label="${names.next}"`);
	});

	it('says what play does: pause while it runs, and again at the end', () => {
		expect(drawn({ playing: true })).toContain(`aria-label="${names.pause}"`);
		expect(drawn({ time: 100 })).toContain(`aria-label="${names.replay}"`);
		expect(drawn({ time: 100, names: { ...names, replay: undefined } })).toContain(
			`aria-label="${names.play}"`
		);
	});

	it('is the buttons alone where a figure has a scale of its own, in either skin', () => {
		for (const skin of ['sea', 'plate']) {
			const html = drawn({ skin, line: false, clock: '08:33', title: 'Cold water' });

			for (const name of [names.previous, names.play, names.next]) {
				expect(html).toContain(`aria-label="${name}"`);
			}
			expect(html).toContain('dl-bare');
			expect(html).not.toContain('type="range"');
			expect(html).not.toContain('dl-stop');
			expect(html).not.toContain('08:33');
			expect(html).not.toContain('Cold water');
		}
	});

	it('takes either skin, and says the time, its note and the stop where given', () => {
		const html = drawn({ skin: 'plate', clock: '08:33', note: 'about 91 m', title: 'Cold water' });

		expect(html).toMatch(/class="dl-player dl-plate/);
		for (const word of ['08:33', 'about 91 m', 'Cold water']) expect(html).toContain(word);
	});
});
