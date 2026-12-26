import { describe, expect, it } from 'vitest';
import { fitNames, heroFrom, nearestView, onDisc, placeCard, pressed } from './labels.ts';

const size = 600;
const dot = (id: string, x: number, y: number, width = 80) => ({ id, x, y, width });
const names = (...args: Parameters<typeof fitNames>) =>
	[...fitNames(...args)].map(([id, side]) => `${id} ${side}`);

describe('the names beside the dots', () => {
	it('stand to the right of the dot, and to the left past 62% of the width', () => {
		expect(names([dot('a', 100, 300), dot('b', 450, 300)], { size }).sort()).toEqual([
			'a right',
			'b left'
		]);
	});

	it('hide where they would cover another name, the one nearer the middle winning', () => {
		expect(names([dot('far', 150, 100), dot('near', 190, 108)], { size })).toEqual(['near right']);
	});

	it('hide where they would cover another dot', () => {
		expect(names([dot('a', 200, 300), dot('b', 250, 300, 10)], { size })).toEqual(['b right']);
	});

	it('give the chosen point its name whatever it covers, and its neighbours give way', () => {
		const dots = [dot('middle', 300, 300), dot('chosen', 330, 304)];

		expect(names(dots, { size, chosen: 'chosen' })).toEqual(['chosen right']);
	});

	it('name only the chosen point when asked to', () => {
		const dots = [dot('a', 100, 100), dot('b', 300, 300)];

		expect(names(dots, { size, chosen: 'b', onlyChosen: true })).toEqual(['b right']);
		expect(names(dots, { size, onlyChosen: true })).toEqual([]);
	});

	it('stay inside the box of the globe', () => {
		expect(names([dot('wide', 300, 300, 400)], { size })).toEqual([]);
	});

	it('stay readable over a cluster: no two shown names overlap', () => {
		const dots = Array.from({ length: 30 }, (_, i) =>
			dot(`reef${i}`, 280 + (i % 6) * 11, 260 + Math.floor(i / 6) * 9, 90)
		);
		const shown = [...fitNames(dots, { size })].map(([id, side]) => {
			const { x, y, width } = dots.find((d) => d.id === id)!;
			return { left: side === 'right' ? x + 9 : x - 9 - width, width, y };
		});

		expect(shown.length).toBeGreaterThan(0);
		for (const [i, a] of shown.entries()) {
			for (const b of shown.slice(i + 1)) {
				const apart =
					a.left + a.width <= b.left || b.left + b.width <= a.left || Math.abs(a.y - b.y) >= 16;
				expect(apart).toBe(true);
			}
		}
	});
});

describe('a point on the globe', () => {
	it('shows only on the disc', () => {
		expect(onDisc({ x: 300, y: 300 }, size)).toBe(true);
		expect(onDisc({ x: 300, y: 40 }, size)).toBe(true);
		expect(onDisc({ x: 40, y: 40 }, size)).toBe(false);
	});

	it('is the nearest one to a press, and two in one place take turns', () => {
		const dots = [dot('a', 100, 100), dot('b', 108, 100), dot('c', 108, 100)];

		expect(pressed(dots, { x: 101, y: 100 }, null)).toBe('a');
		expect(pressed(dots, { x: 109, y: 100 }, null)).toBe('b');
		expect(pressed(dots, { x: 109, y: 100 }, 'b')).toBe('c');
		expect(pressed(dots, { x: 400, y: 400 }, null)).toBeNull();
	});

	it('is faced by the view nearest to it', () => {
		expect(nearestView(123, 5)).toBe('indopacific');
		expect(nearestView(33.9, 27.8)).toBe('africa');
		expect(nearestView(-30, 37)).toBe('atlantic');
	});

	it('is opened by the address, when there is such a place', () => {
		const points = [{ id: 'thistlegorm' }];

		expect(heroFrom('?hero=thistlegorm&lens=on', points)).toBe('thistlegorm');
		expect(heroFrom('?hero=atlantis', points)).toBeNull();
		expect(heroFrom('', points)).toBeNull();
	});
});

describe('the place of the card', () => {
	const area = { left: 0, top: 130, width: 1280, height: 670 };
	const card = { width: 360, height: 370 };
	const covers = (at: { left: number; top: number }, p: { x: number; y: number }) =>
		p.x > at.left && p.x < at.left + card.width && p.y > at.top && p.y < at.top + card.height;

	it('is the bottom of the start side, clear of the credits', () => {
		expect(placeCard({ x: 640, y: 400 }, card, area)).toEqual({ left: 16, top: 414 });
	});

	it('never covers its point and never leaves the stage, wherever the point is', () => {
		for (const [box, size] of [
			[area, card],
			[
				{ left: 0, top: 65, width: 390, height: 715 },
				{ width: 374, height: 340 }
			]
		] as const) {
			for (let x = 0; x <= box.width; x += 13) {
				for (let y = box.top; y <= box.top + box.height; y += 13) {
					const at = placeCard({ x, y }, size, box);
					const inside =
						at.left >= box.left &&
						at.top >= box.top &&
						at.left + size.width <= box.left + box.width &&
						at.top + size.height <= box.top + box.height;
					const over =
						x > at.left && x < at.left + size.width && y > at.top && y < at.top + size.height;
					expect([x, y, inside, over]).toEqual([x, y, true, false]);
				}
			}
		}
	});

	it('takes the first area that can miss the point, so that a sheet leaves the toolbar be', () => {
		const below = { left: 0, top: 269, width: 390, height: 518 };
		const whole = { left: 0, top: 65, width: 390, height: 722 };
		const sheet = { width: 374, height: 220 };

		expect(placeCard({ x: 195, y: 370 }, sheet, [below, whole]).top).toBe(559);
		expect(placeCard({ x: 195, y: 600 }, sheet, [below, whole]).top).toBe(277);
		expect(placeCard({ x: 195, y: 533 }, { width: 374, height: 300 }, [below, whole]).top).toBe(73);
	});

	it('stays where it is while its point stays clear of it', () => {
		const top = { left: 16, top: 146 };

		expect(placeCard({ x: 640, y: 400 }, card, area, top)).toEqual(top);
		expect(covers(placeCard({ x: 100, y: 200 }, card, area, top), { x: 100, y: 200 })).toBe(false);
	});
});
