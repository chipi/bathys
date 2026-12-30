// Nothing through the planking, nothing floating: builds a model's parts as the viewer does and asks both.
//
//   node scripts/ship/check.ts <model.json> [--hull id,id] [--inside "system"]
//
// --hull names the `skin` parts of the planking (default: ids that start with "hull"); --inside the system whose
// parts lie within it (default: "Below deck"). Prints what sticks out by more than 4 cm, bulkheads aside, and the
// groups of parts that touch: one group is what a whole ship has. Ends with code 1 on either fault.

import { readFileSync } from 'node:fs';
import { buildCopies, type ShapedPart } from '../../web/src/lib/model/scene/geometry.ts';
import type { ModelFile, Point, ScenePart } from '../../web/src/lib/model/types.ts';

const [file, ...rest] = process.argv.slice(2);
const flag = (name: string, held: string) =>
	rest.includes(name) ? rest[rest.indexOf(name) + 1] : held;
const model = JSON.parse(readFileSync(file, 'utf8')) as ModelFile;
const named = flag('--hull', '');
const planking = model.parts.filter((p) =>
	named ? named.split(',').includes(p.id) : p.id.startsWith('hull') && p.shape === 'skin'
);
const inside = flag('--inside', 'Below deck');

const interp = (at: number, pairs: number[][]) => {
	if (at <= pairs[0][0]) return pairs[0][1];
	for (let i = 1; i < pairs.length; i++) {
		const [[a, va], [b, vb]] = [pairs[i - 1], pairs[i]];
		if (at <= b) return va + ((vb - va) * (at - a)) / (b - a || 1);
	}
	return pairs[pairs.length - 1][1];
};
// each row of the planking is one station: its half breadth at a height, then along the ship
const stations = planking
	.flatMap((p: ScenePart) => p.params!.rows!)
	.map((row: Point[]) => ({
		x: row[0][0],
		ys: row.map((p) => [p[1], p[2]]).sort((a, b) => a[0] - b[0])
	}))
	.sort((a, b) => a.x - b.x);
const halfAt = (x: number, y: number) =>
	interp(
		x,
		stations.map((s) => [s.x, interp(y, s.ys)])
	);

const solid: { part: ModelFile['parts'][number]; points: number[][] }[] = [];
for (const part of model.parts) {
	if (!part.modelled || !part.shape || part.shape === 'paint') continue;
	const points: number[][] = [];
	for (const { geometry } of buildCopies(part as ShapedPart, model.parts)) {
		const P = (geometry.index ? geometry.toNonIndexed() : geometry).attributes.position;
		for (let t = 0; t < P.count; t += 3) {
			const v = [0, 1, 2].map((k) => [P.getX(t + k), P.getY(t + k), P.getZ(t + k)]);
			const long = Math.max(
				...v.map((a, k) => Math.hypot(...a.map((c, i) => c - v[(k + 1) % 3][i])))
			);
			const n = Math.min(12, Math.max(1, Math.ceil(long / 0.2)));
			for (let i = 0; i <= n; i++)
				for (let j = 0; j <= n - i; j++)
					points.push(
						[0, 1, 2].map(
							(c) => v[0][c] + ((v[1][c] - v[0][c]) * i) / n + ((v[2][c] - v[0][c]) * j) / n
						)
					);
		}
	}
	solid.push({ part, points });
}

let faults = 0;
if (stations.length) {
	const [aft, fore] = [stations[0].x, stations.at(-1).x];
	const top = Math.max(...stations.flatMap((s) => s.ys.map(([y]) => y)));
	for (const { part, points } of solid.filter((s) => s.part.system === inside)) {
		if (part.id.startsWith('bulkhead')) continue;
		let worst = 0;
		for (const [x, y, z] of points)
			if (x > aft && x < fore && y < top) worst = Math.max(worst, Math.abs(z) - halfAt(x, y));
		if (worst > 0.04) {
			faults++;
			console.log(`through the planking: ${part.id}, ${worst.toFixed(2)} m`);
		}
	}
}

// parts that share a 12 cm cell, or neighbouring cells, hang together
const cells = new Map<string, Set<number>>();
solid.forEach(({ points }, n) => {
	for (const p of points) {
		const key = p.map((c) => Math.floor(c / 0.12)).join(',');
		(cells.get(key) ?? cells.set(key, new Set()).get(key)!).add(n);
	}
});
const root = solid.map((_, i) => i);
const find = (i: number): number => (root[i] === i ? i : (root[i] = find(root[i])));
for (const [key, held] of cells) {
	const [a, b, c] = key.split(',').map(Number);
	const [first] = held;
	for (let i = -1; i <= 1; i++)
		for (let j = -1; j <= 1; j++)
			for (let k = -1; k <= 1; k++)
				for (const n of cells.get(`${a + i},${b + j},${c + k}`) ?? []) root[find(n)] = find(first);
}
const groups = new Map<number, string[]>();
solid.forEach(({ part }, i) =>
	(groups.get(find(i)) ?? groups.set(find(i), []).get(find(i))).push(part.id)
);
const sorted = [...groups.values()].sort((a, b) => b.length - a.length);
for (const group of sorted.slice(1)) console.log(`touches nothing else: ${group.join(' ')}`);
faults += sorted.length - 1;
console.log(`${solid.length} parts, ${faults} faults`);
process.exit(faults ? 1 : 0);
