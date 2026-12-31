/** Numbers from 0 to 1 that are the same for the same seed, at every visit (Park and Miller). */
export function seeded(seed: number) {
	let k = seed % 2147483647 || 1;
	return () => (k = (k * 16807) % 2147483647) / 2147483647;
}
