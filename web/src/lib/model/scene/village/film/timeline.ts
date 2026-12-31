// The one clock's arithmetic: where the eye and every thing are at a second of the film. All of it is a
// function of the second alone, so that pausing and seeking are exact.
import type { Point } from '#lib/model/types.ts';
import type { FilmData, Key, Pose, Thing, Track } from '#lib/site/film.ts';

export const length = (film: { shots: { seconds: number }[] }) =>
	film.shots.reduce((sum, shot) => sum + shot.seconds, 0);

export function startOf(film: { shots: { seconds: number }[] }, index: number) {
	return length({ shots: film.shots.slice(0, index) });
}

export function shotAt(film: FilmData, t: number) {
	let start = 0;
	let index = 0;
	while (index < film.shots.length - 1 && t >= start + film.shots[index].seconds) {
		start += film.shots[index].seconds;
		index++;
	}
	const shot = film.shots[index];
	return { index, shot, start, u: clamp((t - start) / shot.seconds, 0, 1) };
}

const clamp = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v));
const smooth = (u: number) => u * u * (3 - 2 * u);
const apart = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
const mix = (a: Point, b: Point, k: number): Point => [
	a[0] + (b[0] - a[0]) * k,
	a[1] + (b[1] - a[1]) * k,
	a[2] + (b[2] - a[2]) * k
];

// A smooth curve through the points (Catmull-Rom), at the share `u` of its length.
export function along(points: Point[], u: number): Point {
	if (points.length === 1) return points[0];
	const at = (i: number) => points[clamp(i, 0, points.length - 1)];
	const curve = (i: number, k: number): Point => {
		const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
		return [0, 1, 2].map(
			(n) =>
				0.5 *
				(2 * b[n] +
					(c[n] - a[n]) * k +
					(2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * k * k +
					(3 * b[n] - a[n] - 3 * c[n] + d[n]) * k * k * k)
		) as Point;
	};
	const fine = [points[0]];
	for (let i = 0; i < points.length - 1; i++) {
		for (let k = 1; k <= 16; k++) fine.push(curve(i, k / 16));
	}
	const far = [0];
	for (let i = 1; i < fine.length; i++) far.push(far[i - 1] + apart(fine[i - 1], fine[i]));
	const way = clamp(u, 0, 1) * far[far.length - 1];
	let i = 1;
	while (i < fine.length - 1 && far[i] < way) i++;
	return mix(fine[i - 1], fine[i], (way - far[i - 1]) / (far[i] - far[i - 1] || 1));
}

/** The eye and what it looks at; it starts and ends each shot gently, and never stands quite still. */
export function cameraAt(film: FilmData, t: number, narrow: boolean) {
	const { shot, u } = shotAt(film, t);
	const k = 0.6 * u + 0.4 * smooth(u);
	const pick = (name: 'eye' | 'look'): Point[] => (narrow && shot[`${name}_narrow`]) || shot[name];
	return { eye: along(pick('eye'), k), look: along(pick('look'), k) };
}

export function track(line: Track | undefined, t: number, otherwise: number): number {
	if (!line?.length) return otherwise;
	if (t <= line[0][0]) return line[0][1];
	for (let i = 1; i < line.length; i++) {
		const [at, value] = line[i];
		const [before, was] = line[i - 1];
		if (t <= at) return was + (value - was) * (at === before ? 1 : (t - before) / (at - before));
	}
	return line[line.length - 1][1];
}

export interface State {
	at: Point;
	heading: number;
	pose: Pose;
	// The pose it comes from, and how far the change has gone.
	was: Pose;
	mix: number;
	// Metres gone over the ground and seconds gone by: what the legs keep time with.
	gone: number;
	speed: number;
	pitch: number;
}

const BLEND = 0.8;

const way = (a: Key, b: Key) => Math.atan2(b.at[2] - a.at[2], b.at[0] - a.at[0]);

const turn = (a: number, b: number, k: number) =>
	a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

// The way it faces on the stretch that starts at key `i`.
function facing(keys: Key[], i: number): number {
	const own = keys[i].heading;
	if (own !== undefined) return own;
	for (let j = i; j < keys.length - 1; j++) {
		const [a, b] = [keys[j], keys[j + 1]];
		if (Math.hypot(b.at[0] - a.at[0], b.at[2] - a.at[2]) > 0.02 && b.t > a.t) return way(a, b);
	}
	return i ? facing(keys, i - 1) : 0;
}

export function stateAt(thing: Thing, t: number): State {
	const { keys } = thing;
	let i = 0;
	let gone = 0;
	// Two keys at one second are a cut: it is elsewhere at once.
	while (i < keys.length - 1 && keys[i + 1].t <= t) {
		if (keys[i + 1].t > keys[i].t) gone += apart(keys[i].at, keys[i + 1].at);
		i++;
	}
	const a = keys[i];
	const b = keys[i + 1];
	const k = b && t > a.t ? (t - a.t) / (b.t - a.t) : 0;
	const at = b ? mix(a.at, b.at, k) : a.at;
	const speed = b && b.t > a.t && t >= a.t ? apart(a.at, b.at) / (b.t - a.t) : 0;
	const poseOf = (j: number) => {
		for (let n = j; n >= 0; n--) if (keys[n].pose) return keys[n].pose!;
		return 'stand';
	};
	// When the pose it has now began.
	const pose = poseOf(i);
	let first = i;
	while (first > 0 && poseOf(first - 1) === pose) first--;
	const cut = first > 0 && keys[first - 1].t === keys[first].t;
	const blend = first && !cut ? clamp((t - keys[first].t) / BLEND, 0, 1) : 1;
	let heading = facing(keys, i);
	if (i && keys[i - 1].t < a.t)
		heading = turn(facing(keys, i - 1), heading, clamp((t - a.t) / 0.7, 0, 1));
	return {
		at,
		heading,
		pose,
		was: first ? poseOf(first - 1) : pose,
		mix: smooth(blend),
		gone: gone + (b ? apart(a.at, at) : 0),
		speed,
		pitch: (a.pitch ?? 0) + ((b?.pitch ?? a.pitch ?? 0) - (a.pitch ?? 0)) * k
	};
}

/** The seconds at which the eye comes up through the floor of an air into it. */
export function surfacingsOf(
	film: FilmData,
	air: [number, number, number, number, number][]
): number[] {
	const out: number[] = [];
	let was: { index: number; eye: Point } | null = null;
	for (let s = 0; s <= length(film); s += 0.05) {
		const { index } = shotAt(film, s);
		const { eye } = cameraAt(film, s, false);
		const floor = air.find(([x, z, r]) => Math.hypot(eye[0] - x, eye[2] - z) < r)?.[3];
		if (
			was &&
			was.index === index &&
			floor !== undefined &&
			inAir(air, eye) &&
			was.eye[1] <= floor
		) {
			out.push(s);
		}
		was = { index, eye };
	}
	return out;
}

/**
 * Where the breath goes out: the valve of a twin-hose lung of the time stands on the cylinders, behind the
 * neck, as the photographs of 1963 show its bubbles.
 */
export function mouthOf({ at, heading, pose }: State): Point {
	const lying = pose === 'swim';
	const ahead = lying ? 0.35 : -0.14;
	const up = lying ? 0.2 : pose === 'hover' ? 0.62 : 1.5;
	return [at[0] + Math.cos(heading) * ahead, at[1] + up, at[2] + Math.sin(heading) * ahead];
}

export const BREATH = { every: 4.2, out: 1.5, bubbles: 14 };

/** The times at which the bubbles that could still be seen at `t` left a mouth. */
export function breaths(t: number, seed: number, life = 10) {
	const out: { born: number; n: number }[] = [];
	const offset = (seed * 1.7) % BREATH.every;
	for (
		let c = Math.floor((t - life - offset) / BREATH.every);
		c * BREATH.every + offset <= t;
		c++
	) {
		for (let n = 0; n < BREATH.bubbles; n++) {
			const born = c * BREATH.every + offset + (n / BREATH.bubbles) * BREATH.out;
			if (born <= t && born > t - life) out.push({ born, n: c * BREATH.bubbles + n });
		}
	}
	return out;
}

/** Whether a place is in the air a house or a hangar holds: [x, z, radius, from y, to y]. */
export function inAir(air: [number, number, number, number, number][], [x, y, z]: Point) {
	return air.some(([ax, az, r, from, to]) => Math.hypot(x - ax, z - az) < r && y > from && y < to);
}
