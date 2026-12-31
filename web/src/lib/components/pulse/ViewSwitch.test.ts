import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import ViewSwitch from './ViewSwitch.svelte';

it('links every built view and says which one is shown', () => {
	const html = render(ViewSwitch, { props: { current: 'ice' } }).body;
	const links = [...html.matchAll(/<a [^>]*>/g)].map(([tag]) => tag);
	expect(links.map((tag) => /href="([^"]*)"/.exec(tag)![1])).toEqual([
		'/pulse',
		'/pulse/ice',
		'/pulse/reefs',
		'/pulse/slow-changes'
	]);
	expect(links.map((tag) => tag.includes('aria-current="page"'))).toEqual([
		false,
		true,
		false,
		false
	]);
	// The focus stays on the switch across a change of view.
	expect(links.every((tag) => tag.includes('data-sveltekit-reset="false"'))).toBe(true);
});
