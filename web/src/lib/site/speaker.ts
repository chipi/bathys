// The "Sound on" button of the films: one sound context for the page at most, and a button that says what is
// so, however fast it is pressed while the sound's code is still on its way.
import type { Cue } from './film.ts';

interface Made {
	close(): void;
}

export function createSpeaker<Sound extends Made>(
	open: () => AudioContext,
	load: () => Promise<{ createSound(context: AudioContext, cues?: Cue[]): Sound }>,
	changed: (on: boolean) => void
) {
	let context: AudioContext | undefined;
	let made: Sound | undefined;
	let heard: { sound(made: Sound | null): void } | undefined;
	let on = false;

	function turn(next: boolean) {
		on = next;
		changed(on);
	}
	function quiet() {
		turn(false);
		heard?.sound(null);
		// The fade is over by then, unless it was pressed on again.
		setTimeout(() => {
			if (!on && context?.state === 'running') void context.suspend();
		}, 400);
	}
	/** The film is left: its sound is done with, and the context rests for the next one. */
	function drop() {
		if (on || made) quiet();
		made?.close();
		made = undefined;
		heard = undefined;
	}

	return {
		async press(director: { sound(made: Sound | null): void }, cues?: Cue[], drawn?: () => void) {
			if (on) return quiet();
			heard = director;
			turn(true);
			// A browser lets sound start only within the press itself.
			context ??= open();
			void context.resume();
			try {
				const code = await load();
				// Pressed off again, or the film left, while the code was on its way.
				if (!on || heard !== director || !context) return;
				made ??= code.createSound(context, cues);
				director.sound(made);
				drawn?.();
			} catch (error) {
				console.warn(error);
				if (heard === director) turn(false);
			}
		},
		drop,
		/** The page is left. */
		end() {
			drop();
			const last = context;
			context = undefined;
			if (last) setTimeout(() => void last.close(), 250);
		}
	};
}
