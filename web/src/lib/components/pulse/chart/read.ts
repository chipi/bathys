// The one way a drawing on Pulse is read: by a finger, the pointer or the arrow keys. A finger
// moving up or down still scrolls the page, and lifting it puts the reading away.
import type { Attachment } from 'svelte/attachments';

export interface Reading {
	// The place pointed at, as shares of the element's width and height.
	at: (x: number, y: number) => void;
	// Whether the key read something.
	key: (key: string) => boolean;
	away: () => void;
	// Whether something is being read.
	held: () => boolean;
}

const share = (v: number) => Math.min(1, Math.max(0, v));

export function reading(of: Reading): Attachment<Element> {
	return (node) => {
		const point = (event: Event) => {
			const { clientX, clientY } = event as PointerEvent;
			const box = node.getBoundingClientRect();
			of.at(share((clientX - box.left) / box.width), share((clientY - box.top) / box.height));
		};
		const lift = (event: Event) => {
			if ((event as PointerEvent).pointerType !== 'mouse') of.away();
		};
		const key = (event: Event) => {
			const pressed = (event as KeyboardEvent).key;
			if (pressed === 'Escape') {
				// The first press puts the reading away; only the next one is anyone else's.
				if (of.held()) event.stopPropagation();
				of.away();
			} else if (of.key(pressed)) event.preventDefault();
		};
		const heard: [string, (event: Event) => void][] = [
			['pointerdown', point],
			['pointermove', point],
			['pointerup', lift],
			['pointercancel', lift],
			['pointerleave', () => of.away()],
			['keydown', key],
			['blur', () => of.away()]
		];
		for (const [name, hear] of heard) node.addEventListener(name, hear);
		return () => {
			for (const [name, hear] of heard) node.removeEventListener(name, hear);
		};
	};
}

/** The place a key leads to among `count` of them; from none read it starts at the last. */
export function keyStep(
	at: number | null,
	count: number,
	key: string,
	page: number
): number | null {
	const from = at ?? count - 1;
	const to: Record<string, number> = {
		ArrowLeft: from - 1,
		ArrowDown: from - 1,
		ArrowRight: from + 1,
		ArrowUp: from + 1,
		PageDown: from - page,
		PageUp: from + page,
		Home: 0,
		End: count - 1
	};
	return key in to && count > 0 ? Math.min(count - 1, Math.max(0, to[key])) : null;
}

/** The index of the value nearest `t` in a list that rises. */
export function nearestIndex(list: number[], t: number): number {
	let best = 0;
	for (let i = 1; i < list.length; i++) {
		if (Math.abs(list[i] - t) < Math.abs(list[best] - t)) best = i;
	}
	return best;
}
