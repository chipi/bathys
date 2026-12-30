// What the Heat map says belongs to what it draws: the stored still is a picture of an older day.
import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import { pulseBundle } from '../../../../../tests/fixtures/pulse-bundle.mjs';
import type { PulseData } from './front.ts';
import MapHero from './MapHero.svelte';

const still = { src: '/still.jpg', alt: 'The sentence of the still.' };
const draw = (data: PulseData | null) =>
	render(MapHero, {
		props: { data, grid: null, relief: '/relief.jpg', still, failed: data !== null }
	}).body;

it('shows the still with its own sentence until the day is known', () => {
	const html = draw(null);
	expect(html).toContain('src="/still.jpg"');
	expect(html).toContain(still.alt);
});

it('shows the ground, not the still, under the words of a day whose map is not there', () => {
	const html = draw(pulseBundle(true) as unknown as PulseData);
	expect(html).not.toContain('/still.jpg');
	expect(html).not.toContain(still.alt);
	expect(html).toContain('src="/relief.jpg"');
	// Neither a name of a heatwave nor a text of a map that is not drawn.
	expect(html).not.toContain('class="callout');
	expect(html).not.toContain('<canvas');
});
