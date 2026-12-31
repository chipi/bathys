// The film's sounds, every one made here from noise and plain tones by the browser's own synthesis: no
// recording, nobody's file and nothing from 1963. Each follows the film's second, so a pause silences it.
import type { Cue, Sound } from '#lib/site/film.ts';
import type { FilmSound } from './director.ts';
import { BREATH } from './timeline.ts';

const hash = (n: number) => {
	const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return s - Math.floor(s);
};

// Two seconds of hiss, the same every time, that every rushing sound is filtered out of.
function noise(context: BaseAudioContext) {
	const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
	const data = buffer.getChannelData(0);
	let state = 1963;
	for (let i = 0; i < data.length; i++) {
		state = (state * 48271) % 2147483647;
		data[i] = state / 1073741823.5 - 1;
	}
	return buffer;
}

// `into` is where it is heard: the speakers, or a recorder's ear.
export function createSound(
	context: AudioContext,
	cues: Cue[] = [],
	into: AudioNode = context.destination
): FilmSound & { close(): void } {
	const hiss = noise(context);
	// Everything that runs on by itself, to be stopped when this sound is done with.
	const running: AudioScheduledSourceNode[] = [];
	// A silent film asks nothing of the machine: the context rests once the fade is over.
	let resting: ReturnType<typeof setTimeout> | undefined;
	let closed = false;
	function rest(playing: boolean) {
		if (!playing) {
			resting ??= setTimeout(() => {
				if (context.state === 'running') void context.suspend();
			}, 400);
			return;
		}
		clearTimeout(resting);
		resting = undefined;
		if (context.state === 'suspended') void context.resume();
	}
	const master = context.createGain();
	master.gain.value = 0;
	// Under water the high notes are lost; in air they come back.
	const muffle = context.createBiquadFilter();
	muffle.type = 'lowpass';
	muffle.frequency.value = 900;
	// Nothing may jump out, where two knocks and a splash fall together.
	const limit = context.createDynamicsCompressor();
	limit.threshold.value = -20;
	limit.knee.value = 6;
	limit.ratio.value = 12;
	limit.attack.value = 0.002;
	// The compressor raises what it has pressed; this gives it back.
	const trim = context.createGain();
	trim.gain.value = 0.5;
	muffle.connect(master).connect(limit).connect(trim).connect(into);

	const loop = (type: BiquadFilterType, frequency: number, q = 0.7) => {
		const source = context.createBufferSource();
		source.buffer = hiss;
		source.loop = true;
		const filter = context.createBiquadFilter();
		filter.type = type;
		filter.frequency.value = frequency;
		filter.Q.value = q;
		const gain = context.createGain();
		gain.gain.value = 0;
		source.connect(filter).connect(gain).connect(muffle);
		source.start();
		running.push(source);
		return { filter, gain };
	};
	const tone = (type: OscillatorType, frequency: number) => {
		const source = context.createOscillator();
		source.type = type;
		source.frequency.value = frequency;
		const gain = context.createGain();
		gain.gain.value = 0;
		source.connect(gain).connect(muffle);
		source.start();
		running.push(source);
		return { source, gain };
	};
	const beds = {
		sea: loop('lowpass', 320),
		lap: loop('bandpass', 620, 2),
		exhale: loop('bandpass', 420, 1.2),
		inhale: loop('bandpass', 1700, 3),
		room: loop('lowpass', 260),
		air: loop('lowpass', 180),
		motor: loop('bandpass', 240, 4),
		rush: loop('bandpass', 700, 0.8)
	};
	const hum = [tone('sine', 62), tone('sine', 124)];
	const pump = tone('triangle', 88);

	// A short note that dies away: a bubble, a drop, a knock of metal.
	function blip(at: number, from: number, to: number, loud: number, seconds: number) {
		const source = context.createOscillator();
		source.frequency.setValueAtTime(from, at);
		source.frequency.exponentialRampToValueAtTime(to, at + seconds);
		const gain = context.createGain();
		gain.gain.setValueAtTime(0.0001, at);
		gain.gain.exponentialRampToValueAtTime(loud, at + 0.008);
		gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
		source.connect(gain).connect(muffle);
		source.start(at);
		source.stop(at + seconds + 0.02);
	}
	const play: Record<Cue[1], (at: number) => void> = {
		clank: (at) => {
			blip(at, 620, 590, 0.13, 0.3);
			blip(at, 1470, 1440, 0.05, 0.18);
		},
		clunk: (at) => {
			blip(at, 190, 110, 0.22, 0.35);
			blip(at + 0.02, 430, 400, 0.07, 0.2);
		},
		ping: (at) => blip(at, 2100, 2090, 0.05, 0.12),
		splash: (at) => {
			for (let i = 0; i < 14; i++) {
				blip(at + hash(i) * 0.5, 500 + hash(i + 3) * 900, 1800, 0.04, 0.07);
			}
		}
	};

	let before = 0;
	const ease = (node: AudioParam, value: number) =>
		node.setTargetAtTime(value, context.currentTime, 0.12);

	return {
		set(on: Sound[], t: number, air: number, playing: boolean, surfaced = false) {
			if (closed) return;
			rest(playing);
			const has = (name: Sound) => playing && on.includes(name);
			ease(master.gain, playing ? 1.8 : 0);
			ease(muffle.frequency, air ? 6000 : 950);
			// The sea itself, swelling slowly.
			ease(beds.sea.gain.gain, has('water') && !air ? 0.24 + 0.07 * Math.sin(t * 0.7) : 0);
			// Water slapping at an open hatch, or under a dome.
			const slap = Math.max(0, Math.sin(t * 2.3) + Math.sin(t * 3.7));
			ease(beds.lap.gain.gain, has('water') && (air || on.includes('room')) ? 0.05 * slap : 0);
			const phase = (((t - 1.7) % BREATH.every) + BREATH.every) % BREATH.every;
			const out = has('breath') && !air && phase < BREATH.out;
			ease(beds.exhale.gain.gain, out ? 0.3 * (0.6 + 0.4 * Math.sin(t * 31)) : 0);
			ease(beds.inhale.gain.gain, has('breath') && phase > 2.3 && phase < 3.5 ? 0.13 : 0);
			ease(beds.room.gain.gain, has('room') ? 0.24 : 0);
			ease(beds.air.gain.gain, has('dome') ? 0.12 : 0);
			hum.forEach((one, i) => ease(one.gain.gain, has('dome') ? 0.035 / (i + 1) : 0));
			ease(beds.motor.gain.gain, has('winch') ? 0.13 * (0.7 + 0.3 * Math.sin(t * 24)) : 0);
			ease(beds.rush.gain.gain, has('rush') ? 0.12 : 0);
			ease(pump.gain.gain, has('pump') ? 0.062 : 0);
			// The pump's note rises where one jet takes more than the other, in a turn.
			ease(pump.source.frequency, on.includes('turn') ? 104 : 88);
			if (playing && t > before && t - before < 0.3) {
				const now = context.currentTime;
				if (out) {
					for (let n = Math.ceil(before * 9); n <= t * 9; n++) {
						const pitch = 260 + hash(n) * 520;
						const long = 0.05 + hash(n + 9) * 0.05;
						blip(now + hash(n + 5) * 0.1, pitch, pitch * 1.7, 0.07, long);
					}
				}
				for (const [at, name] of cues) if (at > before && at <= t) play[name](now);
				if (surfaced) play.splash(now);
			}
			before = t;
		},
		close() {
			// Down to nothing first: a sound cut off where it stands is heard as a click.
			const now = context.currentTime;
			trim.gain.setValueAtTime(trim.gain.value, now);
			trim.gain.linearRampToValueAtTime(0, now + 0.12);
			closed = true;
			clearTimeout(resting);
			setTimeout(() => {
				for (const source of running) source.stop();
				trim.disconnect();
			}, 200);
		}
	};
}
