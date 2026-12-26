// The Atlas panel over the Globe (D17): the entry's own panel, over a globe that stays as it is.
// Its address is the open point's with `panel=on`, so that a link opens it.
import { entryAddress } from '#lib/address.ts';

export interface PanelState {
	id: string;
	// What the entry's own page loads.
	data: Record<string, unknown>;
	// Whether opening added a step to the history, which closing then takes back.
	pushed: boolean;
}

export function panelFrom(search: string): string | null {
	const query = new URLSearchParams(search);
	return query.get('panel') === 'on' ? query.get('hero') : null;
}

export function panelAddress(from: URL, id: string | null): URL {
	const url = new URL(from);
	if (id) {
		url.searchParams.set('hero', id);
		url.searchParams.set('panel', 'on');
	} else url.searchParams.delete('panel');
	return url;
}

interface Router {
	preload: (href: string) => Promise<{ type: string; data?: Record<string, unknown> }>;
	go: (url: URL, state: PanelState | undefined, replace: boolean) => unknown;
	back: () => void;
	// A full page load, for an entry that cannot be had otherwise.
	leave: (href: string) => void;
	here: () => URL;
}

export function createPanel({ preload, go, back, leave, here }: Router) {
	let asked = 0;

	return {
		// `linked`: the address already names the panel, and Back leaves the Globe.
		async open(id: string, { linked = false } = {}) {
			const mine = ++asked;
			const href = entryAddress('place', id);
			const found = await preload(href).catch(() => ({ type: 'error', data: undefined }));
			if (mine !== asked) return;
			if (found.type === 'loaded' && found.data) {
				const state = { id, data: found.data, pushed: !linked };
				go(panelAddress(here(), id), state, linked);
			} else if (linked) go(panelAddress(here(), null), undefined, true);
			else leave(href);
		},
		close({ pushed }: PanelState) {
			asked++;
			if (pushed) back();
			// After the event that asked: an Escape still on its way would else close the card too.
			else setTimeout(() => go(panelAddress(here(), null), undefined, true));
		}
	};
}

// Into the panel as it opens; back to the card's button as it closes, or to the globe without one.
export function focusPanel(
	root: { querySelector: (selector: string) => unknown },
	open: boolean
): void {
	const found = open
		? root.querySelector('.cat-panel .cp-close')
		: (root.querySelector('.globe-card a.btn') ?? root.querySelector('.g-wrap'));
	(found as HTMLElement | null)?.focus();
}
