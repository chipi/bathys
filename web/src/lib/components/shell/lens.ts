// The Lens's state, held by the layout and read by every switch of it.
export interface LensSwitch {
	readonly on: boolean;
	toggle(): void;
}

export const LENS = 'lens';
