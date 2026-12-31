// Seeded numbers and smooth noise: the reef is the same at every visit.
export function seeded(seed: number) {
	let k = seed % 2147483647 || 1;
	return () => (k = (k * 16807) % 2147483647) / 2147483647;
}

const hash = (x: number, y: number, z: number) => {
	const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
	return n - Math.floor(n);
};

export function noise(x: number, y: number, z: number): number {
	const [i, j, k] = [Math.floor(x), Math.floor(y), Math.floor(z)];
	const ease = (t: number) => t * t * (3 - 2 * t);
	const [u, v, w] = [ease(x - i), ease(y - j), ease(z - k)];
	const mix = (a: number, b: number, t: number) => a + (b - a) * t;
	const at = (a: number, b: number, c: number) => hash(i + a, j + b, k + c);
	return mix(
		mix(mix(at(0, 0, 0), at(1, 0, 0), u), mix(at(0, 1, 0), at(1, 1, 0), u), v),
		mix(mix(at(0, 0, 1), at(1, 0, 1), u), mix(at(0, 1, 1), at(1, 1, 1), u), v),
		w
	);
}
