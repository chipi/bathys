// Brings the pictures that content/pictures.json and content/graphics.json name from the pictures folder
// (the mock-up, unless set otherwise) into static/media/, which git ignores. A file that folder does not hold is skipped and counted. Then
// scripts/picture_ladder.py makes the smaller copies; without it the site shows the originals.
//
//   node web/scripts/pictures.mjs

import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { contentDir, picturesDir, reportRoots } from './roots.mjs';

const web = join(dirname(fileURLToPath(import.meta.url)), '..');
reportRoots();
const from = picturesDir();
const to = join(web, 'static', 'media');
const manifest = join(web, 'src', 'lib', 'pictures.gen.json');

const files = new Set(
	['pictures', 'graphics'].flatMap((name) =>
		Object.values(JSON.parse(readFileSync(join(contentDir(), `${name}.json`), 'utf8'))).map(
			(record) => record.file
		)
	)
);

let skipped = 0;
for (const file of files) {
	const source = join(from, file);
	if (!existsSync(source)) {
		skipped += 1;
		continue;
	}
	const copy = join(to, file);
	// A copy that is already the same keeps its time, so that its smaller copies are not made again.
	if (existsSync(copy) && readFileSync(copy).equals(readFileSync(source))) continue;
	mkdirSync(dirname(copy), { recursive: true });
	copyFileSync(source, copy);
}

const venv = join(web, '..', 'ocean', '.venv', 'bin', 'python');
const python = process.env.BATHYS_PYTHON || (existsSync(venv) ? venv : 'python3');
const ladder = spawnSync(python, [join(web, '..', 'scripts', 'picture_ladder.py'), to, manifest], {
	stdio: 'inherit'
});
if (ladder.status !== 0) {
	rmSync(manifest, { force: true });
	console.log('pictures: the ladder step failed; the pages show the originals');
}
console.log(`pictures: ${files.size - skipped} brought, ${skipped} missing`);
