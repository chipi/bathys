// Seeded numbers and smooth noise: the reef is the same at every visit.
export function seeded(seed: number) {
	let k = seed % 2147483647 || 1;
	return () => (k = (k * 16807) % 2147483647) / 2147483647;
}

const hash = (x: number, y: number, z: number) => {
	const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
	return n - Math.floor(n);
};

// These run for every point of every skin and corner of the reef, so nothing is made on the way.
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function noise(x: number, y: number, z: number): number {
	const i = Math.floor(x);
	const j = Math.floor(y);
	const k = Math.floor(z);
	const u = ease(x - i);
	const v = ease(y - j);
	const w = ease(z - k);
	return mix(
		mix(
			mix(hash(i, j, k), hash(i + 1, j, k), u),
			mix(hash(i, j + 1, k), hash(i + 1, j + 1, k), u),
			v
		),
		mix(
			mix(hash(i, j, k + 1), hash(i + 1, j, k + 1), u),
			mix(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u),
			v
		),
		w
	);
}
