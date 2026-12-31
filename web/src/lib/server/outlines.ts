// Tracing a craft's outline takes up to a second, and every model adds one. So each is traced once
// and kept in .build/outlines, under a hash of all that decides it, for the tests and the build.
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { silhouette } from '#lib/model/silhouette.ts';
import type { ModelFile } from '#lib/model/types.ts';
import { REPO } from '#roots';

const KEPT = join(REPO, '.build', 'outlines');

// The code that draws is part of the hash, so that an edit to it, or another Three.js, traces again.
let drawer: string | undefined;

function drawnBy() {
	if (drawer) return drawer;
	const web = join(REPO, 'web');
	const hash = createHash('sha256').update(process.versions.v8);
	hash.update(readFileSync(join(web, 'node_modules', 'three', 'package.json')));
	const code = join(web, 'src', 'lib', 'model');
	for (const file of readdirSync(code, { recursive: true, encoding: 'utf8' }).sort()) {
		if (file.endsWith('.ts') && !file.endsWith('.test.ts')) {
			hash.update(file).update(readFileSync(join(code, file)));
		}
	}
	return (drawer = hash.digest('hex'));
}

/** Where the outline of this model, drawn by this code, is kept. */
export function keptAt({ parts, size }: ModelFile) {
	const asked = JSON.stringify([parts, size?.leave_out ?? [], size?.turn ?? 0]);
	return join(KEPT, createHash('sha256').update(drawnBy()).update(asked).digest('hex'));
}

/** The craft's outline as `silhouette` draws it: read where it is kept, else traced and kept. */
export function modelOutline(model: ModelFile): string {
	const at = keptAt(model);
	try {
		return readFileSync(at, 'utf8');
	} catch (fault) {
		if ((fault as NodeJS.ErrnoException).code !== 'ENOENT') throw fault;
	}
	const path = silhouette(model.parts, model.size?.leave_out ?? [], model.size?.turn ?? 0);
	// Put in place whole: tests running side by side may ask for the same one.
	mkdirSync(KEPT, { recursive: true });
	writeFileSync(`${at}.${process.pid}`, path);
	renameSync(`${at}.${process.pid}`, at);
	return path;
}
