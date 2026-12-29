// The play of a figure: off at rest, runs until it is stopped or reaches the end. Under reduced motion
// a figure offers no play at all, only steps.

export interface Player {
	start(): void;
	stop(): void;
	readonly playing: boolean;
}

interface Frames {
	request: (run: (time: number) => void) => number;
	cancel: (handle: number) => void;
}

/**
 * `step` moves the figure by the seconds since the last frame and says whether there is further to go.
 * `changed` hears each start and stop.
 */
export function player(
	step: (seconds: number) => boolean,
	changed: (playing: boolean) => void,
	frames: Frames
): Player {
	let handle: number | undefined;
	let last: number | undefined;
	const stop = () => {
		if (handle === undefined) return;
		frames.cancel(handle);
		handle = last = undefined;
		changed(false);
	};
	const tick = (time: number) => {
		// A tab that was away gives one long frame: it moves the figure no further than a short one.
		const seconds = last === undefined ? 0 : Math.min(0.1, (time - last) / 1000);
		last = time;
		if (!step(seconds)) {
			stop();
			return;
		}
		handle = frames.request(tick);
	};
	return {
		start() {
			if (handle !== undefined) return;
			handle = frames.request(tick);
			changed(true);
		},
		stop,
		get playing() {
			return handle !== undefined;
		}
	};
}
