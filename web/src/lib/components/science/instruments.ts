const figure = (value: number, digits: number) =>
	value.toLocaleString('en', { maximumFractionDigits: digits });

export function metres(depth: number): string {
	return `${figure(depth, 0)} m`;
}

export function pressureAt(depth: number): string {
	return `${figure(1 + (depth / 10) * (1 + depth * 2.8e-6), depth < 100 ? 1 : 0)} bar`;
}

export function echoTime(depth: number): string {
	return `${figure((2 * depth) / 1500, depth < 750 ? 2 : 1)} s`;
}
