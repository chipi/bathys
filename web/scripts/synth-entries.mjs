import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../../content', import.meta.url));
const repo = fileURLToPath(new URL('../..', import.meta.url));
const [count, out] = [Number(process.argv[2]), process.argv[3]];

if (!Number.isInteger(count) || count < 1 || !out) {
	console.error('usage: node scripts/synth-entries.mjs N OUTPUT_FOLDER');
	process.exit(2);
}
const target = resolve(out);
// Synthetic entries are test data and never enter the repository (RFC-017, constraints).
if (!relative(repo, target).startsWith(`..${sep}`)) {
	console.error(`refusing to write inside the repository: ${target}`);
	process.exit(2);
}
if (existsSync(target) && readdirSync(target).length) {
	console.error(`refusing to write into a folder that is not empty: ${target}`);
	process.exit(2);
}

const real = readdirSync(source, { withFileTypes: true })
	.filter((d) => d.isDirectory() && !d.name.startsWith('_'))
	.flatMap((d) =>
		readdirSync(join(source, d.name))
			.filter((f) => f.endsWith('.json'))
			.sort()
			.map((f) => ({
				kind: d.name,
				entry: JSON.parse(readFileSync(join(source, d.name, f), 'utf8'))
			}))
	);

const copies = Array.from({ length: count }, (_, i) => ({
	...real[i % real.length],
	round: Math.floor(i / real.length)
}));
const made = new Set(copies.map((c) => `${c.kind}/${c.entry.id}-${c.round}`));
const kinds = new Set(real.map((r) => r.kind));

mkdirSync(target, { recursive: true });
cpSync(join(source, '_schema'), join(target, '_schema'), { recursive: true });
for (const kind of kinds) mkdirSync(join(target, kind));

for (const { kind, entry, round } of copies) {
	const relations = entry.relations.flatMap((r) => {
		if (!kinds.has(r.to_kind)) return [r];
		const id = [round, 0]
			.map((n) => `${r.to_id}-${n}`)
			.find((candidate) => made.has(`${r.to_kind}/${candidate}`));
		return id ? [{ ...r, to_id: id }] : [];
	});
	const copy = { ...entry, id: `${entry.id}-${round}`, name: `${entry.name} ${round}`, relations };
	writeFileSync(join(target, kind, `${copy.id}.json`), `${JSON.stringify(copy, null, 2)}\n`);
}
console.log(`${count} synthetic entries from ${real.length} real ones written to ${target}`);
