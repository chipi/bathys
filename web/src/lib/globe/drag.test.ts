import { afterEach, describe, expect, it, vi } from 'vitest';
import { passDrag } from './drag.ts';

class Pointer extends Event {
	constructor(type: string, init: Record<string, unknown>) {
		super(type, init);
		// `bubbles` is Event's own, read-only.
		const rest = { ...init };
		delete rest.bubbles;
		Object.assign(this, rest);
	}
}

function setup() {
	const window_ = new EventTarget();
	const sent: Record<string, unknown>[] = [];
	const captured: number[] = [];
	const canvas = {
		dispatchEvent: (e: Event) => (sent.push(e as unknown as Record<string, unknown>), true),
		setPointerCapture: (id: number) => captured.push(id)
	} as unknown as Element;
	vi.stubGlobal('PointerEvent', Pointer);
	vi.stubGlobal('window', window_);
	const fire = (type: string, x: number, y: number, pointerId = 1) =>
		window_.dispatchEvent(new Pointer(type, { pointerId, clientX: x, clientY: y }));
	const press = (button = 0) =>
		passDrag(
			{ pointerId: 1, clientX: 100, clientY: 100, button, isPrimary: true } as PointerEvent,
			canvas
		);
	return { sent, captured, fire, press };
}

afterEach(() => vi.unstubAllGlobals());

describe('a press on a point', () => {
	it('stays a press while the pointer hardly moves', () => {
		const { sent, captured, fire, press } = setup();

		press();
		fire('pointermove', 104, 103);
		fire('pointerup', 104, 103);
		fire('pointermove', 200, 200);

		expect(sent).toEqual([]);
		expect(captured).toEqual([]);
	});

	it('becomes a drag of the globe, from where it began', () => {
		const { sent, captured, fire, press } = setup();

		press();
		fire('pointermove', 130, 100);
		fire('pointermove', 160, 100);

		expect(sent).toHaveLength(1);
		expect(sent[0]).toMatchObject({
			type: 'pointerdown',
			clientX: 100,
			clientY: 100,
			pointerId: 1,
			button: 0,
			buttons: 1,
			bubbles: true
		});
		expect(captured).toEqual([1]);
	});

	it('leaves another finger and another button alone', () => {
		const { sent, fire, press } = setup();

		press(2);
		fire('pointermove', 200, 100);
		press();
		fire('pointermove', 200, 100, 9);

		expect(sent).toEqual([]);
	});
});
