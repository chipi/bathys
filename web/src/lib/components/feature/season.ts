// The runs of a phase as [first, last] month; one that runs over New Year is two.
export function runs(months: number[]): [number, number][] {
	const set = new Set(months);
	const found: [number, number][] = [];
	for (let m = 1; m <= 12; m++) {
		if (!set.has(m) || set.has(m - 1)) continue;
		let last = m;
		while (set.has(last + 1)) last++;
		found.push([m, last]);
	}
	return found;
}

export function isTravel(phase: string): boolean {
	return /north|south|run|return|crossing/i.test(phase);
}
