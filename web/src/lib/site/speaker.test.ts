import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createSound } from '../model/scene/village/film/sound.ts';
import { createSpeaker } from './speaker.ts';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

// A sound context that only keeps its state, and takes any graph that is built in it.
function context() {
	const node = (): unknown =>
		new Proxy(() => node(), {
			get: (_, name) => {
				if (name === 'then') return undefined;
				if (name === 'getChannelData') return () => new Float32Array(8);
				if (name === 'value') return 0;
				return node();
			},
			set: () => true
		});
	const made = {
		state: 'suspended' as 'suspended' | 'running' | 'closed',
		sampleRate: 8,
		currentTime: 0,
		destination: node(),
		resume: vi.fn(async () => void (made.state = 'running')),
		suspend: vi.fn(async () => void (made.state = 'suspended')),
		close: vi.fn(async () => void (made.state = 'closed')),
		createBuffer: node,
		createGain: node,
		createBiquadFilter: node,
		createDynamicsCompressor: node,
		createBufferSource: node,
		createOscillator: node
	};
	return made;
}

function set() {
	const contexts: ReturnType<typeof context>[] = [];
	const sounds: { close: () => void }[] = [];
	let arrive!: () => void;
	const code = new Promise<void>((done) => (arrive = done));
	const shown: boolean[] = [];
	const director = { sound: vi.fn() };
	const speaker = createSpeaker(
		() => {
			contexts.push(context());
			return contexts.at(-1) as unknown as AudioContext;
		},
		async () => {
			await code;
			return {
				createSound: () => {
					sounds.push({ close: vi.fn<() => void>() });
					return sounds.at(-1)!;
				}
			};
		},
		(on) => shown.push(on)
	);
	return { contexts, sounds, arrive, shown, director, speaker };
}

it('pressed three times before its code is there, makes one sound and says it is on', async () => {
	const { contexts, sounds, arrive, shown, director, speaker } = set();
	const presses = [1, 2, 3].map(() => speaker.press(director));
	arrive();
	await Promise.all(presses);
	await vi.runAllTimersAsync();
	expect(contexts).toHaveLength(1);
	expect(sounds).toHaveLength(1);
	expect(shown.at(-1)).toBe(true);
	expect(director.sound).toHaveBeenLastCalledWith(sounds[0]);
	expect(contexts[0].state).toBe('running');
});

it('pressed twice before its code is there, is off, and the context rests', async () => {
	const { contexts, sounds, arrive, shown, director, speaker } = set();
	const presses = [speaker.press(director), speaker.press(director)];
	arrive();
	await Promise.all(presses);
	await vi.runAllTimersAsync();
	expect(sounds).toHaveLength(0);
	expect(shown.at(-1)).toBe(false);
	expect(director.sound).toHaveBeenLastCalledWith(null);
	expect(contexts[0].state).toBe('suspended');
});

it('keeps the one context from film to film, and closes it when the page is left', async () => {
	const { contexts, sounds, arrive, director, speaker } = set();
	arrive();
	await speaker.press(director);
	speaker.drop();
	await speaker.press({ sound: vi.fn() });
	expect(contexts).toHaveLength(1);
	expect(sounds).toHaveLength(2);
	expect(sounds[0].close).toHaveBeenCalled();
	speaker.end();
	await vi.runAllTimersAsync();
	expect(contexts[0].state).toBe('closed');
});

it('rests the context while the film stands still, and wakes it when it goes on', async () => {
	const made = context();
	await made.resume();
	const sound = createSound(made as unknown as AudioContext);
	sound.set(['water'], 1, 0, true);
	sound.set([], 1, 0, false);
	await vi.advanceTimersByTimeAsync(500);
	expect(made.state).toBe('suspended');
	sound.set(['water'], 1.1, 0, true);
	expect(made.state).toBe('running');
});
