import { describe, expect, it, vi } from 'vitest';
import { createPanel, focusPanel, panelAddress, panelFrom, type PanelState } from './panel.ts';

const here = () => new URL('https://x.test/globe?date=2020-01-05&hero=reef');

function setup(answer: (href: string) => unknown = () => ({ type: 'loaded', data: { n: 1 } })) {
	const gone: { url: string; state: PanelState | undefined; replace: boolean }[] = [];
	const asked: string[] = [];
	const seen = { back: 0, left: [] as string[] };
	const panel = createPanel({
		preload: async (href) => (asked.push(href), answer(href) as { type: string }),
		go: (url, state, replace) => gone.push({ url: url.search, state, replace }),
		back: () => seen.back++,
		leave: (href) => seen.left.push(href),
		here
	});
	return { panel, gone, asked, seen };
}

describe('the address of the panel', () => {
	it('carries the point and the panel, keeps the rest, and reads them back', () => {
		const search = panelAddress(here(), 'wreck').search;

		expect(search).toBe('?date=2020-01-05&hero=wreck&panel=on');
		expect(panelFrom(search)).toBe('wreck');
		expect(panelAddress(new URL(`https://x.test/globe${search}`), null).search).toBe(
			'?date=2020-01-05&hero=wreck'
		);
	});

	it('names no panel without the point or the switch', () => {
		for (const search of ['', '?hero=reef', '?panel=on', '?hero=reef&panel=off']) {
			expect(panelFrom(search), search).toBeNull();
		}
	});
});

describe('opening the panel', () => {
	it('loads the entry as its own page does, and adds a step Back can undo', async () => {
		const { panel, gone, asked } = setup();

		await panel.open('wreck');

		expect(asked).toEqual(['/atlas/place/wreck']);
		expect(gone).toEqual([
			{
				url: '?date=2020-01-05&hero=wreck&panel=on',
				state: { id: 'wreck', data: { n: 1 }, pushed: true },
				replace: false
			}
		]);
	});

	it('from a link adds no step', async () => {
		const { panel, gone } = setup();

		await panel.open('wreck', { linked: true });

		expect(gone[0]).toMatchObject({ replace: true, state: { pushed: false } });
	});

	it('goes to the full page where the entry cannot be loaded', async () => {
		for (const answer of [() => ({ type: 'error' }), () => Promise.reject(new Error())]) {
			const { panel, gone, seen } = setup(answer);

			await panel.open('wreck');

			expect(gone).toEqual([]);
			expect(seen.left).toEqual(['/atlas/place/wreck']);
		}
	});

	it('drops a link to a place that cannot be loaded, and stays on the Globe', async () => {
		const { panel, gone, seen } = setup(() => ({ type: 'error' }));

		await panel.open('gone', { linked: true });

		expect(seen.left).toEqual([]);
		expect(gone).toEqual([{ url: '?date=2020-01-05&hero=reef', state: undefined, replace: true }]);
	});

	it('takes the last of two presses', async () => {
		let release!: (value: unknown) => void;
		const first = new Promise((resolve) => (release = resolve));
		const { panel, gone } = setup((href) =>
			href.endsWith('one') ? first : { type: 'loaded', data: {} }
		);

		const one = panel.open('one');
		await panel.open('two');
		release({ type: 'loaded', data: {} });
		await one;

		expect(gone.map((g) => g.state!.id)).toEqual(['two']);
	});
});

describe('closing the panel', () => {
	it('goes back where opening added a step', () => {
		const { panel, gone, seen } = setup();

		panel.close({ id: 'wreck', data: {}, pushed: true });

		expect(seen.back).toBe(1);
		expect(gone).toEqual([]);
	});

	it('takes the panel out of the address where it was opened by a link', () => {
		const { panel, gone, seen } = setup();

		vi.useFakeTimers();

		panel.close({ id: 'wreck', data: {}, pushed: false });

		// Not within the key press that asked: the card's own Escape would take it for its own.
		expect(gone).toEqual([]);
		vi.runAllTimers();
		vi.useRealTimers();
		expect(seen.back).toBe(0);
		expect(gone).toEqual([{ url: '?date=2020-01-05&hero=reef', state: undefined, replace: true }]);
	});
});

describe('the focus', () => {
	const root = () => {
		const focused: string[] = [];
		return {
			focused,
			querySelector: (selector: string) => ({ focus: () => focused.push(selector) })
		};
	};

	it('goes into the panel as it opens, and back to the card as it closes', () => {
		const found = root();

		focusPanel(found, true);
		focusPanel(found, false);

		expect(found.focused).toEqual(['.cat-panel .cp-close', '.globe-card a.btn']);
	});

	it('goes to the globe where no card is left', () => {
		const focus = vi.fn();
		focusPanel({ querySelector: (s: string) => (s === '.g-wrap' ? { focus } : null) }, false);

		expect(focus).toHaveBeenCalledOnce();
	});
});
