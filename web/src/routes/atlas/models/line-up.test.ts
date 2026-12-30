import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import { DIVER } from '#lib/model/diver.ts';
import { publishedModels } from '#lib/server/models.ts';
import { boxOf, type LineCraft } from '#lib/server/line-up.ts';
import { model as words } from '#lib/strings/model.ts';
import { load } from './+page.server';
import Page from './+page.svelte';

vi.mock('$app/env', () => ({ building: true }));

const data = () => load({} as Parameters<typeof load>[0]) as { craft: LineCraft[] };

const html = () =>
	render(Page, { props: { data: data() as never } }).body.replace(/<!--.*?-->/gs, '');

describe('the craft side by side', () => {
	it('holds every published model once, the largest first', () => {
		const { craft } = data();

		// A building of a site has a model and is no craft.
		expect(craft.map((one) => one.id).sort()).toEqual(
			publishedModels()
				.filter((one) => one.of !== 'building')
				.map((one) => one.id)
				.sort()
		);
		const longest = craft.map((one) => Math.max(one.width, one.height));
		expect(longest).toEqual([...longest].sort((a, b) => b - a));
	});

	it('gives every drawing its size in metres, so that one metre fits them all', () => {
		const page = html();

		for (const one of data().craft) {
			expect(page).toContain(`--w:${one.width}; --h:${one.height}`);
			expect(page).toContain(`viewBox="${one.viewBox}"`);
			expect(page).toContain(`href="${one.href}"`);
			expect(page).toContain(words.lineUp.outline(one.name));
		}
		expect(page).toContain(`--w:${DIVER.width}; --h:${DIVER.height}`);
		expect(page).toContain(words.lineUp.scale);
	});

	it('reads the box of an outline from its points', () => {
		expect(boxOf('M-1 -2L3 -2L3 0Z')).toEqual({ left: -1, top: -2, width: 4, height: 2 });
	});

	it('says metres first and feet in brackets', () => {
		expect(words.lineUp.metres(10911)).toBe('10,911\u00a0m\u00a0(35,797\u00a0ft)');
		expect(words.lineUp.metres(1.98)).toBe('1.98\u00a0m\u00a0(6.5\u00a0ft)');
	});
});
