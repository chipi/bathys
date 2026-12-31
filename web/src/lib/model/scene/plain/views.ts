// Where a reader outside looks from at each stop of her day: at what the stop's words are about. Metres
// in the model's frame, x to the bow, y up, z to starboard.
import type * as T from 'three';
import type { Point } from '../../types.ts';

interface Look {
	aim: Point;
	// From the aim towards the eye.
	from: Point;
	// What the picture has to hold round the aim, each way.
	half: [width: number, height: number];
}

const WHOLE: [number, number] = [12.5, 7.5];
const SPHERE: Look = { aim: [0.3, -2.7, 0], from: [0.55, 0.02, 0.85], half: [2.6, 2.4] };

const LOOKS: Record<string, Look> = {
	leave: { aim: [0, 0, 0], from: [0.75, 0.22, 0.62], half: WHOLE },
	cold: { aim: [0, -0.3, 0], from: [0.1, 0.05, 1], half: WHOLE },
	dark: { aim: [0, -0.5, 0], from: [-0.7, -0.2, 0.7], half: [13, 8] },
	glimmer: { aim: [2, -1.5, 0], from: [1, -0.05, 0.35], half: [8, 7] },
	test: { aim: [0.5, -2, 0], from: [0.55, -0.3, 0.75], half: [9, 6] },
	telephone: { aim: [-1.2, 2.3, 0], from: [0.35, 0.3, 0.9], half: [3.6, 3] },
	drip: SPHERE,
	deeper: { aim: [2.5, -1, 0], from: [0.9, 0.05, 0.45], half: [8, 6] },
	slow: { aim: [0, -2.2, 0], from: [-0.45, 0.28, 0.85], half: [12.5, 8] },
	bang: { aim: [-0.2, -2, 0], from: [0.25, -0.05, 1], half: [3, 3] },
	sounder: { aim: [0, -1.5, 0], from: [0.35, -0.31, 0.9], half: WHOLE },
	near: { aim: [1.5, -2.6, 0], from: [0.3, 0.05, 1], half: [6, 3.6] },
	floor: { aim: [1.5, -2.6, 0], from: [0.3, 0.05, 1], half: [6, 3.6] },
	touchdown: { aim: [0, -1.7, 0], from: [0.45, 0.05, 0.9], half: [14, 7] },
	crack: { aim: [-0.4, -1.9, 0], from: [-0.4, 0.04, 0.9], half: [3, 2.8] },
	bottom: { aim: [2, -3, 0], from: [1, 0.08, 0.6], half: [4, 2.6] },
	leaving: { aim: [2.7, -3, 0], from: [0.45, 0.06, 0.9], half: [3.6, 2.2] },
	mud: { aim: [0.3, -2.6, 0], from: [0.8, -0.1, 0.6], half: [3.6, 3.4] },
	'lights-up': { aim: [0, -0.5, 0], from: [-0.6, 0.25, 0.75], half: [13, 8] },
	daylight: { aim: [0, 0.2, 0], from: [0.5, -0.31, 0.8], half: WHOLE },
	surface: { aim: [0, 0.3, 0], from: [0.3, 0.12, 0.95], half: [10.5, 6] }
};

/** The eye and what it looks at, for a picture as wide as `aspect` times its height. */
export function lookAt(
	{ Vector3 }: Pick<typeof T, 'Vector3'>,
	stop: string,
	aspect: number,
	floorY: number
) {
	const found = LOOKS[stop];
	if (!found) return null;
	const [width, height] = found.half;
	// The lens takes in 40 degrees from top to bottom; a phone may cut the ends of what is wide.
	const spread = Math.tan((20 * Math.PI) / 180);
	const wide = width * (aspect < 1 ? 0.72 : 1);
	const distance = Math.max(height / spread, wide / (spread * aspect));
	const aim = new Vector3(...found.aim);
	const eye = new Vector3(...found.from).normalize().multiplyScalar(distance).add(aim);
	eye.y = Math.max(eye.y, floorY + 0.5);
	// Turned by hand, no eye goes down to the floor.
	return { eye, aim, floor: floorY + 1 };
}
